import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { cork } from '../images';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9090';
const XP_FONT = "Tahoma, 'Segoe UI', sans-serif";

function OnboardingPage() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const [aesthetics, setAesthetics] = useState([]);
  const [selected, setSelected] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/api/aesthetics`)
      .then((r) => r.json())
      .then(setAesthetics)
      .catch(() => setError('Could not load aesthetics. Try refreshing.'));
  }, []);

  const toggle = (a) => {
    setSelected((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );
  };

  const handleSave = async () => {
    if (selected.length === 0) {
      setError('Pick at least one style to continue.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/auth/preferences`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ aesthetics: selected }),
      });
      if (!res.ok) throw new Error('Failed to save preferences');
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  const handleSkip = () => navigate('/', { replace: true });

  return (
    <main style={{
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
      padding: '2rem 1rem',
    }}>
      <div style={{
        width: '520px',
        maxWidth: '96vw',
        boxShadow: '2px 3px 12px rgba(0,0,0,0.35)',
        borderRadius: '8px 8px 4px 4px',
        overflow: 'hidden',
        animation: 'page-pop-in 0.4s ease-out',
      }}>
        {/* XP title bar */}
        <div style={{
          background: 'linear-gradient(180deg, #0A246A 0%, #3A6EA5 8%, #4A86C8 40%, #3A6EA5 88%, #0A246A 100%)',
          padding: '3px 8px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          userSelect: 'none',
        }}>
          <span style={{ fontSize: '10px' }}>✨</span>
          <span style={{ color: '#fff', fontSize: '12px', fontWeight: 700, flex: 1 }}>
            Style Setup — Welcome, {user?.name?.split(' ')[0] || 'there'}!
          </span>
        </div>

        {/* Body */}
        <div style={{
          background: '#ECE9D8',
          padding: '20px 24px 24px',
          borderLeft: '2px solid #fff',
          borderRight: '2px solid #808080',
          borderBottom: '2px solid #808080',
        }}>
          <p style={{ fontSize: '12px', color: '#000', marginBottom: '6px', margin: '0 0 4px' }}>
            Pick your aesthetics to personalize your Boardwalk experience.
          </p>
          <p style={{ fontSize: '11px', color: '#808080', marginBottom: '16px', margin: '0 0 16px' }}>
            Boba will use these to find products that match your vibe.
          </p>

          {error && (
            <div style={{
              fontSize: '11px', color: '#C0392B', marginBottom: '12px',
              padding: '4px 8px', background: '#FDE8E8', border: '1px solid #E8A0A0', borderRadius: '2px',
            }}>
              {error}
            </div>
          )}

          {aesthetics.length === 0 && !error ? (
            <div style={{ fontSize: '12px', color: '#808080', padding: '20px 0', textAlign: 'center' }}>
              Loading aesthetics...
            </div>
          ) : (
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              marginBottom: '20px',
              maxHeight: '260px',
              overflowY: 'auto',
              padding: '2px',
            }}>
              {aesthetics.map((a) => {
                const isOn = selected.includes(a);
                return (
                  <button
                    key={a}
                    onClick={() => toggle(a)}
                    style={{
                      padding: '5px 12px',
                      fontFamily: XP_FONT,
                      fontSize: '11px',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      border: isOn ? '1px solid #003C74' : '1px solid #7F9DB9',
                      background: isOn ? '#C8D8F0' : '#ECE9D8',
                      color: isOn ? '#0A246A' : '#000',
                      fontWeight: isOn ? 700 : 400,
                      boxShadow: isOn
                        ? 'inset 1px 1px 0 #7F9DB9'
                        : '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
                      textTransform: 'capitalize',
                    }}
                  >
                    {isOn ? '✓ ' : ''}{a}
                  </button>
                );
              })}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button
              onClick={handleSkip}
              style={{
                padding: '4px 20px',
                fontFamily: XP_FONT,
                fontSize: '11px',
                background: '#ECE9D8',
                border: '1px solid #808080',
                borderRadius: '3px',
                cursor: 'pointer',
                boxShadow: '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
                color: '#000',
              }}
            >
              Skip
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                padding: '4px 24px',
                fontFamily: XP_FONT,
                fontSize: '11px',
                background: '#ECE9D8',
                border: '1px solid #003C74',
                borderRadius: '3px',
                cursor: saving ? 'not-allowed' : 'pointer',
                boxShadow: '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
                color: '#000',
                opacity: saving ? 0.6 : 1,
              }}
            >
              {saving ? 'Saving...' : 'Save & Continue'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default OnboardingPage;
