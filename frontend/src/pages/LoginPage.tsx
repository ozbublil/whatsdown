import { MessageCircle } from 'lucide-react';
import LoginForm from '../components/login/LoginForm';
import './LoginPage.css';

interface Props {
  onLogin: () => void;
}

export default function LoginPage({ onLogin }: Props) {
  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-card__brand">
          <div className="login-card__logo">
            <MessageCircle size={32} strokeWidth={1.5} />
          </div>
          <h1 className="login-card__title">WhatsDown</h1>
          <p className="login-card__subtitle">Stay connected, always.</p>
        </div>
        <LoginForm onLogin={onLogin} />
      </div>
    </div>
  );
}
