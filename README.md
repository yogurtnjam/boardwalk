# Boardwalk — Peronal Stylist AI Agent and Fashion Discovery Platform
### Youmi J, Rahee S, Olivia C, and Lui K, March 2026 | CS 52 Full-stack Development 

![Boardwalk Cover](Images/Boardwalk-Cover.jpg)

Boardwalk helps you find shoppable pieces from emerging brands that match your aesthetic. Describe your style or pick a curated vibe pack, then browse product cards with real links to purchase.

**Live site:** https://project-boardwalk-hrjp.onrender.com/

---

## Dev URLs

| Service | URL |
|---|---|
| **Frontend (deployed)** | https://project-boardwalk-hrjp.onrender.com/ |
| **API server** | https://project-api-boardwalk.onrender.com |

---

## Features

### Auth & Onboarding
- **Google OAuth login** sign in with your Google account
- **Style onboarding quiz** pick your aesthetics, budget range, and occasions during a short 3-step setup quiz

### Stylist (Boba Chat)
- **AI fashion assistant** conversational chat with Boba, a personal stylist that gives outfit recs based on your style profile
- **Quick replies** tap preset prompts like "Casual vibes", "Date night", or "Under $100"
- **Product cards in chat** recommendations come back as clickable cards with images, prices, and source links
- **Pin to planner**  save any recommended item straight to your outfit planner
- **Build around** pick an item and ask Boba to style a full outfit around it

### Planner (Outfit Scrapbook)
- **Flip-book interface** browse saved outfits in a page-turning book layout
- **Decorations** drop stickers, upload photos, and add handwritten notes onto planner pages
- **Sticker packs** 5 themed packs (Stamps, Pins, Creatures, Flora, Bits)
- **Screenshot & download** export any spread as a PNG
- **Publish to gallery** share a spread to the public gallery with a custom title

### Gallery
- **Community feed** browse spreads published by other boardwalk users and fashion enthusiasts!
- **Stars & comments** like posts and leave comments
- **Filter by tab** switch between "My Posts" and "Community"

### Profile
- **Style DNA card** AI-generated style breakdown with percentages, color palette, sustainability score, and vibe tags (unlocks after 3+ chats with Boba because Boba needs time to get to know you)
- **Stats dashboard** outfits saved, planner items, conversations, stickers placed, and overall Boardwalk Score
- **Style preferences** set your sizes, budget range, fabric likes/dislikes, sustainability preference, and shopping goals
- **Export DNA card** download your Style DNA as a shareable PNG

### Discovery & Search
- **Vibe search** type a description of your style and get matching products
- **Theme cards** pre-curated style categories on the homepage for quick browsing
- **Product detail pages** drill into any product for full info and purchase links

### General
- **Offline-first caching** planner, decorations, and chat history stored in localStorage with background API sync
- **Windows XP theming** retro OS-inspired UI with draggable windows, title bars, and sound effects
- **Fortune cookie** one-time animated interaction on the landing page that reveals a randomized style fortune from our very own Boba

---

## How It Works

The Search page fetches products from the backend in real time:

```
Browser → GET /api/search?query=minimalist → Express API → MongoDB → JSON → ProductCard grid
```

1. User lands on the homepage and clicks a ThemeCard (e.g. "Dark Academia")
2. App navigates to `/search?query=dark academia`
3. `SearchPage` calls `GET /api/search?query=dark academia`
4. Backend queries MongoDB and returns matching products as JSON
5. Frontend renders results as a responsive ProductCard grid with price filters

---

## Architecture

```
project-boardwalk/         this repo (frontend)
├── src/
│   ├── components/        NavBar, SearchBar, ProductCard, ThemeCard, BobaChat, etc.
│   ├── context/           AuthContext (login, register, token management)
│   ├── pages/             Landing, Login, Onboarding, Planner, Stylist, Gallery,
│   │                       Profile, Search, ProductDetail, NotFound
│   ├── utils/             icon helpers, sound effects
│   ├── index.jsx          app entry point + React Router setup
│   └── style.css          Tailwind directives + design tokens
├── render.yaml            Render static-site deployment config
└── .env.example           required environment variables
```

**Our Tech stack:**

| Layer | Technology |
|---|---|
| UI | React 19 + Tailwind CSS v3 |
| Routing | React Router v7 |
| Auth | Google OAuth 2.0 (`@react-oauth/google`) |
| HTTP | Axios |
| Build | Vite 7 |
| Deployment | Render (static site) |

**Backend** lives in [project-api-boardwalk](https://github.com/dartmouth-cs52/project-api-boardwalk) — Express + MongoDB.

---

## Local Development

### Prerequisites

- You need to have Node.js (v18 or later) and npm installed
- A Google OAuth Client ID (from Google Cloud Console > APIs & Services > Credentials)
- Either run the [backend API](https://github.com/dartmouth-cs52/project-api-boardwalk) locally, or point at the production API

### Setup

```bash
git clone https://github.com/dartmouth-cs52/project-boardwalk.git
cd project-boardwalk
npm install
cp .env.example .env
```

Open `.env` and fill in your values:

```env
# you could point at your local backend, or use the production URL
VITE_API_URL=http://localhost:9090

# Google OAuth client ID (this must match what the backend expects)
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

> Note: If you don't want to run the backend locally, you can set `VITE_API_URL=https://project-api-boardwalk.onrender.com` to hit the deployed API directly.

### Run

```bash
npm start              # starts Vite dev server at http://localhost:5173
```

### Other scripts

| Command | What it does |
|---|---|
| `npm run dev` | Same as `npm start` because this runs the dev server |
| `npm run build` | Production build (outputs to `dist/`) |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint on `src/` |

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | Yes | Base URL of the API server (no trailing slash!!) |
| `VITE_GOOGLE_CLIENT_ID` | Yes | Google OAuth client ID. This must match the backend's `GOOGLE_CLIENT_ID` |

---

## Deployment

The frontend is deployed on Render as a static site, configured via `render.yaml`. Pushes to `main` trigger automatic redeploys.

- **Build command:** `npm install && npm run build`
- **Publish directory:** `dist/`
- **SPA routing:** A rewrite rule (`/* → /index.html`) makes sure React Router links work on direct navigation and page refresh.
- **PR previews:** Enabled. Each pull request gets its own preview deploy.

Environment variables (`VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID`) are set in the Render dashboard rather than committed to the repo.

## Development Tools
This project was built with assistance from Claude and AI stylist agent (Boba) uses the Anthropic API with 
tool-use for outfit generation and style preference extraction.

---

## Authors

Built for CS52: Fullstack Development, Dartmouth College.
Team: Youmi, Lui, Olivia and Rahee.
