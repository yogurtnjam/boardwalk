import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import XpWindow from '../components/XpWindow';
import { cork, boba, onboardingQuiz } from '../images';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9090';
const FONT = "'Proxima Nova', system-ui, -apple-system, 'Segoe UI', sans-serif";

const OCCASIONS = [
  'Everyday', 'Work / Office', 'Date Night', 'Going Out',
  'Travel', 'Active / Gym', 'Special Events',
];

const STEP_TITLES = [
  "What's your vibe?",
  "What's your budget?",
  "What do you usually dress for?",
];

function OnboardingPage() {
  const { token } = useAuth();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Step 1: aesthetics (fetched from backend)
  const [aesthetics, setAesthetics] = useState([]);
  const [selectedVibes, setSelectedVibes] = useState([]);
  // Step 2: budget
  const [budgetMin, setBudgetMin] = useState(20);
  const [budgetMax, setBudgetMax] = useState(200);
  // Step 3: occasions
  const [selectedOccasions, setSelectedOccasions] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/api/aesthetics`)
      .then((r) => r.json())
      .then(setAesthetics)
      .catch(() => setError('Could not load aesthetics. Try refreshing.'));
  }, []);

  const toggleVibe = (label) => {
    setSelectedVibes((prev) =>
      prev.includes(label) ? prev.filter((v) => v !== label) : [...prev, label]
    );
  };

  const toggleOccasion = (occ) => {
    setSelectedOccasions((prev) =>
      prev.includes(occ) ? prev.filter((o) => o !== occ) : [...prev, occ]
    );
  };

  const handleFinish = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/auth/preferences`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          aesthetics: selectedVibes,
          budgetMin,
          budgetMax,
          occasions: selectedOccasions,
          onboardingComplete: true,
        }),
      });
      if (!res.ok) throw new Error('Failed to save preferences');
      window.location.href = '/';
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  const canAdvance = step === 0 ? selectedVibes.length > 0
    : step === 1 ? true
    : selectedOccasions.length > 0;

  const xpBtnStyle = (active) => ({
    fontFamily: 'Tahoma, sans-serif', fontSize: 12, fontWeight: active ? 600 : 400,
    color: active ? '#fff' : '#000',
    background: active ? '#316AC5' : '#ECE9D8',
    border: 'none',
    borderRight: '1px solid #bbb',
    borderBottom: '1px solid #bbb',
    borderLeft: '1px solid #bbb',
    borderRadius: 0,
    cursor: 'pointer', transition: 'all 0.1s ease',
    boxShadow: 'none',
    textTransform: 'capitalize',
  });

  const navBtnStyle = {
    fontFamily: 'Tahoma, sans-serif', fontSize: 12, fontWeight: 600,
    color: '#000', background: '#ECE9D8',
    border: '1px solid #003C74', borderRadius: 3, padding: '7px 20px',
    cursor: 'pointer',
    boxShadow: '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
  };

  return (
    <main style={{
      backgroundImage: `url(${cork})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-start',
      fontFamily: FONT,
      padding: '10px 20px 40px',
      animation: 'page-fade-in 0.5s ease-out',
    }}>
      <img
        src={onboardingQuiz}
        alt="Onboarding Quiz"
        style={{
          width: '850px',
          maxWidth: '92vw',
          pointerEvents: 'none',
          flexShrink: 0,
          animation: 'page-slide-up 0.6s ease-out',
        }}
      />

      <XpWindow title={`Setup Wizard - Step ${step + 1} of 3`} style={{ width: 460, maxWidth: '100%' }}>
        <div style={{ background: '#ECE9D8' }}>
          {/* Header with Boba + step indicator */}
          <div style={{ padding: '20px 24px 16px', display: 'flex', alignItems: 'center', gap: 16, borderBottom: '1px solid #ACA899' }}>
            <img src={boba} alt="Boba" style={{ width: 52, height: 52, objectFit: 'contain', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#333', fontFamily: 'Tahoma, sans-serif', marginBottom: 4 }}>
                {STEP_TITLES[step]}
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{
                    flex: 1, height: 6,
                    background: i <= step ? 'linear-gradient(to right, #3A6EA5, #4A86C8)' : '#ccc',
                    border: '1px solid #7F9DB9',
                    transition: 'background 0.3s ease',
                  }} />
                ))}
              </div>
            </div>
          </div>

          {/* Error banner */}
          {error && (
            <div style={{
              fontSize: 11, color: '#C0392B', margin: '12px 24px 0',
              padding: '4px 8px', background: '#FDE8E8', border: '1px solid #E8A0A0', borderRadius: 2,
            }}>
              {error}
            </div>
          )}

          {/* Step content */}
          <div style={{ padding: '20px 24px', animation: 'page-slide-up 0.3s ease-out' }}>

            {/* Step 1: Aesthetics (fetched from backend) */}
            {step === 0 && (
              <div>
                <div style={{ fontSize: 12, color: '#555', marginBottom: 12, fontFamily: 'Tahoma, sans-serif' }}>
                  Pick the styles that feel like you:
                </div>
                {aesthetics.length === 0 && !error ? (
                  <div style={{ fontSize: 12, color: '#808080', padding: '20px 0', textAlign: 'center' }}>
                    Loading aesthetics...
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', borderTop: '1px solid #bbb', borderLeft: '1px solid #bbb' }}>
                    {aesthetics.map((a) => {
                      const active = selectedVibes.includes(a);
                      return (
                        <button key={a} onClick={() => toggleVibe(a)} style={{
                          ...xpBtnStyle(active),
                          padding: '10px 16px',
                          borderLeft: 'none',
                        }}>
                          {a}
                        </button>
                      );
                    })}
                  </div>
                )}
                {selectedVibes.length > 0 && (
                  <div style={{ marginTop: 12, background: '#fff', border: '1.5px solid #7F9DB9', padding: '8px 12px', fontSize: 12, color: '#333' }}>
                    Selected: {selectedVibes.join(', ')}
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Budget */}
            {step === 1 && (
              <div>
                <div style={{ fontSize: 12, color: '#555', marginBottom: 12, fontFamily: 'Tahoma, sans-serif' }}>
                  Set your default price range per item:
                </div>
                <div style={{ background: '#fff', border: '1.5px solid #7F9DB9', padding: '16px 18px', marginBottom: 8 }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: '#316AC5', textAlign: 'center', marginBottom: 14, fontFamily: 'Tahoma, sans-serif' }}>
                    ${budgetMin} - ${budgetMax}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#555', fontFamily: 'Tahoma, sans-serif' }}>
                      <span style={{ minWidth: 28 }}>Min</span>
                      <input type="range" min={0} max={500} step={10} value={budgetMin}
                        onChange={(e) => setBudgetMin(Math.min(Number(e.target.value), budgetMax - 10))}
                        style={{ flex: 1, accentColor: '#316AC5' }} />
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#555', fontFamily: 'Tahoma, sans-serif' }}>
                      <span style={{ minWidth: 28 }}>Max</span>
                      <input type="range" min={0} max={500} step={10} value={budgetMax}
                        onChange={(e) => setBudgetMax(Math.max(Number(e.target.value), budgetMin + 10))}
                        style={{ flex: 1, accentColor: '#316AC5' }} />
                    </label>
                  </div>
                </div>
                <div style={{ fontSize: 11, color: '#888', textAlign: 'center', fontFamily: 'Tahoma, sans-serif' }}>
                  You can always change this later in your profile
                </div>
              </div>
            )}

            {/* Step 3: Occasions */}
            {step === 2 && (
              <div>
                <div style={{ fontSize: 12, color: '#555', marginBottom: 12, fontFamily: 'Tahoma, sans-serif' }}>
                  Pick all that apply:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', borderTop: '1px solid #bbb', borderLeft: '1px solid #bbb' }}>
                  {OCCASIONS.map((occ) => {
                    const active = selectedOccasions.includes(occ);
                    return (
                      <button key={occ} onClick={() => toggleOccasion(occ)} style={{
                        ...xpBtnStyle(active),
                        padding: '10px 18px',
                        borderLeft: 'none',
                      }}>
                        {occ}
                      </button>
                    );
                  })}
                </div>
                {selectedOccasions.length > 0 && (
                  <div style={{ marginTop: 12, background: '#fff', border: '1.5px solid #7F9DB9', padding: '8px 12px', fontSize: 12, color: '#333' }}>
                    Selected: {selectedOccasions.join(', ')}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Navigation bar */}
          <div style={{
            padding: '12px 24px', borderTop: '1px solid #ACA899',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            {step > 0 ? (
              <button onClick={() => setStep((s) => s - 1)} style={navBtnStyle}>
                &lt; Back
              </button>
            ) : <div />}

            {step < 2 ? (
              <button onClick={() => setStep((s) => s + 1)} disabled={!canAdvance} style={{
                ...navBtnStyle,
                background: canAdvance ? '#ECE9D8' : '#ddd',
                color: canAdvance ? '#000' : '#999',
                cursor: canAdvance ? 'pointer' : 'default',
              }}>
                Next &gt;
              </button>
            ) : (
              <button onClick={handleFinish} disabled={!canAdvance || saving} style={{
                ...navBtnStyle,
                background: canAdvance && !saving ? '#ECE9D8' : '#ddd',
                color: canAdvance && !saving ? '#000' : '#999',
                cursor: canAdvance && !saving ? 'pointer' : 'default',
              }}>
                {saving ? 'Saving...' : "Let's go!"}
              </button>
            )}
          </div>
        </div>
      </XpWindow>
    </main>
  );
}

export default OnboardingPage;
