const { v4: uuidv4 } = require('uuid');

function createContact(phoneNumber) {
  return {
    uuid: uuidv4(),
    phone_number: phoneNumber,
  };
}

module.exports = { createContact };