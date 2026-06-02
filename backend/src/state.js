const { EventEmitter } = require('events');

// All in-memory stores. Swap this module's internals for DB calls in the next phase.
const state = {
  contacts: new Map(),      // uuid -> Contact
  tokens: new Map(),        // token -> contact_uuid
  phoneToToken: new Map(),  // phone_number -> token
  chats: new Map(),         // uuid -> OpenChat
  messages: [],             // Message[]
  messageEmitter: new EventEmitter(),
};

module.exports = state;
