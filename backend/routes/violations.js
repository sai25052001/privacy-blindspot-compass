import express from 'express';
import { Op } from 'sequelize';
import { Violation, EnforcementCase } from '../models/index.js';
import { 
  calculateComprehensiveRiskScore, 
  estimatePotentialFine,
  findSimilarEnforcementCases 
} from '../utils/riskScoring.js';

const router = express.Router();

/**
 * GET /api/violations
 * Get all violations with optional filtering
 */
router.get('/', async (req, res) => {
  try {
    const { 
      status, 
      severity, 
      category, 
      regulation,
      system,
      sortBy = 'riskScore',
      order = 'DESC',
      limit = 100,
      offset = 0
    } = req.query;

    const where = {};
    
    if (status) where.status = status;
    if (severity) where.severity = severity;
    if (category) where.category = category;
    if (regulation) where.regulation = regulation;
    if (system) where.system = { [Op.iLike]: `%${system}%` };

    const violations = await Violation.findAndCountAll({
      where,
      order: [[sortBy, order]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: violations.rows,
      total: violations.count,
      page: Math.floor(offset / limit) + 1,
      totalPages: Math.ceil(violations.count / limit)
    });
  } catch (error) {
    console.error('Error fetching violations:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch violations',
      message: error.message 
    });
  }
});

/**
 * GET /api/violations/stats
 * Get violation statistics for dashboard
 */
router.get('/stats', async (req, res) => {
  try {
    const totalViolations = await Violation.count();
    const openViolations = await Violation.count({ where: { status: 'open' } });
    const criticalViolations = await Violation.count({ where: { severity: 'critical' } });
    
    // Calculate total potential fines
    const violations = await Violation.findAll({
      attributes: ['potentialFine', 'affectedRecords']
    });
    
    const totalPotentialFines = violations.reduce((sum, v) => sum + (Number(v.potentialFine) || 0), 0);
    const totalAffectedRecords = violations.reduce((sum, v) => sum + (v.affectedRecords || 0), 0);
    
    // Average risk score
    const avgRiskResult = await Violation.findAll({
      attributes: [
        [Violation.sequelize.fn('AVG', Violation.sequelize.col('risk_score')), 'avgRisk']
      ]
    });
    const avgRiskScore = parseFloat(avgRiskResult[0].dataValues.avgRisk) || 0;
    
    // Violations by category
    const byCategory = await Violation.findAll({
      attributes: [
        'category',
        [Violation.sequelize.fn('COUNT', Violation.sequelize.col('id')), 'count']
      ],
      group: ['category']
    });
    
    // Violations by severity
    const bySeverity = await Violation.findAll({
      attributes: [
        'severity',
        [Violation.sequelize.fn('COUNT', Violation.sequelize.col('id')), 'count']
      ],
      group: ['severity']
    });
    
    // Violations by status
    const byStatus = await Violation.findAll({
      attributes: [
        'status',
        [Violation.sequelize.fn('COUNT', Violation.sequelize.col('id')), 'count']
      ],
      group: ['status']
    });
    
    // Violations by system
    const bySystem = await Violation.findAll({
      attributes: [
        'system',
        [Violation.sequelize.fn('COUNT', Violation.sequelize.col('id')), 'count'],
        [Violation.sequelize.fn('AVG', Violation.sequelize.col('risk_score')), 'avgRisk']
      ],
      group: ['system'],
      order: [[Violation.sequelize.fn('COUNT', Violation.sequelize.col('id')), 'DESC']],
      limit: 10
    });

    res.json({
      success: true,
      data: {
        summary: {
          totalViolations,
          openViolations,
          criticalViolations,
          totalPotentialFines,
          totalAffectedRecords,
          avgRiskScore: Math.round(avgRiskScore * 10) / 10
        },
        byCategory: byCategory.map(item => ({
          category: item.category,
          count: parseInt(item.dataValues.count)
        })),
        bySeverity: bySeverity.map(item => ({
          severity: item.severity,
          count: parseInt(item.dataValues.count)
        })),
        byStatus: byStatus.map(item => ({
          status: item.status,
          count: parseInt(item.dataValues.count)
        })),
        bySystem: bySystem.map(item => ({
          system: item.system,
          count: parseInt(item.dataValues.count),
          avgRisk: Math.round(parseFloat(item.dataValues.avgRisk) * 10) / 10
        }))
      }
    });
  } catch (error) {
    console.error('Error fetching violation stats:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch statistics',
      message: error.message 
    });
  }
});

