const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { EventEmitter } = require('events');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
const messageEmitter = new EventEmitter();

router.get('/messages/stream', auth, (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const onMessage = (message) => {
    res.write(`data: ${JSON.stringify(message)}\n\n`);
  };

  messageEmitter.on('message', onMessage);

  const keepAlive = setInterval(() => {
    res.write(': ping\n\n');
  }, 15000);

  req.on('close', () => {
    clearInterval(keepAlive);
    messageEmitter.off('message', onMessage);
  });
});

router.get('/messages', auth, async (req, res) => {
  const { open_chat_uuid } = req.query;

  if (!open_chat_uuid) {
    return res.status(400).json({ error: 'open_chat_uuid query parameter is required' });
  }

  const page = Math.max(1, parseInt(req.query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize) || 20));
  const offset = (page - 1) * pageSize;

  // Fetch newest-first; grab one extra to detect whether older pages exist
  const result = await pool.query(
    'SELECT * FROM messages WHERE open_chat_uuid = $1 ORDER BY date DESC LIMIT $2 OFFSET $3',
    [open_chat_uuid, pageSize + 1, offset]
  );

  const hasMore = result.rows.length > pageSize;
  const messages = result.rows.slice(0, pageSize).reverse();

  res.json({ messages, hasMore });
});

router.post('/messages', auth, async (req, res) => {
  const { text, uuid_sender, open_chat_uuid } = req.body;

  if (!text || !uuid_sender || !open_chat_uuid) {
    return res.status(400).json({ error: 'text, uuid_sender, and open_chat_uuid are required' });
  }

  const result = await pool.query(
    'INSERT INTO messages (uuid, open_chat_uuid, uuid_sender, text) VALUES ($1, $2, $3, $4) RETURNING *',
    [uuidv4(), open_chat_uuid, uuid_sender, text]
  );

  const message = result.rows[0];
  messageEmitter.emit('message', message);

  return res.status(201).json(message);
});

module.exports = router;
