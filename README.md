# Threadly — Cloud-Deployed Community Discussion Platform (MERN)

Threadly is a full-stack Reddit-style community discussion platform built with the **MERN stack** (MongoDB Atlas, Express.js on Render, React 18 on Vercel, Node.js), styled with an editorial warm palette (`#EEE4DA` creme, `#DBC4AC` sand, `#C9A4A5` dusty rose, `#6D0E13` burgundy, `#2B1A1A` ink).

---

## Live Deployment URLs

- **Frontend (Vercel)**: `https://your-threadly-app.vercel.app` *(update with your Vercel URL)*
- **Backend API (Render)**: `https://threadly-api.onrender.com` *(update with your Render URL)*
- **Health Check**: `https://threadly-api.onrender.com/api/health`
- **Static Feedback Page**: `https://threadly-api.onrender.com/feedback`

---

## Core Features & UX Enhancements

1. **UX Enhancement 1 — Thread Overview Panel** (on Post Detail pages)
   - **ThreadSummaryCard**: Collapsible card summarizing total comments, OP replies, unique participants, and top-voted viewpoints deterministically from MongoDB Atlas data.
   - **CommentFilterBar**: Accessible pill chips (`All`, `OP Replies`, `Pinned`, `Top`) with `aria-pressed` states.
   - **ThreadMinimap**: Horizontal branch bars weighted by reply count; clicking a bar smooth-scrolls to that comment branch and highlights it in dusty pink.
2. **UX Enhancement 2 — Rule-Aware Post Composer** (`/submit`)
   - Two-column desktop layout pairing `PostComposer` on the left with `CommunityRulesPanel` on the right.
   - Debounced (`400ms`) live validation via `POST /api/posts/validate` displaying inline errors (burgundy) and warnings (dusty pink) while highlighting broken rules.
   - Duplicate thread detection (`GET /api/posts/:id/similar`) and `localStorage` draft autosave.
3. **Search, Filtering & Sorting**
   - Debounced `SearchBar` in the navbar with live suggestion dropdown + `/search` page (`Posts`, `Communities`, `Users`).
   - `SortTabs` (`Hot`, `New`, `Top` with `Today` / `This Week` / `All Time`) and flair `FilterChips` persisted in URL query parameters.
4. **Creator Dashboard & Analytics** (`/dashboard`)
   - `StatCard` metrics (posts, comments, karma), a 7-day activity `recharts` bar chart, top communities, most upvoted post, and **My Posts** edit/delete CRUD with `Removed` status badges.
5. **Notifications** (`/notifications`)
   - Automatic reply notifications, unread badge polling every 30 seconds, mark read & mark all read.
6. **Cloud Cold-Start Resilience & Standalone Feedback Page**
   - Frontend calls `/api/health` on load with a friendly `"Waking up the server, this can take up to a minute..."` banner and retries transient failed `GET` requests once after 3 seconds.
   - Standalone feedback page (`static/index.html`) served from Express at `/feedback`.

---

## Folder Structure

```text
threadly/
  client/        # React 18 + Vite + Tailwind CSS v3 + Recharts (Vercel)
  server/        # Express.js + Mongoose + Helmet + JWT + express-validator (Render)
  static/        # Standalone HTML5 + Tailwind CDN + Vanilla JS feedback page (/feedback)
  render.yaml    # Render Blueprint for automated backend deployment
  .gitignore
  README.md
```

---

## Environment Variables

### Backend (`server/.env` / Render Dashboard)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `MONGO_URI` | MongoDB Atlas connection string for `threadly` | `mongodb+srv://user:pass@cluster.mongodb.net/threadly?retryWrites=true&w=majority` |
| `JWT_SECRET` | Long random secret key for signing JWT tokens | `your_64_char_random_secret` |
| `CLIENT_URL` | Comma-separated allowed Vercel origins for CORS | `https://your-app.vercel.app` |
| `NODE_ENV` | Runtime environment | `production` |

### Frontend (`client/.env` / Vercel Dashboard)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Deployed Render API base URL | `https://threadly-api.onrender.com/api` |

---

## Cloud Deployment Steps

1. **MongoDB Atlas**:
   - Create a free **M0** cluster, add a database user, allow Network Access from `0.0.0.0/0` (required for Render), and copy the SRV connection string targeting `/threadly`.
