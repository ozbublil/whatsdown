const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/contacts', auth, async (req, res) => {
  const result = await pool.query(
    'SELECT uuid, name, phone_number FROM contacts WHERE uuid != $1 ORDER BY name',
    [req.contactUuid]
  );
  res.json(result.rows);
});

module.exports = router;
