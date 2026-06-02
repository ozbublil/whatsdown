const express = require('express');
const authRoutes = require('./auth');
const chatsRoutes = require('./chats');
const messagesRoutes = require('./messages');
const contactsRoutes = require('./contacts');

const router = express.Router();

router.use(authRoutes);
router.use(chatsRoutes);
router.use(messagesRoutes);
router.use(contactsRoutes);

module.exports = router;