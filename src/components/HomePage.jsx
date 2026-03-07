import React from 'react';
import ThemeCard from './ThemeCard';

const THEMES = [
  {
    id: 1,
    name: 'Minimalist',
    description: 'Clean lines, neutral tones, and timeless Scandinavian design.',
    imageUrl: 'https://norse.centracdn.net/client/dynamic/images/35528_586a19ee83-n40-0502-7077-1-1350x0.jpg',
    keywords: 'minimalist',
  },
  {
    id: 2,
    name: 'Streetwear',
    description: 'Bold graphics, relaxed fits, and skate-inspired culture.',
    imageUrl: 'https://cdn.shopify.com/s/files/1/0923/4190/files/1759152437-phantasy-shell-jacket-blues-1-ct_6665a298-9aac-45d1-b448-2904326f4aef.jpg?v=1769086933&width=1400&height=1400&crop=center',
    keywords: 'streetwear',
  },
  {
    id: 3,
    name: 'Preppy',
    description: 'Polished polos, rugby shirts, and East Coast sophistication.',
    imageUrl: 'https://www.aimeleondore.com/cdn/shop/files/CT048_PINEGROVE_1_3200x.jpg?v=1755726966',
    keywords: 'preppy',
  },
  {
    id: 4,
    name: 'Coastal Summer',
    description: 'Relaxed fits, breezy fabrics, and sun-soaked vibes.',
    imageUrl: 'https://us.princesspolly.com/cdn/shop/files/1-modelinfo-olivia-us2_cd70b93d-d837-4445-a827-fffe0a8a2046.jpg?v=1738129918&width=1800',
    keywords: 'summer',
  },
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