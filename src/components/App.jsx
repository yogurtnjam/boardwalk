import React from 'react';
import { Routes, Route } from 'react-router-dom';  // remove BrowserRouter
import HomePage from './HomePage';

function App() {
  return (
    <div className="min-h-screen bg-white">
      {/* Placeholder nav */}
      <nav className="nav-root">
        <div className="nav-inner">
          <span className="nav-logo">Boardwalk</span>
          <div className="flex items-center gap-6">
            <a href="/" className="nav-link">Discover</a>
            <a href="/saved" className="nav-link">Saved</a>
            <a href="/planner" className="nav-link">Planner</a>
          </div>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>
    </div>
  );
}

export default App;
