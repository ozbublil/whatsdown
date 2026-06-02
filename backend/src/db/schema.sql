CREATE TABLE IF NOT EXISTS contacts (
  uuid UUID PRIMARY KEY,
  phone_number TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS tokens (
  token UUID PRIMARY KEY,
  contact_uuid UUID NOT NULL REFERENCES contacts(uuid)
);

CREATE TABLE IF NOT EXISTS chats (
  uuid UUID PRIMARY KEY,
  uuid_primary_contact UUID NOT NULL REFERENCES contacts(uuid),
  uuid_contacts UUID[] NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS messages (
  uuid UUID PRIMARY KEY,
  open_chat_uuid UUID NOT NULL REFERENCES chats(uuid),
  uuid_sender UUID NOT NULL REFERENCES contacts(uuid),
  text TEXT NOT NULL,
  date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_chat_date ON messages (open_chat_uuid, date DESC);
