const fs = require('fs');
const path = require('path');
const pool = require('../db');

async function migrate() {
  await pool.query(`ALTER TABLE IF EXISTS contacts ADD COLUMN IF NOT EXISTS name TEXT NOT NULL DEFAULT '';`);
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(sql);
  console.log('Migration complete.');
  await pool.end();
}

migrate().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
