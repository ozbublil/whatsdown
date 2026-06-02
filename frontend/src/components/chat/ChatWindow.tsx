import { useEffect, useLayoutEffect, useRef } from 'react';
import { Video, Phone, Search, ArrowLeft, Loader2 } from 'lucide-react';
import type { Chat, Message } from '../../types';
import { getContactUuid } from '../../utils/cookies';
import MessageBubble from './MessageBubble';
import InputBar from './InputBar';
import './ChatWindow.css';

interface Props {
  chat: Chat;
  hasMoreMessages: boolean;
  onSendMessage: (text: string) => void;
  onBack: () => void;
  onLoadMore: () => void;
}

export default function ChatWindow({ chat, hasMoreMessages, onSendMessage, onBack, onLoadMore }: Props) {
  const { contact, messages } = chat;
  const myUuid = getContactUuid() ?? '';

  const feedRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const prevHeadIdRef = useRef<string | undefined>(undefined);
  const savedScrollHeightRef = useRef<number>(0);
  const isLoadingMoreRef = useRef(false);

  // Scroll to bottom when the tail of the message list changes (new message sent/received)
  // but not when older messages are prepended at the head.
  useEffect(() => {
    const head = messages[0]?.id;
    if (head !== prevHeadIdRef.current) {
      // Head changed — this was a prepend; scroll anchoring handles it in useLayoutEffect.
      return;
    }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Scroll anchor: runs synchronously before paint after a prepend.
  useLayoutEffect(() => {
    const feed = feedRef.current;
    if (!feed || savedScrollHeightRef.current === 0) return;
    feed.scrollTop = feed.scrollHeight - savedScrollHeightRef.current;
    savedScrollHeightRef.current = 0;
    isLoadingMoreRef.current = false;
  }, [messages]);

  // Track head message to detect prepend vs append.
  useEffect(() => {
    prevHeadIdRef.current = messages[0]?.id;
  }, [messages]);

  // Scroll to bottom when a new chat is opened (messages reset entirely).
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
    prevHeadIdRef.current = messages[0]?.id;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chat.id]);

  // IntersectionObserver on the top sentinel — triggers load-more when visible.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMoreMessages && !isLoadingMoreRef.current) {
          isLoadingMoreRef.current = true;
          savedScrollHeightRef.current = feedRef.current?.scrollHeight ?? 0;
          onLoadMore();
        }
      },
      { root: feedRef.current, threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMoreMessages, onLoadMore]);

  return (
    <div className="chat-window">
      <header className="chat-window__header">
        <button className="chat-window__back" onClick={onBack} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <img
          className="chat-window__avatar"
          src={contact.avatarUrl}
          alt={contact.name}
        />
        <div className="chat-window__contact">
          <span className="chat-window__name">{contact.name}</span>
          <span className="chat-window__status">online</span>
        </div>
        <div className="chat-window__actions">
          <button className="chat-window__icon-btn" aria-label="Voice call">
            <Phone size={20} />
          </button>
          <button className="chat-window__icon-btn" aria-label="Video call">
            <Video size={20} />
          </button>
          <button className="chat-window__icon-btn" aria-label="Search messages">
            <Search size={20} />
          </button>
        </div>
      </header>

      <div className="chat-window__feed" ref={feedRef}>
        {hasMoreMessages && (
          <div className="chat-window__load-more" ref={sentinelRef}>
            <Loader2 size={18} className="chat-window__spinner" />
          </div>
        )}
        {messages.map((msg: Message) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isSent={msg.senderId === myUuid}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      <InputBar onSend={onSendMessage} />
    </div>
  );
}
