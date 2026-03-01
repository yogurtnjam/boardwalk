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

| | URL |
|---|---|
| **Frontend (dev)** | https://boardwalk-frontend.onrender.com *(deploy pending — see below)* |
| **API server** | https://project-api-boardwalk.onrender.com |

The frontend is deployed as a static site on **Render** via `render.yaml`. Any push to `main` triggers an automatic redeploy.

```bash
# Build for production (outputs to dist/)
npm run build

# Preview the production build locally
npm run preview
```

### Environment variables

Copy `.env.example` to `.env` and set `VITE_API_URL` to point at the API server:

```bash
cp .env.example .env
# Edit .env and set VITE_API_URL=https://boardwalk-api.onrender.com
```

On Render, set `VITE_API_URL` in the service's environment variable dashboard.

### Demonstrated API wiring

The **Search page** (`/search?query=...`) fetches products from the API in real time:

```
Browser → GET /api/search?query=minimalist → Express API → MongoDB → JSON response → ProductCard grid
```

Clicking a **ThemeCard** on the homepage navigates to `/search?query={theme keywords}` and immediately triggers a live fetch from the backend.

---

## Authors

<!-- TODO: fill in team members -->
- TODO
- TODO
- TODO
- TODO

## Acknowledgments

Built for CS52 — Dartmouth College.
