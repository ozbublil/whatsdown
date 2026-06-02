const express = require('express');
const { v4: uuidv4 } = require('uuid');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/chats', auth, async (req, res) => {
  const result = await pool.query(
    'SELECT * FROM chats WHERE uuid_primary_contact = $1 OR $1 = ANY(uuid_contacts)',
    [req.contactUuid]
  );
  res.json(result.rows);
});

router.post('/chats', auth, async (req, res) => {
  const { uuid_contacts } = req.body;

  if (!Array.isArray(uuid_contacts) || uuid_contacts.length === 0) {
    return res.status(400).json({ error: 'uuid_contacts must be a non-empty array' });
  }

  const uuid = uuidv4();
  const result = await pool.query(
    'INSERT INTO chats (uuid, uuid_primary_contact, uuid_contacts) VALUES ($1, $2, $3) RETURNING *',
    [uuid, req.contactUuid, uuid_contacts]
  );

  return res.status(201).json(result.rows[0]);
});

module.exports = router;