/**
 * GET /api/violations/:id
 * Get single violation with similar enforcement cases
 */
router.get('/:id', async (req, res) => {
  try {
    const violation = await Violation.findByPk(req.params.id);
    
    if (!violation) {
      return res.status(404).json({ 
        success: false, 
        error: 'Violation not found' 
      });
    }
    
    // Get all enforcement cases for similarity matching
    const enforcementCases = await EnforcementCase.findAll();
    
    // Find similar cases
    const similarCases = findSimilarEnforcementCases(
      violation.toJSON(),
      enforcementCases.map(c => c.toJSON()),
      5
    );
    
    res.json({
      success: true,
      data: {
        violation: violation.toJSON(),
        similarEnforcementCases: similarCases
      }
    });
  } catch (error) {
    console.error('Error fetching violation:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch violation',
      message: error.message 
    });
  }
});

/**
 * POST /api/violations
 * Create new violation
 */
router.post('/', async (req, res) => {
  try {
    const violationData = req.body;
    
    // Get enforcement cases for risk calculation
    const enforcementCases = await EnforcementCase.findAll();
    
    // Calculate risk score and potential fine
    const riskScore = calculateComprehensiveRiskScore(
      violationData,
      enforcementCases.map(c => c.toJSON())
    );
    const potentialFine = estimatePotentialFine(
      violationData,
      enforcementCases.map(c => c.toJSON())
    );
    
    const violation = await Violation.create({
      ...violationData,
      riskScore,
      potentialFine
    });
    
    res.status(201).json({
      success: true,
      data: violation
    });
  } catch (error) {
    console.error('Error creating violation:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create violation',
      message: error.message 
    });
  }
});

/**
 * PUT /api/violations/:id
 * Update violation
 */
router.put('/:id', async (req, res) => {
  try {
    const violation = await Violation.findByPk(req.params.id);
    
    if (!violation) {
      return res.status(404).json({ 
        success: false, 
        error: 'Violation not found' 
      });
    }
    
    // If status changed to resolved, set resolved date
    if (req.body.status === 'resolved' && violation.status !== 'resolved') {
      req.body.resolvedDate = new Date();
    }
    
    await violation.update(req.body);
    
    res.json({
      success: true,
      data: violation
    });
  } catch (error) {
    console.error('Error updating violation:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update violation',
      message: error.message 
    });
  }
});

/**
 * DELETE /api/violations/:id
 * Delete violation
 */
router.delete('/:id', async (req, res) => {
  try {
    const violation = await Violation.findByPk(req.params.id);
    
    if (!violation) {
      return res.status(404).json({ 
        success: false, 
        error: 'Violation not found' 
      });
    }
    
    await violation.destroy();
    
    res.json({
      success: true,
      message: 'Violation deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting violation:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete violation',
      message: error.message 
    });
  }
});

/**
 * GET /api/violations/:id/recalculate-risk
 * Recalculate risk score for a violation
 */
router.get('/:id/recalculate-risk', async (req, res) => {
  try {
    const violation = await Violation.findByPk(req.params.id);
    
    if (!violation) {
      return res.status(404).json({ 
        success: false, 
        error: 'Violation not found' 
      });
    }
    
    const enforcementCases = await EnforcementCase.findAll();
    
    const newRiskScore = calculateComprehensiveRiskScore(
      violation.toJSON(),
      enforcementCases.map(c => c.toJSON())
    );
    const newPotentialFine = estimatePotentialFine(
      violation.toJSON(),
      enforcementCases.map(c => c.toJSON())
    );
    
    await violation.update({
      riskScore: newRiskScore,
      potentialFine: newPotentialFine
    });
    
    res.json({
      success: true,
      data: {
        oldRiskScore: violation.riskScore,
        newRiskScore,
        oldPotentialFine: violation.potentialFine,
        newPotentialFine
      }
    });
  } catch (error) {
    console.error('Error recalculating risk:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to recalculate risk',
      message: error.message 
    });
  }
});

export default router;

// Made with Bob
