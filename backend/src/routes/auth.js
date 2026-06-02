const express = require('express');
const { v4: uuidv4 } = require('uuid');
const pool = require('../db');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { phone_number } = req.body;

  if (!phone_number) {
    return res.status(400).json({ error: 'phone_number is required' });
  }

  const existing = await pool.query(
    'SELECT t.token, t.contact_uuid FROM contacts c JOIN tokens t ON t.contact_uuid = c.uuid WHERE c.phone_number = $1',
    [phone_number]
  );

  if (existing.rows.length > 0) {
    return res.status(200).json({ token: existing.rows[0].token, contact_uuid: existing.rows[0].contact_uuid });
  }

  const contactUuid = uuidv4();
  const token = uuidv4();

  await pool.query('INSERT INTO contacts (uuid, phone_number) VALUES ($1, $2)', [contactUuid, phone_number]);
  await pool.query('INSERT INTO tokens (token, contact_uuid) VALUES ($1, $2)', [token, contactUuid]);

  return res.status(201).json({ token, contact_uuid: contactUuid });
});

module.exports = router;
