import { useState, type FormEvent } from 'react';
import { Phone } from 'lucide-react';
import { setToken, setContactUuid } from '../../utils/cookies';
import './LoginForm.css';

interface Props {
  onLogin: () => void;
}

export default function LoginForm({ onLogin }: Props) {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!phone.trim()) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('http://localhost:3001/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: phone.trim() }),
      });

      if (!res.ok) throw new Error('Login failed');

      const { token, contact_uuid } = await res.json();
      setToken(token);
      setContactUuid(contact_uuid);
      onLogin();
    } catch {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <label className="login-form__label" htmlFor="phone">
        Phone Number
      </label>
      <div className="login-form__input-wrap">
        <Phone size={16} className="login-form__input-icon" />
        <input
          id="phone"
          className="login-form__input"
          type="tel"
          placeholder="+1 555 0100"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          autoFocus
        />
      </div>
      {error && <p className="login-form__error">{error}</p>}
      <button className="login-form__btn" type="submit" disabled={!phone.trim() || loading}>
        {loading ? 'Logging in…' : 'Log In'}
      </button>
    </form>
  );
}
