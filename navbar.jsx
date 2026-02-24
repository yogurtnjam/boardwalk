import React from 'react';

function Navbar({ currentPage, onNavigate }) {
  return (
    <nav className="navbar">
      <h1>Board Walk</h1>
      <div className="nav-links">
        <button onClick={() => onNavigate('search')}>Search</button>
        <button onClick={() => onNavigate('explore')}>Explore</button>
        <button onClick={() => onNavigate('mypage')}>My Page</button>
      </div>
    </nav>
  );
}

export default Navbar;
