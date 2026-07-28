# ElectroStock — Inventory Management System

Full-stack inventory management system for a **general electronics store**.

- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Frontend:** React (Vite) + Tailwind CSS, with an Apple-style "liquid glass" UI

## Liquid glass UI effects

- Glassmorphism cards (`.glass` component class — frosted blur, subtle border, top sheen)
- 3D tilt-on-hover for cards, driven by cursor position (`useTiltCard` hook)
- Floating ambient liquid blobs in the background (`<BlobField />`)
- Cursor glow + trailing dot (`<CursorGlow />`)
- Scroll-reveal animations via IntersectionObserver (`useReveal` hook)
- Smooth page transitions between routes (`<PageTransition />`)
- Respects `prefers-reduced-motion`

## Project structure

```
config/db.js            MongoDB connection
models/                  Mongoose schemas (User, Product, Category, Supplier, Purchase, Sale)
routes/                  Express REST API routes
middleware/auth.js        JWT auth middleware
seed/seedData.js          Demo data seeder (electronics store)
server.js                 Express app — serves API + the built React app from /public

client/                   React + Vite + Tailwind source (builds into ../public)
  src/
    main.jsx                 Entry point
    App.jsx                   Routes + app shell
    index.css                 Tailwind directives + glass design system (@layer components)
    lib/api.js                 Fetch wrapper + auth/session helpers
    context/AuthContext.jsx     Session state
    context/ToastContext.jsx    Toast notifications
    hooks/useTiltCard.js         3D tilt effect
    hooks/useReveal.js            Scroll reveal effect
    components/                    BlobField, CursorGlow, GlassCard, Modal, Sidebar, PageTransition, ProtectedRoute
    pages/                          Login, Dashboard, Products, Categories, Suppliers, Purchases, Sales
```

## Setup

```bash
# 1. Backend
npm install
cp .env.example .env     # set MONGO_URI + JWT_SECRET
npm run seed               # populates demo electronics-store data + admin user

# 2. Frontend (one-time build into ../public)
npm run build

# 3. Run
npm run dev                # or: npm start
```

Visit `http://localhost:5000` — the Express server serves the built React app and the API.

**Demo login:** `admin@electrostore.com` / `admin123`

### Frontend dev mode (hot reload)

For active frontend development, run the backend and Vite dev server side by side:

```bash
npm run dev            # terminal 1 — Express API on :5000
npm run client:dev     # terminal 2 — Vite dev server on :5173 (proxies /api to :5000)
```

Then open `http://localhost:5173`. When you're done, `npm run build` regenerates the production `public/` bundle Express serves.

## Notes

- If you're on macOS and Homebrew MongoDB install fails, use [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier) and put the connection string in `MONGO_URI`.
- Purchases and Sales use MongoDB transactions to keep stock counts consistent — this requires MongoDB running as a replica set (Atlas free tier already is one; local `mongod` needs `--replSet` or use Atlas instead).
- Tailwind's design tokens (colors, radii, blob/tilt keyframes) live in `client/tailwind.config.js`; shared component classes (`.glass`, `.btn-primary`, `.pill`, etc.) live in `client/src/index.css` under `@layer components`.
