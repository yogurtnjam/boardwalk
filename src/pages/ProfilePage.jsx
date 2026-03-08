import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { useAuth } from '../context/AuthContext';
import StyleDnaCard from '../components/StyleDnaCard';
import { cork, boardwalk } from '../images';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9090';
const FONT = "'Proxima Nova', system-ui, -apple-system, 'Segoe UI', sans-serif";

/* ── XP window chrome ── */
const winBtnBase = {
  width: 21, height: 21, borderRadius: 3,
  background: 'linear-gradient(180deg, #3C8FD2 0%, #2A6EAF 100%)',
  color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
  borderTop: '1px solid #fff', borderLeft: '1px solid #fff',
  borderRight: '1px solid #1a4a7a', borderBottom: '1px solid #1a4a7a',
};

let nextZ = 1;

function XpWindow({ title, icon, helpText, children, style: outerStyle }) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [myZ, setMyZ] = useState(0);
  const dragStart = useRef({ mouseX: 0, mouseY: 0, startX: 0, startY: 0 });

  const onTitleMouseDown = (e) => {
    if (e.target.closest('[data-no-drag]')) return;
    setMyZ(++nextZ);
    dragStart.current = { mouseX: e.clientX, mouseY: e.clientY, startX: offset.x, startY: offset.y };
    setDragging(true);
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => {
      setOffset({
        x: dragStart.current.startX + e.clientX - dragStart.current.mouseX,
        y: dragStart.current.startY + e.clientY - dragStart.current.mouseY,
      });
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [dragging]);

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      transform: `translate(${offset.x}px, ${offset.y}px)`,
      zIndex: dragging ? 99999 : myZ || 1,
      position: 'relative',
      userSelect: dragging ? 'none' : undefined,
      ...outerStyle,
    }}>
      {/* Title bar */}
      <div
        onMouseDown={onTitleMouseDown}
        style={{
          background: 'linear-gradient(180deg, #0A246A 0%, #3A6EA5 8%, #4A86C8 40%, #3A6EA5 88%, #0A246A 100%)',
          padding: '3px 4px', display: 'flex', alignItems: 'center', gap: 4,
          borderRadius: '8px 8px 0 0', userSelect: 'none',
          cursor: dragging ? 'grabbing' : 'grab',
        }}
      >
        {icon && <div style={{
          width: 16, height: 16, background: '#fff', borderRadius: 2,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 10, flexShrink: 0,
        }}>{icon}</div>}
        <span style={{ color: '#fff', fontSize: 12, fontWeight: 700, flex: 1, fontFamily: 'Tahoma, sans-serif' }}>
          {title}
        </span>
        <div data-no-drag="1" style={{ display: 'flex', gap: 2 }}>
          <div
            onClick={() => setShowHelp((h) => !h)}
            style={{ ...winBtnBase, fontSize: 12, lineHeight: '12px', fontWeight: 700, cursor: 'pointer' }}
            title="Help"
          >?</div>
          <div style={{ ...winBtnBase, fontSize: 14, lineHeight: '14px' }}>_</div>
          <div style={{ ...winBtnBase, fontSize: 11, lineHeight: '11px' }}>□</div>
          <div style={{
            ...winBtnBase,
            background: 'linear-gradient(180deg, #E08356 0%, #C0513C 100%)',
            fontSize: 13, lineHeight: '13px',
            borderRight: '1px solid #8a2010', borderBottom: '1px solid #8a2010',
          }}>✕</div>
        </div>
      </div>
      {/* Content */}
      <div style={{
        background: '#fff',
        borderLeft: '2px solid #fff', borderRight: '2px solid #808080',
        borderBottom: '2px solid #808080',
        boxShadow: '2px 2px 10px rgba(0,0,0,0.35), inset 1px 1px 0 #fff',
        overflow: 'hidden',
      }}>
        {showHelp ? (
          <div>
            <div style={{
              padding: '8px 14px', borderBottom: '1px solid #ACA899',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: '#ECE9D8',
            }}>
              <span style={{ fontWeight: 600, fontSize: 13, fontFamily: 'Tahoma, sans-serif' }}>About this window</span>
              <button
                onClick={() => setShowHelp(false)}
                style={{
                  width: 20, height: 20, borderRadius: 2,
                  border: '1px solid #808080', background: '#ECE9D8',
                  cursor: 'pointer', fontSize: 12,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333',
                }}
              >{'\u2715'}</button>
            </div>
            <div style={{ padding: 20, fontSize: 13, lineHeight: 1.7, color: '#333', fontFamily: 'Tahoma, sans-serif', minHeight: 120 }}>
              {helpText}
            </div>
          </div>
        ) : children}
      </div>
      {/* Bottom chrome */}
      <div style={{ height: 3, background: 'linear-gradient(180deg, #808080, #404040)', borderRadius: '0 0 4px 4px' }} />
    </div>
  );
}

