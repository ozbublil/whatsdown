import { memo } from 'react';
import type { Chat } from '../../types';
import './ChatListItem.css';

interface Props {
  chat: Chat;
  isActive: boolean;
  onSelectChat: (id: string) => void;
}

export default memo(function ChatListItem({ chat, isActive, onSelectChat }: Props) {
  const { contact, lastMessage, lastMessageTime, unreadCount } = chat;

  return (
    <button
      className={`chat-item${isActive ? ' chat-item--active' : ''}`}
      onClick={() => onSelectChat(chat.id)}
    >
      <img
        className="chat-item__avatar"
        src={contact.avatarUrl}
        alt={contact.name}
      />
      <div className="chat-item__content">
        <div className="chat-item__top">
          <span className="chat-item__name">{contact.name}</span>
          <span className="chat-item__time">{lastMessageTime}</span>
        </div>
        <div className="chat-item__bottom">
          <span className="chat-item__snippet">{lastMessage}</span>
          {unreadCount > 0 && (
            <span className="chat-item__badge">{unreadCount}</span>
          )}
        </div>
      </div>
    </button>
  );
});
