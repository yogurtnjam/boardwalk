import React, { useState, useEffect, useRef } from 'react';
import { boba } from '../images';

const FORTUNES = [
  "Today is a bold color kind of day",
  "Someone will compliment your shoes today",
  "Your next thrift find will be legendary",
  "That outfit you're unsure about? Wear it",
  "Accessories are your superpower today",
  "A stranger will ask where you got your jacket",
  "Your color palette is about to level up",
  "Confidence is the best thing you can wear",
  "Try a pattern you've never worn before",
  "Your future self thanks you for that impulse buy",
  "Layering is your secret weapon this week",
  "The vintage section is calling your name",
  "You were born to rock statement earrings",
  "Mix prints today — trust the chaos",
  "Your closet has a hidden gem you forgot about",
  "Today's vibe: main character energy",
  "A pop of color will change your whole mood",
  "Your style evolution is just getting started",
  "That risky fashion choice? It's going to pay off",
  "Denim on denim is always the answer",
  "You'll find the perfect bag when you least expect it",
  "Monochrome is your power move today",
  "Your outfit will start a conversation today",
  "Dress like you're about to run into your ex",
  "Oversized fits are your best friend right now",
  "Someone is secretly taking style notes from you",
  "A new texture will elevate your whole wardrobe",
  "Your shoe game is about to reach new heights",
  "Dress for the life you want, not the meeting you have",
  "Plaid is making a comeback in your closet",
  "Your next great outfit is already in your wardrobe",
  "Sunglasses make everything look more intentional",
  "You have main character fashion sense",
  "A belt can change your whole silhouette",
  "Try something cropped — you won't regret it",
  "Your style inspires more people than you know",
  "Earth tones are your vibe this season",
  "Tuck in your shirt today — it's giving polished",
  "You're one accessory away from a perfect look",
  "That color you avoid? It actually looks great on you",
  "Cuffed sleeves say 'I mean business, but fun business'",
  "Sneakers with everything is a valid lifestyle",
  "Your next fashion era is going to be iconic",
  "A scarf can do more than you think",
  "Matching your nails to your outfit is elite behavior",
  "You radiate effortless cool",
  "Platform shoes are in your destiny",
  "Your wardrobe is a mood board come to life",
  "Leather and lace? Say less",
  "You dress like someone who has their life together",
];

function FortuneCookie() {
  const [phase, setPhase] = useState('hidden'); // hidden | rocking | fortune | closing | done
  const [fortune] = useState(() => FORTUNES[Math.floor(Math.random() * FORTUNES.length)]);
  const timerRef = useRef(null);

  useEffect(() => {
    if (sessionStorage.getItem('fortune_shown')) {
      setPhase('done');
      return;
    }
    // Small delay so the page loads first
    timerRef.current = setTimeout(() => setPhase('rocking'), 400);
    return () => clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (phase === 'rocking') {
      timerRef.current = setTimeout(() => setPhase('fortune'), 1400);
      return () => clearTimeout(timerRef.current);
    }
  }, [phase]);

  const handleClose = () => {
    sessionStorage.setItem('fortune_shown', '1');
    setPhase('closing');
    setTimeout(() => setPhase('done'), 500);
  };

  if (phase === 'hidden' || phase === 'done') return null;

  return (
    <>
      <style>{`
        @keyframes fc-fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes fc-fadeOut {
          from { opacity: 1; }
          to   { opacity: 0; }
        }
        @keyframes fc-rock {
          0%   { transform: translate(-50%, -50%) rotate(0deg); }
          20%  { transform: translate(-50%, -50%) rotate(12deg); }
          40%  { transform: translate(-50%, -50%) rotate(-10deg); }
          60%  { transform: translate(-50%, -50%) rotate(8deg); }
          80%  { transform: translate(-50%, -50%) rotate(-6deg); }
          100% { transform: translate(-50%, -50%) rotate(0deg); }
        }
        @keyframes fc-slideUp {
          from {
            opacity: 0;
            transform: translate(-50%, 40px) scale(0.85) rotate(-2deg);
          }
          to {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1) rotate(-2deg);
          }
        }

        .fc-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.55);
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: fc-fadeIn 0.4s ease-out forwards;
        }
        .fc-overlay--closing {
          animation: fc-fadeOut 0.5s ease-out forwards;
        }

        .fc-boba {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 180px;
          transform: translate(-50%, -50%);
          animation: fc-rock 1s ease-in-out forwards;
          pointer-events: none;
          filter: drop-shadow(0 8px 24px rgba(0,0,0,0.35));
          transition: opacity 0.4s ease-out;
        }
        .fc-boba--hidden {
          opacity: 0;
        }

        .fc-slip {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 320px;
          max-width: 85vw;
          background: #FFFACD;
          padding: 2rem 1.8rem 1.6rem;
          text-align: center;
          box-shadow: 2px 3px 8px rgba(0,0,0,0.2), inset 0 0 20px rgba(0,0,0,0.03);
          border-bottom: 3px solid #e8d88c;
          animation: fc-slideUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          font-family: 'Proxima Nova', system-ui, -apple-system, 'Segoe UI', sans-serif;
        }

        .fc-slip__title {
          font-size: 0.75rem;
          font-weight: 600;
          color: #a08c5a;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-bottom: 0.8rem;
        }

        .fc-slip__text {
          font-family: 'Proxima Nova', system-ui, -apple-system, 'Segoe UI', sans-serif;
          font-size: 1.1rem;
          font-weight: 600;
          color: #5a4a2a;
          line-height: 1.5;
          margin-bottom: 1.4rem;
        }

        .fc-slip__btn {
          font-family: 'Proxima Nova', system-ui, -apple-system, 'Segoe UI', sans-serif;
          font-size: 0.85rem;
          font-weight: 600;
          background: #e8d88c;
          color: #5a4a2a;
          border: none;
          border-radius: 4px;
          padding: 0.5rem 1.4rem;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s;
          box-shadow: 1px 2px 4px rgba(0,0,0,0.12);
        }
        .fc-slip__btn:hover {
          background: #dcc96e;
          transform: scale(1.05);
        }
        .fc-slip__btn:active {
          transform: scale(0.97);
        }
      `}</style>

      <div
        className={`fc-overlay${phase === 'closing' ? ' fc-overlay--closing' : ''}`}
        onClick={phase === 'fortune' ? handleClose : undefined}
      >
        <div onClick={(e) => e.stopPropagation()}>
          {/* Boba cup — visible during rocking, fades out when fortune shows */}
          <img
            src={boba}
            alt="Boba"
            className={`fc-boba${phase !== 'rocking' ? ' fc-boba--hidden' : ''}`}
          />

          {/* Fortune slip — appears after rocking */}
          {(phase === 'fortune' || phase === 'closing') && (
            <div className="fc-slip">
              <div className="fc-slip__title">boba fortune cookie</div>
              <div className="fc-slip__text">{fortune}</div>
              <button className="fc-slip__btn" onClick={handleClose}>
                Thanks, Boba!
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default FortuneCookie;
