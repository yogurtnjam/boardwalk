import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { play } from '../utils/sounds';

const LOGO_LETTERS = [
  { char: 'B', bg: '#5B7A5E' },
  { char: 'o', bg: '#8C8C8C' },
  { char: 'a', bg: '#A0522D' },
  { char: 'r', bg: '#4A4A4A' },
  { char: 'd', bg: '#7A7A7A' },
  { char: 'w', bg: '#6B6B42' },
  { char: 'A', bg: '#B94A4A' },
  { char: 'L', bg: '#5B8C5B' },
  { char: 'k', bg: '#D4839A' },
];

function NavBar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bw-navbar">
      <Link to="/" className="bw-navbar-logo" onClick={() => play('click')}>
        {LOGO_LETTERS.map((l, i) => (
          <span key={i} className="bw-logo-tile" style={{ backgroundColor: l.bg }}>
            {l.char}
          </span>
        ))}
      </Link>

      <div className="bw-navbar-links">
        <Link to="/planner" className="bw-nav-btn bw-nav-btn--light" onClick={() => play('click')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          My Planner
        </Link>
        <Link to="/stylist" className="bw-nav-btn bw-nav-btn--pink" onClick={() => play('click')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2l2.09 6.26L20 9.27l-5 3.64L16.18 20 12 16.77 7.82 20 9 12.91l-5-3.64 5.91-1.01z" />
          </svg>
          Personal Stylist
        </Link>

        <Link to="/profile" className="bw-nav-btn bw-nav-btn--rose" onClick={() => play('click')}>
          {user?.profilePicture ? (
            <img
              src={user.profilePicture}
              alt={user.name}
              referrerPolicy="no-referrer"
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                objectFit: 'cover',
              }}
            />
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          )}
          {user?.name?.split(' ')[0] || 'Profile'}
        </Link>

        <button onClick={() => { play('click'); logout(); }} className="bw-nav-btn bw-nav-btn--muted">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Sign Out
        </button>
      </div>
    </nav>
  );
}

export default NavBar;
