const { v4: uuidv4 } = require('uuid');

function createMessage(openChatUuid, uuidSender, text) {
  return {
    uuid: uuidv4(),
    open_chat_uuid: openChatUuid,
    uuid_sender: uuidSender,
    text,
    date: new Date().toISOString(),
  };
}

module.exports = { createMessage };