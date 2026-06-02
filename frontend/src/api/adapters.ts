import type { Contact, Chat } from '../types';
import type { RawContact, RawChat } from './index';

export function adaptContact(raw: RawContact): Contact {
  return {
    id: raw.uuid,
    name: raw.name || raw.phone_number,
    avatarUrl: `https://api.dicebear.com/9.x/thumbs/svg?seed=${raw.uuid}`,
    phone: raw.phone_number,
  };
}

export function adaptChat(
  raw: RawChat,
  contactsById: Record<string, Contact>,
  myUuid: string
): Chat | null {
  const otherUuid =
    raw.uuid_primary_contact === myUuid
      ? raw.uuid_contacts[0]
      : raw.uuid_primary_contact;

  const contact = contactsById[otherUuid];
  if (!contact) return null;

  return {
    id: raw.uuid,
    contact,
    messages: [],
    lastMessage: '',
    lastMessageTime: '',
    unreadCount: 0,
    messagePage: 0,
    hasMoreMessages: false,
  };
}