/* ── Shared style objects ── */
const fieldLabelStyle = { fontSize: 13, color: '#333', fontWeight: 600, marginBottom: 8 };

const actionBtnStyle = {
  fontFamily: "'Proxima Nova', system-ui, -apple-system, 'Segoe UI', sans-serif",
  fontSize: 13, fontWeight: 600, color: '#fff', background: '#E85D75',
  border: '1.5px solid #c04a60', borderRadius: 2, padding: '9px 22px',
  cursor: 'pointer', letterSpacing: 0.5,
};

const SUSTAIN_LABELS = { 'new-only': 'New Only', 'secondhand-preferred': 'Secondhand Preferred', mix: 'Mix of Both' };

const HELP = {
  profile: 'Your Boardwalk identity card. View your style tags discovered through conversations with Boba, your personal color palette, and your friendship level. The more you chat, the more your profile evolves!',
  dna: 'Your unique Style DNA card is generated by analyzing your conversations with Boba. Once you\'ve chatted enough (at least 3 style notes), Boba creates a shareable card with your style breakdown, tagline, spirit brand, and more. Download it as a PNG or share it directly!',
  preferences: 'Set your style preferences here: sizes, sustainability, budget range, fabric likes and dislikes, style icon, and shopping goals. Boba reads these before every conversation to give you personalized recommendations.',
  stats: 'Track your Boardwalk journey! See how many outfits you\'ve saved, items in your planner, conversations with Boba, and stickers placed. Your Boardwalk Score is the total of all your activity.',
};

