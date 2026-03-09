import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { play } from '../utils/sounds';
import { boardwalkLogo } from '../images';
import plannerBtn from './planner.png';
import galleryBtn from '../../Images/gallery.png';
import stylistBtn from './stylist.png';
import meBtn from './me.png';
import signoutBtn from './signout.png';

function NavBar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const isHome = location.pathname === '/';

  const btnImg = { height: '35px', objectFit: 'contain' };

  return (
    <nav className="bw-navbar">
      <Link to="/" className="bw-navbar-logo" onClick={() => play('click')}>
        {!isHome && <img src={boardwalkLogo} alt="Boardwalk" style={{ height: '95px', objectFit: 'contain' }} />}
      </Link>

      <div className="bw-navbar-links">
        <Link to="/planner" onClick={() => play('click')} style={{ display: 'inline-flex' }}>
          <img src={plannerBtn} alt="My Planner" style={btnImg} />
        </Link>
        <Link to="/gallery" onClick={() => play('click')} style={{ display: 'inline-flex' }}>
          <img src={galleryBtn} alt="Gallery" style={btnImg} />
        </Link>
        <Link to="/stylist" onClick={() => play('click')} style={{ display: 'inline-flex' }}>
          <img src={stylistBtn} alt="Personal Stylist" style={btnImg} />
        </Link>
        <Link to="/profile" onClick={() => play('click')} style={{ display: 'inline-flex' }}>
          <img src={meBtn} alt="Profile" style={btnImg} />
        </Link>
        <button onClick={() => { play('click'); logout(); }} style={{ display: 'inline-flex', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>
          <img src={signoutBtn} alt="Sign Out" style={btnImg} />
        </button>
      </div>
    </nav>
  );
}

export default NavBar;
