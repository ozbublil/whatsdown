import { apiFetch } from './client';

export interface RawContact {
  uuid: string;
  name: string;
  phone_number: string;
}

export interface RawChat {
  uuid: string;
  uuid_primary_contact: string;
  uuid_contacts: string[];
}

export function getContacts(): Promise<RawContact[]> {
  return apiFetch('/contacts');
}

export function getChats(): Promise<RawChat[]> {
  return apiFetch('/chats');
}

export function createChat(uuid_contacts: string[]): Promise<RawChat> {
  return apiFetch('/chats', {
    method: 'POST',
    body: JSON.stringify({ uuid_contacts }),
  });
}
