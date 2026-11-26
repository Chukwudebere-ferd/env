// Applies SQL migrations from ./drizzle using drizzle's migrator.
// Safe to re-run: applied migrations are tracked in __drizzle_migrations.
require('dotenv').config();
const path = require('path');
const { drizzle } = require('drizzle-orm/node-postgres');
const { migrate } = require('drizzle-orm/node-postgres/migrator');
const { getPool } = require('../db');

async function main() {
  const pool = getPool();
  const db = drizzle(pool);
  await migrate(db, { migrationsFolder: path.join(__dirname, '../../drizzle') });
  console.log('Migrations applied.');
  await pool.end();
}

main().catch(async (err) => {
  console.error('Migration failed:', err.message);
  try {
    await getPool().end();
  } catch {
    // pool may never have been created
  }
  process.exit(1);
});
