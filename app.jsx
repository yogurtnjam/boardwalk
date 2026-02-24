import React, { useState } from 'react';
import { Search, Grid3x3, Heart, User } from 'lucide-react';

function App() {
  const [currentPage, setCurrentPage] = useState('search');

  return (
    <div className="app">
      <header className="header">
        <div className="brand">Board Walk</div>
        <nav className="nav">
          <button onClick={() => setCurrentPage('search')} className={currentPage === 'search' ? 'active' : ''}>
            <Search />
          </button>
          <button onClick={() => setCurrentPage('explore')} className={currentPage === 'explore' ? 'active' : ''}>
            <Grid3x3 />
          </button>
          <button onClick={() => setCurrentPage('mypage')} className={currentPage === 'mypage' ? 'active' : ''}>
            <Heart />
          </button>
          <button onClick={() => setCurrentPage('settings')} className={currentPage === 'settings' ? 'active' : ''}>
            <User />
          </button>
        </nav>
      </header>
      
      <main>
        {currentPage === 'search' && <div><h1>Search Page</h1><p>Product search coming soon...</p></div>}
        {currentPage === 'explore' && <div><h1>Explore Collections</h1><p>Browse by vibe...</p></div>}
        {currentPage === 'mypage' && <div><h1>My Collections</h1><p>Your saved items...</p></div>}
        {currentPage === 'settings' && <div><h1>Settings</h1><p>Account settings...</p></div>}
      </main>
    </div>
  );
}

export default App;
