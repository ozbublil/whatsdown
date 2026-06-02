import type { Message } from '../../types';
import './MessageBubble.css';

interface Props {
  message: Message;
  isSent: boolean;
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function MessageBubble({ message, isSent }: Props) {
  return (
    <div className={`bubble-row${isSent ? ' bubble-row--sent' : ''}`}>
      <div className={`bubble${isSent ? ' bubble--sent' : ' bubble--received'}`}>
        <span className="bubble__text">{message.text}</span>
        <span className="bubble__time">{formatTime(message.timestamp)}</span>
      </div>
    </div>
  );
}
