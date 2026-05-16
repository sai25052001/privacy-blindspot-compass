import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const EnforcementCase = sequelize.define('EnforcementCase', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  caseId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    field: 'case_id'
  },
  regulator: {
    type: DataTypes.STRING,
    allowNull: false
  },
  country: {
    type: DataTypes.STRING,
    allowNull: false
  },
  regulation: {
    type: DataTypes.ENUM('GDPR', 'DPDPA', 'CCPA', 'LGPD', 'PIPEDA'),
    allowNull: false
  },
  company: {
    type: DataTypes.STRING,
    allowNull: false
  },
  industry: {
    type: DataTypes.STRING,
    allowNull: true
  },
  violationType: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'violation_type'
  },
  violationCategory: {
    type: DataTypes.ENUM(
      'consent_management',
      'data_retention',
      'privacy_notice',
      'data_subject_rights',
      'data_security',
      'cross_border_transfer',
      'purpose_limitation',
      'data_minimization'
    ),
    allowNull: false,
    field: 'violation_category'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  fineAmount: {
    type: DataTypes.BIGINT,
    allowNull: false,
    field: 'fine_amount'
  },
  currency: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'EUR'
  },
  enforcementDate: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'enforcement_date'
  },
  articlesViolated: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    allowNull: true,
    field: 'articles_violated'
  },
  affectedIndividuals: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'affected_individuals'
  },
  keyFindings: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'key_findings'
  },
  sourceUrl: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'source_url'
  }
}, {
  tableName: 'enforcement_cases',
  timestamps: true,
  underscored: true
});

export default EnforcementCase;

// Made with Bob
