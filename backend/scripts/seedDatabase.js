import sequelize from '../config/database.js';
import { Violation, EnforcementCase, syncDatabase } from '../models/index.js';
import { enforcementCasesData, violationsData } from './seedData.js';
import { calculateComprehensiveRiskScore, estimatePotentialFine } from '../utils/riskScoring.js';

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Sync database (create tables)
    await syncDatabase(true); // force: true will drop existing tables
    console.log('✅ Database tables created');
    
    // Seed enforcement cases first
    console.log('📊 Seeding enforcement cases...');
    const enforcementCases = await EnforcementCase.bulkCreate(enforcementCasesData);
    console.log(`✅ Created ${enforcementCases.length} enforcement cases`);
    
    // Seed violations with calculated risk scores
    console.log('⚠️  Seeding violations...');
    const violationsWithScores = violationsData.map(violation => {
      const riskScore = calculateComprehensiveRiskScore(violation, enforcementCasesData);
      const potentialFine = estimatePotentialFine(violation, enforcementCasesData);
      
      return {
        ...violation,
        riskScore,
        potentialFine
      };
    });
    
    const violations = await Violation.bulkCreate(violationsWithScores);
    console.log(`✅ Created ${violations.length} violations with risk scores`);
    
    // Display summary
    console.log('\n📈 Database Seeding Summary:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Total Enforcement Cases: ${enforcementCases.length}`);
    console.log(`Total Violations: ${violations.length}`);
    console.log(`Regulations Covered: GDPR, DPDPA, CCPA, LGPD, PIPEDA`);
    console.log(`Violation Categories: 8`);
    console.log(`Total Affected Records: ${violations.reduce((sum, v) => sum + (v.affectedRecords || 0), 0).toLocaleString()}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    // Display risk distribution
    const riskDistribution = violations.reduce((acc, v) => {
      acc[v.severity] = (acc[v.severity] || 0) + 1;
      return acc;
    }, {});
    
    console.log('\n🎯 Risk Distribution:');
    console.log(`  Critical: ${riskDistribution.critical || 0}`);
    console.log(`  High: ${riskDistribution.high || 0}`);
    console.log(`  Medium: ${riskDistribution.medium || 0}`);
    console.log(`  Low: ${riskDistribution.low || 0}`);
    
    console.log('\n✅ Database seeding completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeding
seedDatabase();

// Made with Bob
