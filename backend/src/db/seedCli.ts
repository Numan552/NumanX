import { seedDatabase } from './seed.js';

const force = process.argv.includes('--force');

seedDatabase(force)
  .then(() => {
    console.log(force ? 'Force re-seed complete.' : 'Seed check complete.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
