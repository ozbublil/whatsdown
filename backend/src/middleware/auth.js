const pool = require('../db');

async function auth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7)
    : req.query.token;

  if (!token) {
    return res.status(401).json({ error: 'Missing authorization token' });
  }

  const result = await pool.query('SELECT contact_uuid FROM tokens WHERE token = $1', [token]);

  if (result.rows.length === 0) {
    return res.status(401).json({ error: 'Invalid authorization token' });
  }

  req.contactUuid = result.rows[0].contact_uuid;
  next();
}

module.exports = auth;