2. **Seed MongoDB Atlas** (one-time from `threadly/server`):
   - Set `MONGO_URI` in `server/.env`, then run `npm install` and `node seed.js`.
   - Demo accounts seeded: `elena@threadly.dev`, `marcus@threadly.dev`, `claire@threadly.dev` (password: `Password123!`).
3. **Push to GitHub**:
   - Push this monorepo (`client/`, `server/`, `static/`, `render.yaml`) to a GitHub repository.
4. **Deploy Backend on Render**:
   - Create a **New Blueprint** (or Web Service using `render.yaml`: root `server`, build `npm install`, start `node server.js`, health check `/api/health`).
   - Fill `MONGO_URI`, `JWT_SECRET`, and a temporary `CLIENT_URL`, then verify `https://<render-url>/api/health` returns `{ "success": true, "status": "ok" }`.
5. **Deploy Frontend on Vercel**:
   - Import the GitHub repo, set **Root Directory** to `client`, **Framework Preset** to `Vite`, **Build Command** to `npm run build`, **Output Directory** to `dist`, and add `VITE_API_URL=https://<render-url>/api`.
   - `client/vercel.json` rewrites all routes to `/index.html` for React Router refresh support.
6. **Connect CORS**:
   - Copy your Vercel URL into `CLIENT_URL` in Render's Environment tab (comma-separate preview URLs if needed) and redeploy the Render service.
7. **Update Static Feedback App Links** *(optional if using custom Render/Vercel domain)*:
   - Update `DEPLOYED_API_URL` and `DEPLOYED_APP_URL` at the top of `static/app.js` and push to `main`.

---

## REST API Endpoints (`/api`)

| Group | Method & Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| Health | `GET /api/health` | Public | Returns `{ success: true, status: "ok", time }` |
| Auth | `POST /api/auth/register` | Public | Register a new user and return JWT |
| Auth | `POST /api/auth/login` | Public | Authenticate user and return JWT |
| Auth | `GET /api/auth/me` | JWT | Fetch current user profile |
| Communities | `GET /api/communities` | Public | List all communities |
| Communities | `GET /api/communities/:name` | Public | Fetch single community details |
| Communities | `GET /api/communities/:name/rules` | Public | Fetch community rules and settings |
| Communities | `POST /api/communities` | JWT | Create a new community |
| Communities | `PUT /api/communities/:name` | JWT | Update community (creator only) |
| Communities | `DELETE /api/communities/:name` | JWT | Delete community (creator only) |
| Communities | `POST /api/communities/:name/join` | JWT | Join or leave a community |
| Posts | `GET /api/posts` | Optional | Paginated posts with search, community, flair, sort, time |
| Posts | `GET /api/posts/:id` | Public | Fetch single post |
| Posts | `POST /api/posts` | JWT | Create post (enforces community rules) |
| Posts | `PUT /api/posts/:id` | JWT | Update post (author only) |
| Posts | `DELETE /api/posts/:id` | JWT | Delete post and comments (author only) |
| Posts | `POST /api/posts/:id/vote` | JWT | Upvote (`1`), downvote (`-1`), or clear (`0`) |
| Posts | `POST /api/posts/validate` | Optional | Validate draft against community rules |
| Posts | `GET /api/posts/:id/similar` | Public | Find similar posts by title keywords |
| Thread | `GET /api/posts/:id/overview` | Public | Thread Overview summary, stats, and branches |
| Comments | `GET /api/posts/:id/comments` | Public | List comments (`filter=all\|op\|pinned\|top`) |
| Comments | `POST /api/posts/:id/comments` | JWT | Create comment/reply and notify recipient |
| Comments | `PUT /api/comments/:id` | JWT | Edit comment (author only) |
| Comments | `DELETE /api/comments/:id` | JWT | Delete comment subtree (author only) |
| Comments | `POST /api/comments/:id/vote` | JWT | Vote on comment |
| Search | `GET /api/search` | Public | Search posts, communities, and users |
| Notifications | `GET /api/notifications` | JWT | Fetch notifications and unread count |
| Notifications | `PATCH /api/notifications/:id/read` | JWT | Mark single notification read |
| Notifications | `PATCH /api/notifications/read-all` | JWT | Mark all notifications read |
| Dashboard | `GET /api/dashboard/stats` | JWT | User analytics, 7-day chart, and posts |
| Feedback | `GET /api/feedback` | Public | Fetch recent feedback cards |
| Feedback | `POST /api/feedback` | Public | Submit feedback from `/feedback` static page |
