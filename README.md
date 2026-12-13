# RankRadar — AI SEO Audit & Rank Tracker

A full-stack MERN application for auditing websites for SEO issues using AI and tracking Google keyword rankings over time.

## Features

- **Authentication:** JWT-based user registration, login, and protected routes.
- **AI SEO Site Audit:** Scrapes live webpages with Playwright + Browserbase and runs structured SEO scoring, keyword extraction, and prioritized issue recommendations using the Google Gen AI SDK.
- **Google SERP Rank Tracker:** Tracks target keyword positions, page numbers, best rank, rank changes, daily rank history charts, and top 10 competitors.
- **Automated Daily Checks:** Scheduled `node-cron` job (`0 6 * * *`) refreshes active tracked keywords daily.
- **Dashboard & History:** Overview of recent audits, scores, search/filter/sort, and pagination.

## Tech Stack

- **Frontend (`client/`):** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Axios, Lucide Icons
- **Backend (`server/`):** Node.js (ESM), Express 5, MongoDB & Mongoose, JWT, bcrypt, node-cron
- **Automation & AI:** Browserbase (`@browserbasehq/sdk`), `playwright-core`, Google Gen AI (`@google/genai`)

## Project Structure

```text
RankRadar/
├── client/          # React + TypeScript + Vite frontend
└── server/          # Express + MongoDB + Playwright + Gemini backend
```

## Getting Started

### 1. Backend Setup (`server/`)

```bash
cd server
npm install
```

Create a `server/.env` file:

```env
PORT=5001
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
BROWSERBASE_API_KEY=your_browserbase_api_key
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend server:

```bash
npm run server
```

### 2. Frontend Setup (`client/`)

```bash
cd client
npm install
```

Create a `client/.env` file:

```env
VITE_BACKEND_URL=http://localhost:5001
```

Start the frontend dev server:

```bash
npm run dev
```
