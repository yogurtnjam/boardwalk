import React from 'react';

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

      {/* Visual hello world */}
      <main className="container-boardwalk py-20 text-center">
        <p className="text-xs font-medium uppercase tracking-widest text-boardwalk-muted mb-4">
          Fashion Discovery
        </p>
        <h1 className="text-5xl font-semibold text-boardwalk-primary-text mb-6" style={{ letterSpacing: '-0.03em' }}>
          Welcome to Boardwalk
        </h1>
        <p className="text-lg text-boardwalk-secondary-text max-w-md mx-auto mb-10">
          Discover pieces from emerging brands that match your aesthetic.
        </p>
        <div className="flex items-center gap-3 justify-center">
          <button className="btn-primary">Start Exploring</button>
          <button className="btn-outline">Browse Vibes</button>
        </div>

        {/* Tailwind smoke test — renders colored boxes to confirm utility classes work */}
        <div className="mt-20 flex items-center justify-center gap-3">
          <div className="w-8 h-8 rounded bg-boardwalk-black" title="boardwalk-black" />
          <div className="w-8 h-8 rounded bg-boardwalk-primary-text" title="primary-text" />
          <div className="w-8 h-8 rounded bg-boardwalk-secondary-text" title="secondary-text" />
          <div className="w-8 h-8 rounded bg-boardwalk-muted" title="muted" />
          <div className="w-8 h-8 rounded bg-boardwalk-border border border-boardwalk-border" title="border" />
          <div className="w-8 h-8 rounded bg-boardwalk-light-gray" title="light-gray" />
          <div className="w-8 h-8 rounded bg-boardwalk-off-white border border-boardwalk-border" title="off-white" />
        </div>
        <p className="text-xs text-boardwalk-muted mt-3">↑ Boardwalk color palette (Tailwind smoke test)</p>
      </main>
    </div>
  );
}

export default App;
