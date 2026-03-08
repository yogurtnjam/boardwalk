import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { cork, boardwalk } from '../images';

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

function LoginPage() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setLoading(true);
    try {
      const { isNewUser } = await loginWithGoogle(credentialResponse.credential);
      if (isNewUser) {
        navigate('/onboarding', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Google sign-in failed. Please try again.');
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
        {/* XP title bar */}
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

        {/* Body */}
        <div style={{
          background: '#ECE9D8',
          padding: '24px 24px 28px',
          borderLeft: '2px solid #fff',
          borderRight: '2px solid #808080',
          borderBottom: '2px solid #808080',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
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
              Sign in to your Boardwalk account
            </span>
          </div>

          {error && (
            <div style={{
              fontSize: '11px', color: '#C0392B', marginBottom: '14px',
              padding: '4px 8px', background: '#FDE8E8', border: '1px solid #E8A0A0', borderRadius: '2px',
            }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
            {loading ? (
              <div style={{ fontSize: '12px', color: '#808080', padding: '10px 0' }}>Signing in...</div>
            ) : (
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError('Google sign-in failed. Please try again.')}
                useOneTap={false}
                shape="rectangular"
                text="signin_with"
                size="large"
                width="300"
              />
            )}
            <div style={{ fontSize: '10px', color: '#808080', textAlign: 'center', marginTop: '4px' }}>
              Boardwalk uses Google to keep your account secure.
            </div>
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
