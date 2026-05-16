/**
 * AI-Powered Risk Scoring Engine
 * Calculates risk scores based on multiple factors including:
 * - Violation severity
 * - Affected records count
 * - Historical enforcement patterns
 * - Regulatory penalties
 * - Time to remediation
 */

// Severity weights
const SEVERITY_WEIGHTS = {
  critical: 1.0,
  high: 0.75,
  medium: 0.5,
  low: 0.25
};

// Category risk multipliers based on enforcement data
const CATEGORY_RISK_MULTIPLIERS = {
  consent_management: 1.2,
  data_security: 1.3,
  data_subject_rights: 1.1,
  cross_border_transfer: 1.15,
  privacy_notice: 0.9,
  data_retention: 1.0,
  purpose_limitation: 1.05,
  data_minimization: 0.95
};

// Regulation penalty factors (based on maximum fines)
const REGULATION_PENALTY_FACTORS = {
  GDPR: 1.0,      // Up to €20M or 4% of global revenue
  DPDPA: 0.8,     // Up to ₹250 Crore (~€27M)
  CCPA: 0.6,      // Up to $7,500 per violation
  LGPD: 0.7,      // Up to 2% of revenue (Brazil)
  PIPEDA: 0.5     // Up to CAD $100,000
};

/**
 * Calculate base risk score
 */
export const calculateBaseRiskScore = (violation) => {
  const severityWeight = SEVERITY_WEIGHTS[violation.severity] || 0.5;
  const categoryMultiplier = CATEGORY_RISK_MULTIPLIERS[violation.category] || 1.0;
  const regulationFactor = REGULATION_PENALTY_FACTORS[violation.regulation] || 0.8;
  
  // Base score (0-100)
  let baseScore = severityWeight * 100;
  
  // Apply category multiplier
  baseScore *= categoryMultiplier;
  
  // Apply regulation factor
  baseScore *= regulationFactor;
  
  return Math.min(baseScore, 100);
};

/**
 * Calculate impact score based on affected records
 */
export const calculateImpactScore = (affectedRecords) => {
  if (!affectedRecords || affectedRecords === 0) return 0;
  
  // Logarithmic scale for impact
  if (affectedRecords < 100) return 10;
  if (affectedRecords < 1000) return 20;
  if (affectedRecords < 10000) return 35;
  if (affectedRecords < 100000) return 50;
  if (affectedRecords < 1000000) return 70;
  return 90;
};

/**
 * Calculate enforcement likelihood based on historical cases
 */
export const calculateEnforcementLikelihood = (category, regulation, enforcementCases) => {
  if (!enforcementCases || enforcementCases.length === 0) return 0.5;
  
  // Filter cases matching category and regulation
  const relevantCases = enforcementCases.filter(
    c => c.violationCategory === category && c.regulation === regulation
  );
  
  if (relevantCases.length === 0) return 0.4;
  
  // Calculate average fine amount (normalized)
  const avgFine = relevantCases.reduce((sum, c) => sum + Number(c.fineAmount), 0) / relevantCases.length;
  
  // Higher fines indicate higher enforcement priority
  if (avgFine > 10000000) return 0.9;  // €10M+
  if (avgFine > 5000000) return 0.8;   // €5M+
  if (avgFine > 1000000) return 0.7;   // €1M+
  if (avgFine > 100000) return 0.6;    // €100K+
  return 0.5;
};

/**
 * Calculate time-based urgency factor
 */
export const calculateUrgencyFactor = (detectedDate, dueDate) => {
  if (!dueDate) return 1.0;
  
  const now = new Date();
  const detected = new Date(detectedDate);
  const due = new Date(dueDate);
  
  const totalTime = due - detected;
  const remainingTime = due - now;
  
  if (remainingTime <= 0) return 1.5; // Overdue
  
  const timeRatio = remainingTime / totalTime;
  
  if (timeRatio < 0.2) return 1.3;  // Less than 20% time remaining
  if (timeRatio < 0.5) return 1.1;  // Less than 50% time remaining
  return 1.0;
};

/**
 * Main risk scoring function with AI-like correlation
 */
export const calculateComprehensiveRiskScore = (violation, enforcementCases = []) => {
  // Base risk from severity and category
  const baseScore = calculateBaseRiskScore(violation);
  
  // Impact from affected records
  const impactScore = calculateImpactScore(violation.affectedRecords);
  
  // Enforcement likelihood from historical data
  const enforcementLikelihood = calculateEnforcementLikelihood(
    violation.category,
    violation.regulation,
    enforcementCases
  );
  
  // Urgency factor
  const urgencyFactor = calculateUrgencyFactor(
    violation.detectedDate,
    violation.dueDate
  );
  
  // Weighted combination
  const riskScore = (
    baseScore * 0.4 +           // 40% weight on base severity
    impactScore * 0.3 +         // 30% weight on impact
    (enforcementLikelihood * 100) * 0.3  // 30% weight on enforcement likelihood
  ) * urgencyFactor;
  
  return Math.min(Math.round(riskScore * 10) / 10, 100);
};

/**
 * Estimate potential fine based on violation and enforcement patterns
 */
export const estimatePotentialFine = (violation, enforcementCases = []) => {
  const relevantCases = enforcementCases.filter(
    c => c.violationCategory === violation.category && c.regulation === violation.regulation
  );
  
  if (relevantCases.length === 0) {
    // Default estimates based on regulation
    const defaultFines = {
      GDPR: 5000000,      // €5M default
      DPDPA: 10000000,    // ₹10Cr default (~€1.1M)
      CCPA: 500000,       // $500K default
      LGPD: 2000000,      // R$2M default
      PIPEDA: 50000       // CAD$50K default
    };
    return defaultFines[violation.regulation] || 1000000;
  }
  
  // Calculate percentile-based estimate (75th percentile)
  const fines = relevantCases.map(c => Number(c.fineAmount)).sort((a, b) => a - b);
  const percentile75Index = Math.floor(fines.length * 0.75);
  
  return fines[percentile75Index] || fines[fines.length - 1];
};

/**
 * Find similar enforcement cases for correlation
 */
export const findSimilarEnforcementCases = (violation, enforcementCases = [], limit = 5) => {
  // Score each case based on similarity
  const scoredCases = enforcementCases.map(enfCase => {
    let similarityScore = 0;
    
    // Category match (highest weight)
    if (enfCase.violationCategory === violation.category) similarityScore += 50;
    
    // Regulation match
    if (enfCase.regulation === violation.regulation) similarityScore += 30;
    
    // Severity proximity (based on fine amount)
    const fineSeverity = enfCase.fineAmount > 5000000 ? 'critical' :
                        enfCase.fineAmount > 1000000 ? 'high' :
                        enfCase.fineAmount > 100000 ? 'medium' : 'low';
    if (fineSeverity === violation.severity) similarityScore += 20;
    
    return { ...enfCase, similarityScore };
  });
  
  // Sort by similarity and return top matches
  return scoredCases
    .sort((a, b) => b.similarityScore - a.similarityScore)
    .slice(0, limit);
};

export default {
  calculateComprehensiveRiskScore,
  estimatePotentialFine,
  findSimilarEnforcementCases,
  calculateBaseRiskScore,
  calculateImpactScore,
  calculateEnforcementLikelihood
};

// Made with Bob
