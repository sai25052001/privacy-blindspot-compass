import sequelize from '../config/database.js';
import Violation from './Violation.js';
import EnforcementCase from './EnforcementCase.js';

// Define associations if needed in the future
// Violation.hasMany(EnforcementCase, { foreignKey: 'relatedViolationId' });

const models = {
  Violation,
  EnforcementCase
};

export const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force });
    console.log('✅ Database synchronized successfully.');
  } catch (error) {
    console.error('❌ Error synchronizing database:', error);
    throw error;
  }
};

export { Violation, EnforcementCase };
export default models;

// Made with Bob
