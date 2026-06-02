import { useState, useEffect, useRef, useCallback } from 'react';
import { MessageCircle } from 'lucide-react';
import { getContactUuid, getToken } from '../utils/cookies';
import { apiFetch } from '../api/client';
import { getContacts, getChats, createChat } from '../api';
import { adaptContact, adaptChat } from '../api/adapters';
import type { Chat, Contact, Message } from '../types';
import Sidebar from '../components/sidebar/Sidebar';
import ChatWindow from '../components/chat/ChatWindow';
import './WorkspacePage.css';

interface Props {
  onLogout: () => void;
}

export default function WorkspacePage({ onLogout }: Props) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const loadingMoreRef = useRef<Set<string>>(new Set());
  const chatsRef = useRef<Chat[]>([]);
  chatsRef.current = chats;
  const selectChatAbortRef = useRef<AbortController | null>(null);

  const myUuid = getContactUuid() ?? '';
  const selectedChat = chats.find((c) => c.id === selectedChatId) ?? null;

  useEffect(() => {
    if (!myUuid) return;
    const token = getToken();
    const es = new EventSource(`http://localhost:3001/api/messages/stream?token=${token}`);

    es.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.uuid_sender === myUuid) return;

      const adapted: Message = {
        id: msg.uuid,
        chatId: msg.open_chat_uuid,
        senderId: msg.uuid_sender,
        text: msg.text,
        timestamp: msg.date,
      };
      const time = new Date(msg.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      setChats((prev) =>
        prev.map((c) =>
          c.id === msg.open_chat_uuid
            ? { ...c, messages: [...c.messages, adapted], lastMessage: msg.text, lastMessageTime: time }
            : c
        )
      );
    };

    return () => es.close();
  }, [myUuid]);

  useEffect(() => {
    async function load() {
      const [rawContacts, rawChats] = await Promise.all([getContacts(), getChats()]);

      const adapted = rawContacts.map(adaptContact);
      setContacts(adapted);

      const byId: Record<string, Contact> = {};
      adapted.forEach((c) => (byId[c.id] = c));

      const adaptedChats = rawChats
        .map((rc) => adaptChat(rc, byId, myUuid))
        .filter((c): c is Chat => c !== null);
      setChats(adaptedChats);
    }
    load();
  }, [myUuid]);

  const handleSelectChat = useCallback(async (chatId: string) => {
    selectChatAbortRef.current?.abort();
    const ac = new AbortController();
    selectChatAbortRef.current = ac;

    setSelectedChatId(chatId);
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c))
    );

    try {
      const { messages: rawMsgs, hasMore } = await apiFetch<{
        messages: Array<{ uuid: string; open_chat_uuid: string; uuid_sender: string; text: string; date: string }>;
        hasMore: boolean;
      }>(`/messages?open_chat_uuid=${chatId}&page=1&pageSize=20`, { signal: ac.signal });

      const messages: Message[] = rawMsgs.map((m) => ({
        id: m.uuid,
        chatId: m.open_chat_uuid,
        senderId: m.uuid_sender,
        text: m.text,
        timestamp: m.date,
      }));
      const last = messages.at(-1);
      setChats((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? {
                ...c,
                messages,
                messagePage: 1,
                hasMoreMessages: hasMore,
                lastMessage: last?.text ?? c.lastMessage,
                lastMessageTime: last ? new Date(last.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : c.lastMessageTime,
              }
            : c
        )
      );
    } catch (err) {
      if ((err as Error).name !== 'AbortError') throw err;
    }
  }, []);

  const handleLoadMore = useCallback(async (chatId: string) => {
    const chat = chatsRef.current.find((c) => c.id === chatId);
    if (!chat || !chat.hasMoreMessages || loadingMoreRef.current.has(chatId)) return;

    loadingMoreRef.current.add(chatId);
    const nextPage = chat.messagePage + 1;

    const { messages: rawMsgs, hasMore } = await apiFetch<{
      messages: Array<{ uuid: string; open_chat_uuid: string; uuid_sender: string; text: string; date: string }>;
      hasMore: boolean;
    }>(`/messages?open_chat_uuid=${chatId}&page=${nextPage}&pageSize=20`);

    const older: Message[] = rawMsgs.map((m) => ({
      id: m.uuid,
      chatId: m.open_chat_uuid,
      senderId: m.uuid_sender,
      text: m.text,
      timestamp: m.date,
    }));

    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? { ...c, messages: [...older, ...c.messages], messagePage: nextPage, hasMoreMessages: hasMore }
          : c
      )
    );

    loadingMoreRef.current.delete(chatId);
  }, []);

  const handleBack = useCallback(() => setSelectedChatId(null), []);

  const loadMoreCallback = useCallback(() => {
    if (selectedChatId) handleLoadMore(selectedChatId);
  }, [selectedChatId, handleLoadMore]);

  async function handleNewChat(contactId: string) {
    const raw = await createChat([contactId]);
    const byId: Record<string, Contact> = {};
    contacts.forEach((c) => (byId[c.id] = c));
    const newChat = adaptChat(raw, byId, myUuid);
    if (!newChat) return;
    setChats((prev) => [newChat, ...prev]);
    setSelectedChatId(newChat.id);
  }

  async function handleSendMessage(text: string) {
    if (!selectedChatId || !myUuid) return;

    const raw = await apiFetch<{ uuid: string; open_chat_uuid: string; uuid_sender: string; text: string; date: string }>('/messages', {
      method: 'POST',
      body: JSON.stringify({ text, uuid_sender: myUuid, open_chat_uuid: selectedChatId }),
    });
    const newMsg: Message = {
      id: raw.uuid,
      chatId: raw.open_chat_uuid,
      senderId: raw.uuid_sender,
      text: raw.text,
      timestamp: raw.date,
    };
    const time = new Date(raw.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChats((prev) =>
      prev.map((c) =>
        c.id === selectedChatId
          ? { ...c, messages: [...c.messages, newMsg], lastMessage: text, lastMessageTime: time }
          : c
      )
    );
  }

  return (
    <div className={`workspace${selectedChat ? ' workspace--chat-open' : ''}`}>
      <Sidebar
        chats={chats}
        contacts={contacts}
        selectedChatId={selectedChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onLogout={onLogout}
      />
      <main className="workspace__main">
        {selectedChat ? (
          <ChatWindow
            chat={selectedChat}
            hasMoreMessages={selectedChat.hasMoreMessages}
            onSendMessage={handleSendMessage}
            onBack={handleBack}
            onLoadMore={loadMoreCallback}
          />
        ) : (
          <div className="workspace__empty">
            <div className="workspace__empty-icon">
              <MessageCircle size={52} strokeWidth={1} />
            </div>
            <h2>WhatsDown Web</h2>
            <p>Select a chat to start messaging</p>
          </div>
        )}
      </main>
    </div>
  );
}
