import { useState, useRef, useCallback, useEffect } from 'react';
import BobaChat from './BobaChat';

function BobaMascot() {
  const [position, setPosition] = useState({ x: window.innerWidth - 100, y: window.innerHeight - 120 });
  const [chatOpen, setChatOpen] = useState(false);
  const [fleeing, setFleeing] = useState(false);
  const [entered, setEntered] = useState(false);
  const hoverTimer = useRef(null);

  useEffect(() => {
    // Trigger entrance animation after mount
    requestAnimationFrame(() => setEntered(true));
  }, []);

  const flee = useCallback(() => {
    setFleeing(true);
    const margin = 80;
    const navHeight = 64;
    const minDistance = 200;

    let newX, newY, attempts = 0;
    do {
      newX = margin + Math.random() * (window.innerWidth - margin * 2 - 60);
      newY = navHeight + margin + Math.random() * (window.innerHeight - navHeight - margin * 2 - 80);
      attempts++;
    } while (
      Math.hypot(newX - position.x, newY - position.y) < minDistance && attempts < 20
    );

    setPosition({ x: newX, y: newY });
    setTimeout(() => setFleeing(false), 600);
  }, [position]);

  const handleMouseEnter = () => {
    if (chatOpen) return;
    hoverTimer.current = setTimeout(flee, 1500);
  };

  const handleMouseLeave = () => {
    if (hoverTimer.current) {
      clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  };

  const handleClick = () => {
    handleMouseLeave();
    setChatOpen(prev => !prev);
  };

  return (
    <>
      <div
        className={`boba-mascot ${!chatOpen && !fleeing ? 'boba-floating' : ''} ${entered ? 'boba-entered' : 'boba-pre-enter'}`}
        style={{
          left: position.x,
          top: position.y,
          transition: fleeing ? 'left 600ms ease-out, top 600ms ease-out' : 'left 300ms ease, top 300ms ease',
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        title="Chat with Boba!"
      >
        <svg width="60" height="80" viewBox="0 0 60 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Straw */}
          <rect x="30" y="2" width="4" height="35" rx="2" fill="#E85D75" />
          <rect x="28" y="0" width="8" height="6" rx="3" fill="#E85D75" />

          {/* Cup body */}
          <path d="M8 25 L12 72 C12 75 15 78 20 78 L40 78 C45 78 48 75 48 72 L52 25 Z" fill="#FFF8F0" stroke="#E8D5C0" strokeWidth="1.5" />

          {/* Tea liquid */}
          <path d="M10 30 L13 68 C13 72 16 75 20 75 L40 75 C44 75 47 72 47 68 L50 30 Z" fill="#D4956A" opacity="0.6" />

          {/* Tapioca pearls */}
          <circle cx="20" cy="68" r="4" fill="#3D2B1F" />
          <circle cx="30" cy="70" r="4" fill="#3D2B1F" />
          <circle cx="40" cy="68" r="4" fill="#3D2B1F" />
          <circle cx="25" cy="63" r="3.5" fill="#4A3728" />
          <circle cx="35" cy="64" r="3.5" fill="#4A3728" />
          <circle cx="18" cy="60" r="3" fill="#4A3728" />
          <circle cx="42" cy="61" r="3" fill="#4A3728" />

          {/* Pearl highlights */}
          <circle cx="19" cy="67" r="1.2" fill="#6B5244" opacity="0.6" />
          <circle cx="29" cy="69" r="1.2" fill="#6B5244" opacity="0.6" />
          <circle cx="39" cy="67" r="1.2" fill="#6B5244" opacity="0.6" />

          {/* Lid */}
          <path d="M6 23 L54 23 L52 28 L8 28 Z" fill="#FFFFFF" stroke="#E8D5C0" strokeWidth="1.5" />

          {/* Face - eyes */}
          <circle cx="23" cy="44" r="3" fill="#3D2B1F" />
          <circle cx="37" cy="44" r="3" fill="#3D2B1F" />

          {/* Eye highlights */}
          <circle cx="24.5" cy="43" r="1.2" fill="#FFFFFF" />
          <circle cx="38.5" cy="43" r="1.2" fill="#FFFFFF" />

          {/* Blush */}
          <ellipse cx="17" cy="49" rx="4" ry="2.5" fill="#FFB5B5" opacity="0.5" />
          <ellipse cx="43" cy="49" rx="4" ry="2.5" fill="#FFB5B5" opacity="0.5" />

          {/* Smile */}
          <path d="M26 50 Q30 55 34 50" stroke="#3D2B1F" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </svg>
      </div>

      {chatOpen && (
        <BobaChat onClose={() => setChatOpen(false)} />
      )}
    </>
  );
}

export default BobaMascot;
