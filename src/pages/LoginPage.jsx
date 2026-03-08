import React, { useState } from 'react';
import { cork, boardwalk } from '../images';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9090';
const XP_FONT = "Tahoma, 'Segoe UI', sans-serif";

const WELCOME_TILES = [
  { char: 'W', bg: '#B94A4A' },
  { char: 'e', bg: '#D4839A' },
  { char: 'l', bg: '#8C8C8C' },
  { char: 'c', bg: '#A0522D' },
  { char: 'o', bg: '#5B7A5E' },
  { char: 'm', bg: '#B94A4A' },
  { char: 'e', bg: '#D4839A' },
];

const BACK_TILES = [
  { char: 'B', bg: '#4A4A4A' },
  { char: 'a', bg: '#B94A4A' },
  { char: 'c', bg: '#D4839A' },
  { char: 'k', bg: '#7A7A7A' },
];

const xpInputStyle = {
  width: '100%',
  padding: '4px 6px',
  fontFamily: XP_FONT,
  fontSize: '12px',
  border: '1px solid #7F9DB9',
  borderRadius: '2px',
  outline: 'none',
  boxSizing: 'border-box',
};

const xpBtnStyle = {
  padding: '4px 24px',
  fontFamily: XP_FONT,
  fontSize: '11px',
  background: '#ECE9D8',
  border: '1px solid #003C74',
  borderRadius: '3px',
  cursor: 'pointer',
  boxShadow: '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
  color: '#000',
};

function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = () => {
    window.location.href = `${API_URL}/auth/google`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const body = isRegister ? { name, email, password } : { email, password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');

      localStorage.setItem('boardwalk_token', data.token);
      localStorage.setItem('boardwalk_just_logged_in', 'true');
      window.location.href = '/';
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      style={{
        backgroundImage: `url(${cork})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: XP_FONT,
        position: 'relative',
        overflow: 'hidden',
        animation: 'page-fade-in 0.5s ease-out',
      }}
    >
      <img
        src={boardwalk}
        alt="Boardwalk"
        style={{
          width: '700px',
          maxWidth: '85vw',
          marginBottom: '1.5rem',
          pointerEvents: 'none',
          position: 'relative',
          zIndex: 2,
        }}
      />

      <div style={{
        width: '380px',
        maxWidth: '92vw',
        boxShadow: '2px 3px 12px rgba(0,0,0,0.35)',
        borderRadius: '8px 8px 4px 4px',
        overflow: 'hidden',
        position: 'relative',
        zIndex: 2,
        animation: 'page-pop-in 0.4s ease-out',
      }}>
        <div style={{
          background: 'linear-gradient(180deg, #0A246A 0%, #3A6EA5 8%, #4A86C8 40%, #3A6EA5 88%, #0A246A 100%)',
          padding: '3px 4px',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          userSelect: 'none',
        }}>
          <div style={{
            width: '16px', height: '16px', background: '#fff', borderRadius: '2px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#3A6EA5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <span style={{ color: '#fff', fontSize: '12px', fontWeight: 700, flex: 1 }}>
            Welcome to Boardwalk
          </span>
          <div style={{ display: 'flex', gap: '2px' }}>
            {['_', '\u25A1', '\u2715'].map((icon, i) => (
              <div key={i} style={{
                width: '21px', height: '21px', borderRadius: '3px',
                background: i === 2
                  ? 'linear-gradient(180deg, #E08356 0%, #C0513C 100%)'
                  : 'linear-gradient(180deg, #3C8FD2 0%, #2A6EAF 100%)',
                color: '#fff', fontSize: i === 2 ? '13px' : '14px', lineHeight: '14px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                borderTop: '1px solid #fff', borderLeft: '1px solid #fff',
                borderRight: i === 2 ? '1px solid #8a2010' : '1px solid #1a4a7a',
                borderBottom: i === 2 ? '1px solid #8a2010' : '1px solid #1a4a7a',
              }}>{icon}</div>
            ))}
          </div>
        </div>

        <div style={{
          background: '#ECE9D8',
          padding: '20px 24px 24px',
          borderLeft: '2px solid #fff',
          borderRight: '2px solid #808080',
          borderBottom: '2px solid #808080',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '4px',
              background: 'linear-gradient(135deg, #C0392B, #E74C3C)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <span style={{ fontSize: '12px', color: '#000' }}>
              {isRegister ? 'Create an account to get started' : 'Type a user name and password to log in'}
            </span>
          </div>

          {error && (
            <div style={{
              fontSize: '11px', color: '#C0392B', marginBottom: '10px',
              padding: '4px 8px', background: '#FDE8E8', border: '1px solid #E8A0A0', borderRadius: '2px',
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#000', marginBottom: '3px' }}>
                  Name:
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={xpInputStyle}
                  required
                />
              </div>
            )}

            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#000', marginBottom: '3px' }}>
                {isRegister ? 'Email:' : 'Username:'}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={xpInputStyle}
                required
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#000', marginBottom: '3px' }}>
                Password:
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={xpInputStyle}
                required
                minLength={6}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginBottom: '14px' }}>
              <button
                type="submit"
                disabled={loading}
                style={{ ...xpBtnStyle, opacity: loading ? 0.6 : 1 }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#D4D0C8'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#ECE9D8'}
              >
                {loading ? '...' : 'OK'}
              </button>
              <button
                type="button"
                onClick={() => { setIsRegister(!isRegister); setError(''); }}
                style={{ ...xpBtnStyle, borderColor: '#808080' }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#D4D0C8'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#ECE9D8'}
              >
                {isRegister ? 'Log in' : 'Sign up'}
              </button>
            </div>
          </form>

          <div style={{ borderTop: '1px solid #808080', paddingTop: '12px' }}>
            <div style={{ fontSize: '11px', color: '#808080', textAlign: 'center', marginBottom: '8px' }}>
              or continue with
            </div>
            <button
              onClick={handleGoogleSignIn}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                width: '100%',
                padding: '8px 16px',
                background: '#fff',
                border: '1px solid #7F9DB9',
                borderRadius: '3px',
                fontFamily: XP_FONT,
                fontSize: '12px',
                color: '#000',
                cursor: 'pointer',
                boxShadow: 'inset 0 1px 0 #fff',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#E8F0FE';
                e.currentTarget.style.borderColor = '#4A86C8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#fff';
                e.currentTarget.style.borderColor = '#7F9DB9';
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Sign in with Google
            </button>
          </div>
        </div>
      </div>

      <div style={{
        display: 'flex',
        gap: '3px',
        marginTop: '2rem',
        position: 'relative',
        zIndex: 2,
      }}>
        {WELCOME_TILES.map((t, i) => (
          <span key={`w-${i}`} style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: '28px', height: '28px', borderRadius: '3px',
            backgroundColor: t.bg, color: '#fff',
            fontFamily: "'Proxima Nova', system-ui, sans-serif",
            fontWeight: 700, fontSize: '0.9rem',
          }}>{t.char}</span>
        ))}
        <span style={{ width: '12px' }} />
        {BACK_TILES.map((t, i) => (
          <span key={`b-${i}`} style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: '28px', height: '28px', borderRadius: '3px',
            backgroundColor: t.bg, color: '#fff',
            fontFamily: "'Proxima Nova', system-ui, sans-serif",
            fontWeight: 700, fontSize: '0.9rem',
          }}>{t.char}</span>
        ))}
      </div>
    </main>
  );
}

export default LoginPage;
