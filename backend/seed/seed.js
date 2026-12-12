require('dotenv').config();
const { connectDB, disconnectDB } = require('../config/db');
const { seedDatabase } = require('./seedData');

async function runSeed() {
  await connectDB();
  const force = process.argv.includes('--force');
  const result = await seedDatabase({ force });
  console.log(result.message);
  await disconnectDB();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
