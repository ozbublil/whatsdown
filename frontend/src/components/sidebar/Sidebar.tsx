import { useState, useRef, useEffect } from 'react';
import { Search, MoreVertical, MessageSquarePlus, ArrowLeft, LogOut } from 'lucide-react';
import type { Chat, Contact } from '../../types';
import ChatListItem from './ChatListItem';
import './Sidebar.css';

interface Props {
  chats: Chat[];
  contacts: Contact[];
  selectedChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onNewChat: (contactId: string) => void;
  onLogout: () => void;
}

export default function Sidebar({ chats, contacts, selectedChatId, onSelectChat, onNewChat, onLogout }: Props) {
  const [query, setQuery] = useState('');
  const [showContacts, setShowContacts] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showUserMenu) return;
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showUserMenu]);

  const filtered = chats.filter(
    (c) =>
      c.contact.name.toLowerCase().includes(query.toLowerCase()) ||
      c.lastMessage.toLowerCase().includes(query.toLowerCase())
  );

  function handleNewChatClick() {
    setShowContacts((v) => !v);
    setQuery('');
  }

  function handleSelectContact(contactId: string) {
    onNewChat(contactId);
    setShowContacts(false);
  }

  return (
    <aside className="sidebar">
      <div className="sidebar__header">
        <div className="sidebar__avatar-wrap" ref={menuRef}>
          <div
            className="sidebar__user-avatar"
            onClick={() => setShowUserMenu((v) => !v)}
            aria-label="User menu"
          >
            O
          </div>
          {showUserMenu && (
            <div className="sidebar__user-menu">
              <button className="sidebar__user-menu-item" onClick={onLogout}>
                <LogOut size={15} />
                Log out
              </button>
            </div>
          )}
        </div>
        <div className="sidebar__actions">
          <button
            className={`sidebar__icon-btn${showContacts ? ' sidebar__icon-btn--active' : ''}`}
            aria-label="New chat"
            onClick={handleNewChatClick}
          >
            <MessageSquarePlus size={20} />
          </button>
          <button className="sidebar__icon-btn" aria-label="Menu">
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      {showContacts ? (
        <>
          <div className="sidebar__contacts-header">
            <button className="sidebar__icon-btn" onClick={() => setShowContacts(false)} aria-label="Back">
              <ArrowLeft size={18} />
            </button>
            <span className="sidebar__contacts-title">New chat</span>
          </div>
          <div className="sidebar__list">
            {contacts.map((c) => (
              <div key={c.id} className="sidebar__contact-item" onClick={() => handleSelectContact(c.id)}>
                <img className="sidebar__contact-avatar" src={c.avatarUrl} alt={c.name} />
                <div className="sidebar__contact-info">
                  <span className="sidebar__contact-name">{c.name}</span>
                  <span className="sidebar__contact-phone">{c.phone}</span>
                </div>
              </div>
            ))}
            {contacts.length === 0 && (
              <p className="sidebar__empty">No contacts available</p>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="sidebar__search-wrap">
            <Search size={15} className="sidebar__search-icon" />
            <input
              className="sidebar__search"
              type="text"
              placeholder="Search or start new chat"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="sidebar__list">
            {filtered.map((chat) => (
              <ChatListItem
                key={chat.id}
                chat={chat}
                isActive={chat.id === selectedChatId}
                onSelectChat={onSelectChat}
              />
            ))}
            {filtered.length === 0 && (
              <p className="sidebar__empty">No chats found</p>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
