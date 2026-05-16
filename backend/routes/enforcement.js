import express from 'express';
import { Op } from 'sequelize';
import { EnforcementCase } from '../models/index.js';

const router = express.Router();

/**
 * GET /api/enforcement
 * Get all enforcement cases with optional filtering
 */
router.get('/', async (req, res) => {
  try {
    const { 
      regulation, 
      country,
      category,
      minFine,
      maxFine,
      year,
      sortBy = 'enforcementDate',
      order = 'DESC',
      limit = 50,
      offset = 0
    } = req.query;

    const where = {};
    
    if (regulation) where.regulation = regulation;
    if (country) where.country = { [Op.iLike]: `%${country}%` };
    if (category) where.violationCategory = category;
    
    if (minFine || maxFine) {
      where.fineAmount = {};
      if (minFine) where.fineAmount[Op.gte] = parseInt(minFine);
      if (maxFine) where.fineAmount[Op.lte] = parseInt(maxFine);
    }
    
    if (year) {
      const startDate = new Date(`${year}-01-01`);
      const endDate = new Date(`${year}-12-31`);
      where.enforcementDate = {
        [Op.between]: [startDate, endDate]
      };
    }

    const cases = await EnforcementCase.findAndCountAll({
      where,
      order: [[sortBy, order]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: cases.rows,
      total: cases.count,
      page: Math.floor(offset / limit) + 1,
      totalPages: Math.ceil(cases.count / limit)
    });
  } catch (error) {
    console.error('Error fetching enforcement cases:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch enforcement cases',
      message: error.message 
    });
  }
});

/**
 * GET /api/enforcement/stats
 * Get enforcement statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const totalCases = await EnforcementCase.count();
    
    // Total fines issued
    const cases = await EnforcementCase.findAll({
      attributes: ['fineAmount', 'affectedIndividuals']
    });
    
    const totalFines = cases.reduce((sum, c) => sum + Number(c.fineAmount), 0);
    const totalAffectedIndividuals = cases.reduce((sum, c) => sum + (c.affectedIndividuals || 0), 0);
    
    // Average fine
    const avgFine = totalCases > 0 ? totalFines / totalCases : 0;
    
    // Cases by regulation
    const byRegulation = await EnforcementCase.findAll({
      attributes: [
        'regulation',
        [EnforcementCase.sequelize.fn('COUNT', EnforcementCase.sequelize.col('id')), 'count'],
        [EnforcementCase.sequelize.fn('SUM', EnforcementCase.sequelize.col('fine_amount')), 'totalFines']
      ],
      group: ['regulation']
    });
    
    // Cases by category
    const byCategory = await EnforcementCase.findAll({
      attributes: [
        'violationCategory',
        [EnforcementCase.sequelize.fn('COUNT', EnforcementCase.sequelize.col('id')), 'count'],
        [EnforcementCase.sequelize.fn('AVG', EnforcementCase.sequelize.col('fine_amount')), 'avgFine']
      ],
      group: ['violationCategory'],
      order: [[EnforcementCase.sequelize.fn('COUNT', EnforcementCase.sequelize.col('id')), 'DESC']]
    });
    
    // Cases by country
    const byCountry = await EnforcementCase.findAll({
      attributes: [
        'country',
        [EnforcementCase.sequelize.fn('COUNT', EnforcementCase.sequelize.col('id')), 'count'],
        [EnforcementCase.sequelize.fn('SUM', EnforcementCase.sequelize.col('fine_amount')), 'totalFines']
      ],
      group: ['country'],
      order: [[EnforcementCase.sequelize.fn('SUM', EnforcementCase.sequelize.col('fine_amount')), 'DESC']],
      limit: 10
    });
    
    // Top 10 largest fines
    const topFines = await EnforcementCase.findAll({
      order: [['fineAmount', 'DESC']],
      limit: 10,
      attributes: ['caseId', 'company', 'fineAmount', 'regulation', 'violationCategory', 'enforcementDate']
    });
    
    // Cases by year
    const byYear = await EnforcementCase.findAll({
      attributes: [
        [EnforcementCase.sequelize.fn('EXTRACT', EnforcementCase.sequelize.literal('YEAR FROM enforcement_date')), 'year'],
        [EnforcementCase.sequelize.fn('COUNT', EnforcementCase.sequelize.col('id')), 'count'],
        [EnforcementCase.sequelize.fn('SUM', EnforcementCase.sequelize.col('fine_amount')), 'totalFines']
      ],
      group: [EnforcementCase.sequelize.fn('EXTRACT', EnforcementCase.sequelize.literal('YEAR FROM enforcement_date'))],
      order: [[EnforcementCase.sequelize.fn('EXTRACT', EnforcementCase.sequelize.literal('YEAR FROM enforcement_date')), 'DESC']]
    });

    res.json({
      success: true,
      data: {
        summary: {
          totalCases,
          totalFines,
          avgFine: Math.round(avgFine),
          totalAffectedIndividuals
        },
        byRegulation: byRegulation.map(item => ({
          regulation: item.regulation,
          count: parseInt(item.dataValues.count),
          totalFines: parseInt(item.dataValues.totalFines || 0)
        })),
        byCategory: byCategory.map(item => ({
          category: item.violationCategory,
          count: parseInt(item.dataValues.count),
          avgFine: Math.round(parseFloat(item.dataValues.avgFine))
        })),
        byCountry: byCountry.map(item => ({
          country: item.country,
          count: parseInt(item.dataValues.count),
          totalFines: parseInt(item.dataValues.totalFines || 0)
        })),
        topFines: topFines.map(item => item.toJSON()),
        byYear: byYear.map(item => ({
          year: parseInt(item.dataValues.year),
          count: parseInt(item.dataValues.count),
          totalFines: parseInt(item.dataValues.totalFines || 0)
        }))
      }
    });
  } catch (error) {
    console.error('Error fetching enforcement stats:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch enforcement statistics',
      message: error.message 
    });
  }
});

/**
 * GET /api/enforcement/:id
 * Get single enforcement case
 */
router.get('/:id', async (req, res) => {
  try {
    const enforcementCase = await EnforcementCase.findByPk(req.params.id);
    
    if (!enforcementCase) {
      return res.status(404).json({ 
        success: false, 
        error: 'Enforcement case not found' 
      });
    }
    
    res.json({
      success: true,
      data: enforcementCase
    });
  } catch (error) {
    console.error('Error fetching enforcement case:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch enforcement case',
      message: error.message 
    });
  }
});

/**
 * GET /api/enforcement/search/:category
 * Search enforcement cases by category
 */
router.get('/search/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { regulation, limit = 10 } = req.query;
    
    const where = { violationCategory: category };
    if (regulation) where.regulation = regulation;
    
    const cases = await EnforcementCase.findAll({
      where,
      order: [['fineAmount', 'DESC']],
      limit: parseInt(limit)
    });
    
    res.json({
      success: true,
      data: cases
    });
  } catch (error) {
    console.error('Error searching enforcement cases:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to search enforcement cases',
      message: error.message 
    });
  }
});

/**
 * POST /api/enforcement
 * Create new enforcement case
 */
router.post('/', async (req, res) => {
  try {
    const enforcementCase = await EnforcementCase.create(req.body);
    
    res.status(201).json({
      success: true,
      data: enforcementCase
    });
  } catch (error) {
    console.error('Error creating enforcement case:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create enforcement case',
      message: error.message 
    });
  }
});

export default router;

// Made with Bob
