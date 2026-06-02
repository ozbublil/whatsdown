const { v4: uuidv4 } = require('uuid');

function createOpenChat(uuidPrimaryContact, uuidContacts = []) {
  return {
    uuid: uuidv4(),
    uuid_primary_contact: uuidPrimaryContact,
    uuid_contacts: uuidContacts,
  };
}

module.exports = { createOpenChat };