# RankRadar — Frontend (`client/`)

React + TypeScript + Vite frontend for **RankRadar** (AI SEO Audit & Live SERP Rank Tracker).

For full-stack setup (including the Express/MongoDB backend), see the root [README.md](../README.md).

## Tech Stack

- **Framework:** React 19, TypeScript, Vite
- **Styling:** Tailwind CSS v4, IBM Plex Mono, custom interactive HTML5 `<canvas>` pixel-grid components
- **Routing & HTTP:** React Router v7, Axios, React Hot Toast
- **Icons:** Lucide React

## Scripts

```bash
npm install      # Install dependencies
npm run dev      # Start Vite dev server (http://localhost:5173)
npm run build    # Type-check & build for production
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

## Environment Variables

Create `client/.env`:

```env
VITE_BACKEND_URL=http://localhost:5001
```

## License

MIT — see [LICENSE.md](LICENSE.md).