function ProfilePage() {
  const { token, user } = useAuth();
  const cardRef = useRef(null);
  const [state, setState] = useState('loading');
  const [dna, setDna] = useState(null);
  const [userName, setUserName] = useState('');
  const [profilePicture, setProfilePicture] = useState('');
  const [memoriesCount, setMemoriesCount] = useState(0);
  const [needed, setNeeded] = useState(3);
  const [exporting, setExporting] = useState(false);

  // Preferences
  const savedPrefs = user?.stylePreferences || {};
  const [sizes, setSizes] = useState(savedPrefs.sizes || []);
  const [sustainability, setSustainability] = useState(savedPrefs.sustainability || 'mix');
  const [budgetMin, setBudgetMin] = useState(savedPrefs.budgetMin ?? 20);
  const [budgetMax, setBudgetMax] = useState(savedPrefs.budgetMax ?? 200);
  const [fabricLikes, setFabricLikes] = useState(savedPrefs.fabricLikes || []);
  const [fabricAvoids, setFabricAvoids] = useState(savedPrefs.fabricAvoids || []);
  const [styleIcon, setStyleIcon] = useState(savedPrefs.styleIcon || '');
  const [shoppingGoal, setShoppingGoal] = useState(savedPrefs.shoppingGoal || '');
  const [prefsSaving, setPrefsSaving] = useState(false);
  const [prefsSaved, setPrefsSaved] = useState(false);

  useEffect(() => {
    if (!user?.stylePreferences) return;
    const p = user.stylePreferences;
    if (p.sizes) setSizes(p.sizes);
    if (p.sustainability) setSustainability(p.sustainability);
    if (p.budgetMin !== undefined) setBudgetMin(p.budgetMin);
    if (p.budgetMax !== undefined) setBudgetMax(p.budgetMax);
    if (p.fabricLikes) setFabricLikes(p.fabricLikes);
    if (p.fabricAvoids) setFabricAvoids(p.fabricAvoids);
    if (p.styleIcon) setStyleIcon(p.styleIcon);
    if (p.shoppingGoal) setShoppingGoal(p.shoppingGoal);
  }, [user]);

  const toggleSize = (s) => setSizes((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  const toggleFabricLike = (f) => setFabricLikes((prev) => prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]);
  const toggleFabricAvoid = (f) => setFabricAvoids((prev) => prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]);

  const savePreferences = async () => {
    setPrefsSaving(true);
    setPrefsSaved(false);
    try {
      await fetch(`${API_URL}/api/auth/preferences`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ aesthetics: user?.aesthetics ?? [], sizes, sustainability, budgetMin, budgetMax, fabricLikes, fabricAvoids, styleIcon, shoppingGoal }),
      });
      setPrefsSaved(true);
      setTimeout(() => setPrefsSaved(false), 2000);
    } catch { /* ignore */ }
    finally { setPrefsSaving(false); }
  };

  // Stats
  const outfitsSaved = user?.savedOutfits?.length || 0;
  const plannerItems = (() => { try { return JSON.parse(localStorage.getItem('boardwalk_planner_outfits') || '[]').length; } catch { return 0; } })();
  const bobaConversations = (() => { try { const h = JSON.parse(localStorage.getItem('boardwalk_chat_history') || '[]').length; return h + (localStorage.getItem('boardwalk_chat_current') ? 1 : 0); } catch { return 0; } })();
  const stickersPlaced = (() => { try { return JSON.parse(localStorage.getItem('boardwalk_planner_decorations') || '[]').filter((d) => d.type === 'sticker').length; } catch { return 0; } })();
  const memberSince = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : null;

  const styleTags = (() => {
    const tags = [];
    if (dna?.styleBreakdown) dna.styleBreakdown.forEach((s) => tags.push(s.label));
    if (dna?.personalityVibe) tags.push(dna.personalityVibe);
    if (dna?.styleEra) tags.push(dna.styleEra);
    if (user?.aesthetics) user.aesthetics.forEach((a) => { if (!tags.includes(a)) tags.push(a); });
    return tags;
  })();

  const profileColors = (dna?.colorPalette?.length > 0) ? dna.colorPalette.slice(0, 5) : ['#D4956A', '#5B7A5E', '#E85D75', '#7B68AE', '#4A90A4'];

  const friendshipLevel = (() => {
    if (bobaConversations >= 31) return { label: 'Fashion Soulmates <33', pct: 100 };
    if (bobaConversations >= 16) return { label: 'Style Besties <3', pct: 75 };
    if (bobaConversations >= 6) return { label: 'Getting to Know You!!', pct: 50 };
    return { label: 'Just Met :)', pct: Math.max(10, Math.round(bobaConversations / 5 * 25)) };
  })();

  const fetchDna = useCallback(async () => {
    setState('loading');
    try {
      const res = await fetch(`${API_URL}/api/style-dna`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch');
      if (data.ready) {
        setDna(data.dna);
        setUserName(data.userName);
        setProfilePicture(data.profilePicture);
        setState('ready');
      } else {
        setMemoriesCount(data.memoriesCount);
        setNeeded(data.needed);
        setState('not-ready');
      }
    } catch { setState('error'); }
  }, [token]);

  useEffect(() => { if (token) fetchDna(); }, [token, fetchDna]);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(cardRef.current, { scale: 2, useCORS: true, backgroundColor: null, logging: false });
      const link = document.createElement('a');
      link.download = 'my-style-dna.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) { console.error('Export failed:', err); }
    finally { setExporting(false); }
  };

  const handleShare = async () => {
    if (!cardRef.current) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(cardRef.current, { scale: 2, useCORS: true, backgroundColor: null, logging: false });
      canvas.toBlob(async (blob) => {
        if (!blob) { setExporting(false); return; }
        const file = new File([blob], 'my-style-dna.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ title: 'My Style DNA', text: 'Check out my Style DNA from Boardwalk!', files: [file] }); } catch { /* cancelled */ }
        } else {
          const link = document.createElement('a');
          link.download = 'my-style-dna.png';
          link.href = URL.createObjectURL(blob);
          link.click();
          URL.revokeObjectURL(link.href);
        }
        setExporting(false);
      }, 'image/png');
    } catch (err) { console.error('Share failed:', err); setExporting(false); }
  };

  return (
    <main style={{
      backgroundImage: `url(${cork})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed',
      minHeight: '100vh',
      paddingTop: 100,
      paddingBottom: 40,
      fontFamily: FONT,
      animation: 'page-fade-in 0.5s ease-out',
    }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      <div style={{
        display: 'flex',
        gap: 20,
        overflowX: 'auto',
        alignItems: 'start',
        justifyContent: 'center',
        margin: '0 auto',
        padding: '0 20px 20px',
        animation: 'page-slide-up 0.5s ease-out',
      }}>

        {/* ═══ ROW 1, LEFT: User Profile ═══ */}
        <XpWindow title="User Profile" helpText={HELP.profile} style={{ width: 340, flex: '0 0 340px' }}>
          <div style={{ background: '#ECE9D8' }}>
            <div style={{ padding: '16px 20px', display: 'flex', gap: 16, alignItems: 'center' }}>
              {user?.profilePicture ? (
                <img src={user.profilePicture} alt={user?.name} referrerPolicy="no-referrer"
                  style={{ width: 56, height: 56, borderRadius: 4, objectFit: 'cover', border: '2px solid #fff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
              ) : (
                <div style={{
                  width: 56, height: 56, borderRadius: 4,
                  background: '#C04A4A', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontSize: 24, fontWeight: 'bold', border: '2px solid #fff',
                }}>
                  {(user?.name || '?')[0].toUpperCase()}
                </div>
              )}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ background: '#fff', border: '1.5px solid #7F9DB9', padding: '5px 10px', fontSize: 13, color: '#333', fontWeight: 600 }}>
                  {user?.name || 'User'}
                </div>
                <div style={{ background: '#fff', border: '1.5px solid #7F9DB9', padding: '5px 10px', fontSize: 11, color: '#666' }}>
                  {user?.email || ''}
                </div>
                <div style={{ background: '#fff', border: '1.5px solid #7F9DB9', padding: '5px 10px', fontSize: 11, color: '#888' }}>
                  {memberSince ? `Member since ${memberSince}` : 'Welcome to Boardwalk!'}
                </div>
              </div>
            </div>

            <div style={{ padding: '0 20px 14px' }}>
              <div style={{ fontSize: 11, color: '#5a5a5a', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Style Tags</div>
              {styleTags.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {styleTags.map((tag) => (
                    <span key={tag} style={{ background: '#F5E6D3', color: '#5C4033', fontSize: 11, fontWeight: 500, padding: '4px 10px', borderRadius: 12 }}>{tag}</span>
                  ))}
                </div>
              ) : (user?.aesthetics?.length > 0) ? (
                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                    {user.aesthetics.map((a) => (
                      <span key={a} style={{ background: '#F5E6D3', color: '#5C4033', fontSize: 11, fontWeight: 500, padding: '4px 10px', borderRadius: 12 }}>{a}</span>
                    ))}
                  </div>
                  <div style={{ fontSize: 11, color: '#aaa', fontStyle: 'italic' }}>Chat more with Boba to unlock detailed style tags</div>
                </div>
              ) : (
                <div style={{ background: '#fff', border: '1.5px solid #7F9DB9', padding: '10px 12px', fontSize: 12, color: '#999', fontStyle: 'italic', textAlign: 'center' }}>
                  Chat with Boba to discover your style tags
                </div>
              )}
            </div>

            <div style={{ padding: '0 20px 14px' }}>
              <div style={{ fontSize: 11, color: '#5a5a5a', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Color Palette</div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {profileColors.map((c, i) => (
                  <div key={i} style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: '2px solid #fff', boxShadow: '0 1px 3px rgba(0,0,0,0.15)' }} />
                ))}
                {!dna?.colorPalette?.length && <span style={{ fontSize: 11, color: '#aaa', fontStyle: 'italic', marginLeft: 4 }}>default palette</span>}
              </div>
            </div>

            <div style={{ padding: '0 20px 16px' }}>
              <div style={{ fontSize: 11, color: '#5a5a5a', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Boba Friendship Level</div>
              <div style={{ background: '#fff', border: '1.5px solid #7F9DB9', padding: '10px 12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: 13, color: '#333', fontWeight: 600 }}>{friendshipLevel.label}</span>
                  <span style={{ fontSize: 11, color: '#888' }}>{bobaConversations} chat{bobaConversations !== 1 ? 's' : ''}</span>
                </div>
                <div style={{ width: '100%', height: 10, background: '#e0e0e0', overflow: 'hidden', border: '1px solid #7F9DB9' }}>
                  <div style={{ width: `${friendshipLevel.pct}%`, height: '100%', background: 'linear-gradient(to right, #3A6EA5, #4A86C8)', transition: 'width 0.4s ease' }} />
                </div>
                {bobaConversations < 31 && (
                  <div style={{ fontSize: 10, color: '#aaa', marginTop: 6, textAlign: 'right' }}>
                    {bobaConversations < 6 ? `${6 - bobaConversations} more to level up` : bobaConversations < 16 ? `${16 - bobaConversations} more to level up` : `${31 - bobaConversations} more to level up`}
                  </div>
                )}
              </div>
            </div>

            {styleIcon && (
              <div style={{ padding: '0 20px 16px' }}>
                <div style={{ fontSize: 11, color: '#5a5a5a', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Style Icon</div>
                <div style={{ background: '#fff', border: '1.5px solid #7F9DB9', padding: '8px 12px', fontSize: 13, color: '#333', fontStyle: 'italic' }}>"{styleIcon}"</div>
              </div>
            )}

            <div style={{ padding: '10px 20px', borderTop: '1px solid #ACA899' }}>
              <Link to="/stylist" style={{
                display: 'block', textAlign: 'center',
                background: '#ECE9D8', border: '1px solid #003C74', borderRadius: 3,
                padding: '7px 0', fontSize: 12, color: '#000', textDecoration: 'none',
                fontFamily: 'Tahoma, sans-serif', cursor: 'pointer',
                boxShadow: '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
              }}>
                Chat with Boba
              </Link>
            </div>
          </div>
        </XpWindow>

        {/* ═══ ROW 1, RIGHT: Style DNA ═══ */}
        <XpWindow title="Style DNA" helpText={HELP.dna} style={{ width: 340, flex: '0 0 340px' }}>
          {state === 'loading' && (
            <div style={{ textAlign: 'center', padding: '48px 28px' }}>
              <div style={{
                width: 28, height: 28, margin: '0 auto 16px',
                border: '2.5px solid #ccc', borderTopColor: '#3A6EA5',
                borderRadius: '50%', animation: 'spin 1s linear infinite',
              }} />
              <div style={{ fontSize: 14, color: '#444' }}>Generating your Style DNA...</div>
            </div>
          )}

          {state === 'error' && (
            <div style={{ textAlign: 'center', padding: '40px 28px' }}>
              <svg width="56" height="72" viewBox="0 0 60 80" fill="none" style={{ margin: '0 auto 12px', display: 'block' }}>
                <path d="M8 25 L12 72 C12 75 15 78 20 78 L40 78 C45 78 48 75 48 72 L52 25 Z" fill="#FFF8F0" stroke="#ddd" strokeWidth="1.5"/>
                <path d="M10 30 L13 68 C13 72 16 75 20 75 L40 75 C44 75 47 72 47 68 L50 30 Z" fill="#D4956A" opacity="0.4"/>
                <circle cx="23" cy="44" r="3" fill="#999"/><circle cx="37" cy="44" r="3" fill="#999"/>
                <path d="M26 54 Q30 50 34 54" stroke="#999" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
                <path d="M6 23 L54 23 L52 28 L8 28 Z" fill="#fff" stroke="#ddd" strokeWidth="1.5"/>
              </svg>
              <div style={{ fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 }}>Oops!</div>
              <div style={{ fontSize: 13, color: '#666', lineHeight: 1.6, marginBottom: 20 }}>Something went wrong generating your Style DNA. Give it another try.</div>
              <button onClick={fetchDna} style={actionBtnStyle}>Try Again</button>
            </div>
          )}

          {state === 'not-ready' && (
            <div style={{ textAlign: 'center', padding: '32px 28px' }}>
              <div style={{ marginBottom: 16 }}>
                {user?.profilePicture ? (
                  <img src={user.profilePicture} alt={user?.name} referrerPolicy="no-referrer"
                    style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: '3px solid #E8D5C0' }} />
                ) : (
                  <div style={{ width: 64, height: 64, borderRadius: '50%', margin: '0 auto', background: '#E8D5C0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 'bold', color: '#8B7355' }}>
                    {(user?.name || '?')[0].toUpperCase()}
                  </div>
                )}
              </div>
              <div style={{ fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 }}>Your Style DNA is brewing...</div>
              <div style={{ fontSize: 13, color: '#666', lineHeight: 1.6, marginBottom: 20 }}>Boba needs to chat a bit more about your style before generating your DNA card.</div>
              <div style={{ fontSize: 13, color: '#3A6EA5', fontWeight: 600, marginBottom: 8 }}>{memoriesCount} / {needed} style notes collected</div>
              <div style={{ width: '100%', height: 10, background: '#e0e0e0', overflow: 'hidden', border: '1px solid #7F9DB9', marginBottom: 20 }}>
                <div style={{ width: `${Math.min((memoriesCount / needed) * 100, 100)}%`, height: '100%', background: 'linear-gradient(to right, #3A6EA5, #4A86C8)' }} />
              </div>
              {user?.aesthetics?.length > 0 && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 11, color: '#888', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8, fontWeight: 600 }}>Your Aesthetics</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
                    {user.aesthetics.map((a) => (
                      <span key={a} style={{ background: '#F5E6D3', color: '#5C4033', fontSize: 11, fontWeight: 500, padding: '4px 10px', borderRadius: 12 }}>{a}</span>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ background: '#ECE9D8', border: '1px solid #ACA899', padding: '14px 16px', textAlign: 'left', marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#5a5a5a', marginBottom: 8, letterSpacing: 1, textTransform: 'uppercase' }}>What you'll unlock</div>
                {['Style breakdown chart', 'Personalized tagline', 'Color palette', 'Spirit brand & era'].map((item) => (
                  <div key={item} style={{ fontSize: 12, color: '#666', padding: '3px 0', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ color: '#3A6EA5' }}>&#9734;</span> {item}
                  </div>
                ))}
              </div>
              <Link to="/stylist" style={{ ...actionBtnStyle, textDecoration: 'none', display: 'inline-block' }}>Chat with Boba</Link>
            </div>
          )}

          {state === 'ready' && (
            <div style={{ padding: 16, textAlign: 'center' }}>
              <div style={{ display: 'inline-block', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', marginBottom: 16 }}>
                <StyleDnaCard ref={cardRef} dna={dna} userName={userName} profilePicture={profilePicture} />
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button onClick={handleDownload} disabled={exporting} style={actionBtnStyle}>{exporting ? 'Exporting...' : 'Download PNG'}</button>
                <button onClick={handleShare} disabled={exporting} style={{ ...actionBtnStyle, background: '#5B7A5E', borderColor: '#4a6a4e' }}>Share</button>
                <button onClick={fetchDna} style={{ ...actionBtnStyle, background: '#7B68AE', borderColor: '#6a5a9a' }}>Regenerate</button>
              </div>
            </div>
          )}
        </XpWindow>

        {/* ═══ ROW 2, LEFT: Preferences ═══ */}
        <XpWindow title="Preferences" helpText={HELP.preferences} style={{ width: 340, flex: '0 0 340px' }}>
          <div style={{ padding: '20px 24px' }}>
            <div style={{ marginBottom: 20 }}>
              <div style={fieldLabelStyle}>Preferred Sizes</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 0 }}>
                {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                  <button key={s} onClick={() => toggleSize(s)} style={{
                    fontFamily: 'Tahoma, sans-serif', fontSize: 12, fontWeight: 500,
                    width: 48, height: 38, color: sizes.includes(s) ? '#fff' : '#000',
                    background: sizes.includes(s) ? '#316AC5' : '#ECE9D8',
                    border: '1px solid #7F9DB9', borderRadius: 0, cursor: 'pointer',
                    marginRight: -1, transition: 'all 0.1s ease',
                    boxShadow: sizes.includes(s) ? 'inset 1px 1px 2px rgba(0,0,0,0.3)' : '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
                  }}>{s}</button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={fieldLabelStyle}>Sustainability</div>
              <div style={{ border: '1.5px solid #7F9DB9', padding: '8px 12px', fontSize: 13, color: '#333', marginBottom: 8, background: '#fff', minHeight: 18 }}>{SUSTAIN_LABELS[sustainability] || 'Select...'}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {[{ value: 'new-only', label: 'New Only' }, { value: 'secondhand-preferred', label: 'Secondhand Preferred' }, { value: 'mix', label: 'Mix of Both' }].map((opt) => (
                  <button key={opt.value} onClick={() => setSustainability(opt.value)} style={{
                    fontFamily: 'Tahoma, sans-serif', fontSize: 12, textAlign: 'center',
                    color: sustainability === opt.value ? '#fff' : '#000',
                    background: sustainability === opt.value ? '#316AC5' : '#ECE9D8',
                    border: '1px solid #7F9DB9', borderRadius: 0, padding: '9px 14px',
                    cursor: 'pointer', fontWeight: sustainability === opt.value ? 600 : 400,
                    marginBottom: -1, transition: 'all 0.1s ease',
                    boxShadow: sustainability === opt.value ? 'inset 1px 1px 2px rgba(0,0,0,0.3)' : '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
                  }}>{opt.label}</button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={fieldLabelStyle}>Default Budget Range</div>
              <div style={{ border: '1.5px solid #7F9DB9', padding: '8px 12px', fontSize: 13, color: '#333', background: '#fff', marginBottom: 8 }}>${budgetMin} – ${budgetMax}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '0 2px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#555' }}><span style={{ minWidth: 28 }}>Min</span><input type="range" min={0} max={500} step={10} value={budgetMin} onChange={(e) => setBudgetMin(Math.min(Number(e.target.value), budgetMax - 10))} style={{ flex: 1, accentColor: '#316AC5' }} /></label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#555' }}><span style={{ minWidth: 28 }}>Max</span><input type="range" min={0} max={500} step={10} value={budgetMax} onChange={(e) => setBudgetMax(Math.max(Number(e.target.value), budgetMin + 10))} style={{ flex: 1, accentColor: '#316AC5' }} /></label>
              </div>
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={fieldLabelStyle}>Fabric Preferences</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 0 }}>
                {['Cotton', 'Linen', 'Denim', 'Leather', 'Silk', 'Synthetic'].map((f) => (
                  <button key={f} onClick={() => toggleFabricLike(f)} style={{
                    fontFamily: 'Tahoma, sans-serif', fontSize: 11, fontWeight: 500,
                    padding: '6px 12px', color: fabricLikes.includes(f) ? '#fff' : '#000',
                    background: fabricLikes.includes(f) ? '#316AC5' : '#ECE9D8',
                    border: '1px solid #7F9DB9', borderRadius: 0, cursor: 'pointer',
                    marginRight: -1, marginBottom: -1, transition: 'all 0.1s ease',
                    boxShadow: fabricLikes.includes(f) ? 'inset 1px 1px 2px rgba(0,0,0,0.3)' : '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
                  }}>{f}</button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={fieldLabelStyle}>Fabrics to Avoid</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 0 }}>
                {['Wool', 'Polyester', 'Nylon', 'Acrylic', 'Rayon', 'Spandex'].map((f) => (
                  <button key={f} onClick={() => toggleFabricAvoid(f)} style={{
                    fontFamily: 'Tahoma, sans-serif', fontSize: 11, fontWeight: 500,
                    padding: '6px 12px', color: fabricAvoids.includes(f) ? '#fff' : '#000',
                    background: fabricAvoids.includes(f) ? '#C0513C' : '#ECE9D8',
                    border: '1px solid #7F9DB9', borderRadius: 0, cursor: 'pointer',
                    marginRight: -1, marginBottom: -1, transition: 'all 0.1s ease',
                    boxShadow: fabricAvoids.includes(f) ? 'inset 1px 1px 2px rgba(0,0,0,0.3)' : '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
                  }}>{f}</button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={fieldLabelStyle}>Style Icon</div>
              <input type="text" value={styleIcon} onChange={(e) => setStyleIcon(e.target.value)} placeholder="Who do you want to dress like?" style={{
                fontFamily: FONT, fontSize: 13, width: '100%', padding: '8px 12px',
                border: '1.5px solid #7F9DB9', borderRadius: 0, background: '#fff',
                color: '#333', boxSizing: 'border-box', outline: 'none',
              }} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={fieldLabelStyle}>Shopping Goal</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {[{ value: 'capsule', label: 'Building a capsule wardrobe' }, { value: 'filling-gaps', label: 'Filling gaps' }, { value: 'special-occasion', label: 'Special occasion shopping' }, { value: 'just-browsing', label: 'Just browsing for fun' }].map((opt) => (
                  <button key={opt.value} onClick={() => setShoppingGoal(opt.value)} style={{
                    fontFamily: 'Tahoma, sans-serif', fontSize: 12, textAlign: 'center',
                    color: shoppingGoal === opt.value ? '#fff' : '#000',
                    background: shoppingGoal === opt.value ? '#316AC5' : '#ECE9D8',
                    border: '1px solid #7F9DB9', borderRadius: 0, padding: '9px 14px',
                    cursor: 'pointer', fontWeight: shoppingGoal === opt.value ? 600 : 400,
                    marginBottom: -1, transition: 'all 0.1s ease',
                    boxShadow: shoppingGoal === opt.value ? 'inset 1px 1px 2px rgba(0,0,0,0.3)' : '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
                  }}>{opt.label}</button>
                ))}
              </div>
            </div>
            <button onClick={savePreferences} disabled={prefsSaving} style={{
              fontFamily: 'Tahoma, sans-serif', fontSize: 12, fontWeight: 600,
              width: '100%', color: '#000',
              background: prefsSaved ? '#C1D9A3' : '#ECE9D8',
              border: '1px solid #003C74', borderRadius: 3, padding: '8px 0',
              cursor: 'pointer',
              boxShadow: '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
            }}>
              {prefsSaving ? 'Saving...' : prefsSaved ? 'Saved!' : 'Save Preferences'}
            </button>
            <div style={{ fontSize: 11, color: '#888', textAlign: 'center', marginTop: 8 }}>Boba will use these in every conversation</div>
          </div>
        </XpWindow>

        {/* ═══ ROW 2, RIGHT: Your Stats ═══ */}
        <XpWindow title="Your Stats" helpText={HELP.stats} style={{ width: 340, flex: '0 0 340px' }}>
          <div style={{ padding: '16px 24px' }}>
            {[
              { icon: '\u2661', label: 'Outfits Saved', value: outfitsSaved, hint: 'Pin items from Boba' },
              { icon: '\u2610', label: 'Items in Planner', value: plannerItems, hint: 'Save looks to your planner' },
              { icon: '\u25CB', label: 'Chats with Boba', value: bobaConversations, hint: 'Start a conversation' },
              { icon: '\u2606', label: 'Stickers Placed', value: stickersPlaced, hint: 'Decorate your planner' },
            ].map((stat, i, arr) => (
              <div key={stat.label}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 16, color: '#888' }}>{stat.icon}</span>
                    <div>
                      <div style={{ fontSize: 14, color: '#333' }}>{stat.label}</div>
                      {stat.value === 0 && <div style={{ fontSize: 11, color: '#aaa', fontStyle: 'italic' }}>{stat.hint}</div>}
                    </div>
                  </div>
                  <span style={{ fontSize: 20, fontWeight: 'bold', color: stat.value > 0 ? '#316AC5' : '#ccc' }}>{stat.value}</span>
                </div>
                {i < arr.length - 1 && <div style={{ height: 1, background: '#ACA899' }} />}
              </div>
            ))}
            <div style={{ marginTop: 12, padding: '12px 14px', background: '#ECE9D8', border: '1px solid #ACA899', textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: '#5a5a5a', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4, fontWeight: 600 }}>Boardwalk Score</div>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: '#316AC5' }}>{outfitsSaved + plannerItems + bobaConversations + stickersPlaced}</div>
              <div style={{ fontSize: 11, color: '#888' }}>total actions taken</div>
            </div>
          </div>
        </XpWindow>

      </div>
    </main>
  );
}

export default ProfilePage;
