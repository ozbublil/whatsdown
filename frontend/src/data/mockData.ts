import type { Chat } from '../types';

export const CURRENT_USER_ID = 'me';

export const mockChats: Chat[] = [
  {
    id: 'chat-1',
    contact: {
      id: 'contact-1',
      name: 'Alice Martins',
      avatarUrl: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Alice',
      phone: '+1 555 0101',
    },
    lastMessage: 'See you tomorrow!',
    lastMessageTime: '10:42 AM',
    unreadCount: 2,
    messagePage: 1,
    hasMoreMessages: false,
    messages: [
      { id: 'm1', chatId: 'chat-1', senderId: 'contact-1', text: 'Hey! Are we still on for lunch?', timestamp: '2026-05-26T10:30:00Z' },
      { id: 'm2', chatId: 'chat-1', senderId: 'me', text: 'Yeah, definitely! 1pm works?', timestamp: '2026-05-26T10:35:00Z' },
      { id: 'm3', chatId: 'chat-1', senderId: 'contact-1', text: 'Perfect, see you tomorrow!', timestamp: '2026-05-26T10:42:00Z' },
    ],
  },
  {
    id: 'chat-2',
    contact: {
      id: 'contact-2',
      name: 'Bob Chen',
      avatarUrl: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Bob',
      phone: '+1 555 0102',
    },
    lastMessage: 'The PR is ready for review',
    lastMessageTime: '9:15 AM',
    unreadCount: 0,
    messagePage: 1,
    hasMoreMessages: false,
    messages: [
      { id: 'm4', chatId: 'chat-2', senderId: 'me', text: 'Bob, did you finish the feature branch?', timestamp: '2026-05-26T09:00:00Z' },
      { id: 'm5', chatId: 'chat-2', senderId: 'contact-2', text: 'Almost done, just fixing a small bug', timestamp: '2026-05-26T09:10:00Z' },
      { id: 'm6', chatId: 'chat-2', senderId: 'contact-2', text: 'The PR is ready for review', timestamp: '2026-05-26T09:15:00Z' },
    ],
  },
  {
    id: 'chat-3',
    contact: {
      id: 'contact-3',
      name: 'Sara López',
      avatarUrl: 'https://api.dicebear.com/9.x/thumbs/svg?seed=Sara',
      phone: '+1 555 0103',
    },
    lastMessage: 'Thanks for the help!',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    messagePage: 1,
    hasMoreMessages: false,
    messages: [
      { id: 'm7', chatId: 'chat-3', senderId: 'contact-3', text: 'Can you explain how the auth flow works?', timestamp: '2026-05-25T14:00:00Z' },
      { id: 'm8', chatId: 'chat-3', senderId: 'me', text: 'Sure! The token is stored in localStorage and refreshed every hour.', timestamp: '2026-05-25T14:05:00Z' },
      { id: 'm9', chatId: 'chat-3', senderId: 'contact-3', text: 'That makes sense, thanks for the help!', timestamp: '2026-05-25T14:10:00Z' },
    ],
  },
  {
    id: 'chat-4',
    contact: {
      id: 'contact-4',
      name: 'David Okafor',
      avatarUrl: 'https://api.dicebear.com/9.x/thumbs/svg?seed=David',
      phone: '+1 555 0104',
    },
    lastMessage: "Let's catch up soon",
    lastMessageTime: 'Mon',
    unreadCount: 1,
    messagePage: 1,
    hasMoreMessages: false,
    messages: [
      { id: 'm10', chatId: 'chat-4', senderId: 'contact-4', text: "Haven't heard from you in a while!", timestamp: '2026-05-25T18:00:00Z' },
      { id: 'm11', chatId: 'chat-4', senderId: 'me', text: 'I know, been super busy with the project', timestamp: '2026-05-25T18:30:00Z' },
      { id: 'm12', chatId: 'chat-4', senderId: 'contact-4', text: "No worries! Let's catch up soon", timestamp: '2026-05-25T18:45:00Z' },
    ],
  },
];
