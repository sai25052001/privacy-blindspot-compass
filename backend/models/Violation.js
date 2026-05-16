import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Violation = sequelize.define('Violation', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  violationId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    field: 'violation_id'
  },
  category: {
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
    allowNull: false
  },
  severity: {
    type: DataTypes.ENUM('critical', 'high', 'medium', 'low'),
    allowNull: false
  },
  system: {
    type: DataTypes.STRING,
    allowNull: false
  },
  department: {
    type: DataTypes.STRING,
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  regulatoryArticle: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'regulatory_article'
  },
  regulation: {
    type: DataTypes.ENUM('GDPR', 'DPDPA', 'CCPA', 'LGPD', 'PIPEDA'),
    allowNull: false,
    defaultValue: 'GDPR'
  },
  detectedDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'detected_date'
  },
  status: {
    type: DataTypes.ENUM('open', 'in_progress', 'resolved', 'accepted_risk'),
    allowNull: false,
    defaultValue: 'open'
  },
  potentialFine: {
    type: DataTypes.BIGINT,
    allowNull: true,
    field: 'potential_fine'
  },
  affectedRecords: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'affected_records'
  },
  riskScore: {
    type: DataTypes.FLOAT,
    allowNull: true,
    field: 'risk_score'
  },
  assignedTo: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'assigned_to'
  },
  dueDate: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'due_date'
  },
  resolvedDate: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'resolved_date'
  },
  remediationNotes: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'remediation_notes'
  }
}, {
  tableName: 'violations',
  timestamps: true,
  underscored: true
});

export default Violation;

// Made with Bob
