export interface Contact {
  id: string;
  name: string;
  avatarUrl: string;
  phone: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string; // matches Contact.id or 'me'
  text: string;
  timestamp: string; // ISO string
}

export interface Chat {
  id: string;
  contact: Contact;
  messages: Message[];
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messagePage: number;
  hasMoreMessages: boolean;
}
