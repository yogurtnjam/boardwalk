import React from 'react';
import ThemeCard from './ThemeCard';

const THEMES = [
  { id: 1, name: 'Theme 1', description: 'Placeholder description.', imageUrl: '', keywords: 'theme1' },
  { id: 2, name: 'Theme 2', description: 'Placeholder description.', imageUrl: '', keywords: 'theme2' },
  { id: 3, name: 'Theme 3', description: 'Placeholder description.', imageUrl: '', keywords: 'theme3' },
  { id: 4, name: 'Theme 4', description: 'Placeholder description.', imageUrl: '', keywords: 'theme4' },
];

function HomePage() {
  return (
    <main className="container-boardwalk py-16">
      <h1 className="text-4xl font-semibold text-boardwalk-primary-text mb-12" style={{ letterSpacing: '-0.03em' }}>
        Find your aesthetic.
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {THEMES.map((theme) => (
          <ThemeCard
            key={theme.id}
            name={theme.name}
            description={theme.description}
            imageUrl={theme.imageUrl}
            keywords={theme.keywords}
          />
        ))}
      </div>
    </main>
  );
}

export default HomePage;