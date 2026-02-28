# Boardwalk — Fashion Discovery Platform

<!-- TODO: add team photo URL below -->
![Team Photo](Insert a Team Photo URL here)

Boardwalk helps you find shoppable pieces from emerging brands that match your aesthetic. Describe your style or pick a curated vibe pack, then browse 6+ product cards with real links to purchase. Save favorites and pin them to a weekly outfit planner.

---

## Architecture

```
project-boardwalk/   ← this repo (frontend client)
├── src/
│   ├── components/  ← reusable UI components (Nav, ProductCard, etc.)
│   ├── pages/       ← route-level views (Home, Search, Saved, Planner)
│   ├── index.jsx    ← app entry point + React Router setup
│   └── style.css    ← global styles (Tailwind directives + design tokens)
├── index.html
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```

**Tech stack:**

| Layer | Technology |
|---|---|
| UI framework | React 18 |
| Routing | React Router v7 |
| Styling | Tailwind CSS v3 |
| Build tool | Vite |
| HTTP client | Axios |
| Persistence | Browser `localStorage` |

---

**Components:**
- App: Main layout + navigation
- ProductCard: Product display card with stacked photo effect
- Navbar: Top navigation
- (More components TBD)

**Pages:**
- Search: Product search and discovery
- Explore: Browse collections by aesthetic
- My Page: User's saved collections
- Settings: User preferences

**Backend Stack:**
- @TODO

**Prerequisites:** Node.js 18+ and npm.

```bash
# 1. Clone the repo
git clone https://github.com/dartmouth-cs52/project-boardwalk.git
cd project-boardwalk

# 2. Install dependencies
npm install

# 3. Start the dev server
npm start
```

The app will be available at **http://localhost:5173**.

> The backend API lives in a separate `project-api` repo. Point `src/api/index.js` at the correct API URL once that server is running.

---

## Deployment

```bash
# Build for production (outputs to dist/)
npm run build

# Preview the production build locally
npm run preview
```

Deploy the contents of `dist/` to any static host (Netlify, Vercel, GitHub Pages, etc.).

---

## Authors

<!-- TODO: fill in team members -->
- TODO
- TODO
- TODO
- TODO

## Acknowledgments

Built for CS52 — Dartmouth College.
