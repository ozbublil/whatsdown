const { v4: uuidv4 } = require('uuid');
const pool = require('./db');

const SEED_CONTACTS = [
  { name: 'Alice Martin',  phone: '+1 555 0101' },
  { name: 'Bob Chen',      phone: '+1 555 0102' },
  { name: 'Sara López',    phone: '+1 555 0103' },
  { name: 'David Okafor',  phone: '+1 555 0104' },
  { name: 'Carlos Ramos',  phone: '+1 555 0105' },
];

async function seed() {
  for (const contact of SEED_CONTACTS) {
    const existing = await pool.query(
      'SELECT uuid FROM contacts WHERE phone_number = $1',
      [contact.phone]
    );

    if (existing.rows.length > 0) {
      await pool.query(
        'UPDATE contacts SET name = $1 WHERE phone_number = $2',
        [contact.name, contact.phone]
      );
      continue;
    }

    const contactUuid = uuidv4();
    const token = uuidv4();
    await pool.query(
      'INSERT INTO contacts (uuid, phone_number, name) VALUES ($1, $2, $3)',
      [contactUuid, contact.phone, contact.name]
    );
    await pool.query(
      'INSERT INTO tokens (token, contact_uuid) VALUES ($1, $2)',
      [token, contactUuid]
    );
  }
  console.log('Seed complete.');
}

module.exports = seed;
