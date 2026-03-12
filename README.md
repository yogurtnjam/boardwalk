# Boardwalk — Fashion Discovery Platform

Boardwalk helps you find shoppable pieces from emerging brands that match your aesthetic. Describe your style or pick a curated vibe pack, then browse product cards with real links to purchase.

---

## Dev URLs

| | URL |
|---|---|
| **Frontend** | https://project-boardwalk-hrjp.onrender.com/ |
| **API server** | https://project-api-boardwalk.onrender.com |

---

## Demonstrated API Wiring

The Search page fetches products from the backend in real time:

```
Browser → GET /api/search?query=minimalist → Express API → MongoDB → JSON → ProductCard grid
```

1. User lands on homepage and clicks a ThemeCard (e.g. "Dark Academia")
2. App navigates to `/search?query=dark academia`
3. `SearchPage` calls `GET /api/search?query=dark academia`
4. Backend queries MongoDB and returns matching products as JSON
5. Frontend renders results as a responsive ProductCard grid with price filters

---

## Architecture

```
project-boardwalk/        ← this repo (frontend)
├── src/
│   ├── components/       ← SearchBar, ProductCard, ThemeCard, LoadingSpinner
│   ├── pages/            ← HomePage, SearchPage, ProductDetailPage, NotFoundPage
│   ├── index.jsx         ← app entry point + React Router setup
│   └── style.css         ← Tailwind directives + design tokens
├── render.yaml           ← Render static site deployment config
└── .env.example          ← required environment variables
```

**Tech stack:**

| Layer | Technology |
|---|---|
| UI | React 19 + Tailwind CSS v3 |
| Routing | React Router v7 |
| Build | Vite |
| Deployment | Render (static site) |

**Backend:** lives in [project-api-boardwalk](https://github.com/dartmouth-cs52/project-api-boardwalk) — Express + MongoDB.

---

## Local Development

```bash
git clone https://github.com/dartmouth-cs52/project-boardwalk.git
cd project-boardwalk
npm install
cp .env.example .env   # set VITE_API_URL=http://localhost:9090
npm start              # http://localhost:5173
```

### Environment variables

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the API server (no trailing slash) |

---

## Deployment

Deployed on Render as a static site via `render.yaml`. Pushes to `main` trigger automatic redeploys. The SPA rewrite rule (`/* → /index.html`) ensures React Router links work on direct navigation.

```bash
npm run build    # outputs to dist/
npm run preview  # preview production build locally
```

---

## Authors

Built for CS52 — Dartmouth College.
