# Threadly — Project Brief & Technical Documentation

## 1. Problem Statement

Traditional community discussion platforms (such as Reddit) suffer from two persistent usability bottlenecks:

1. **Thread Navigation & Comprehension Overload**
   - Once a discussion grows beyond a few dozen nested comments, readers struggle to identify the overall consensus, locate responses from the Original Poster (OP), or jump directly to the most active debate branches without scrolling through off-topic subthreads.
2. **Post-Submission Rule Friction & Duplicate Threads**
   - Community rules (minimum title length, mandatory flairs, restricted keywords, and link bans) are typically enforced *after* submission via moderator or bot removal. Users also frequently create duplicate threads because similar past discussions are not surfaced while drafting.

**Threadly** solves both problems within a clean, responsive MERN web application designed around high-contrast editorial typography and calm visual hierarchy.

---

## 2. Core UX Enhancements

### Enhancement 1: Thread Overview Panel (`PostDetailPage`)
Located directly above the comment tree in `client/src/components/ThreadOverviewPanel.jsx`, this panel provides instant structural orientation without relying on any external AI API:

- **`ThreadSummaryCard`** (`client/src/components/ThreadSummaryCard.jsx`): A collapsible card displaying deterministic thread metrics (**Total Comments**, **OP Replies**, **Voices / Participants**) alongside a computed summary of the top-3 highest-scoring viewpoints from `GET /api/posts/:id/overview`.
- **`CommentFilterBar`** (`client/src/components/CommentFilterBar.jsx`): Pill-shaped filter chips (`All`, `OP Replies`, `Pinned`, `Top`) using `aria-pressed` states to filter `GET /api/posts/:id/comments?filter=...`.
- **`ThreadMinimap`** (`client/src/components/ThreadMinimap.jsx`): Horizontal progress bars scaled by descendant reply count for the largest comment branches. Clicking any bar smooth-scrolls to `#comment-<id>` and triggers a dusty-pink pulse highlight (`branch-highlight`).

### Enhancement 2: Rule-Aware Post Composer (`CreatePostPage`)
Implemented as a responsive two-column workspace (`client/src/pages/CreatePostPage.jsx`) pairing `PostComposer` on the left with `CommunityRulesPanel` on the right:

- **Debounced Live Validation (`useRuleValidation`)**: Debounces draft edits at `400ms` and calls `POST /api/posts/validate`, evaluating the draft against `server/utils/ruleEngine.js` (`minTitleLength`, `flairRequired`, `flairs`, `allowLinks`, `bannedKeywords`, and readability heuristics).
- **Visual Rule Highlighting**: Inline blocking errors render in **burgundy** (`#6D0E13`), non-blocking suggestions render in **dusty rose** (`#C9A4A5`), and the exact violated rule card is highlighted in `CommunityRulesPanel`.
- **Submit Guard & Draft Autosave**: While errors exist, the Publish button is disabled with an explanatory tooltip. Draft state is managed via `useReducer` and automatically persisted to `localStorage`.
- **Duplicate Post Detection (`DuplicatePostWarning`)**: Queries `GET /api/posts/:id/similar?title=...` as the user types to surface related active discussions before publishing.

---

## 3. System Architecture

Threadly follows a decoupled cloud MERN monorepo architecture deployed across **Vercel** (Frontend SPA + Serverless API) and **MongoDB Atlas**:

```mermaid
flowchart LR
  User["Browser (Desktop / Mobile)"] --> VercelWeb["React 18 + Vite SPA (Vercel)"]
  User --> Static["Static Feedback Page (/feedback on Vercel API)"]
  VercelWeb -- "HTTPS REST + Bearer JWT (VITE_API_URL)" --> VercelApi["Express.js Serverless API (Vercel)"]
  Static -- "fetch() POST/GET /api/feedback" --> VercelApi
  VercelApi -- "Mongoose ODM (MONGO_URI)" --> Atlas["MongoDB Atlas (threadly DB)"]
```

### Tech Stack & Cloud Configuration
- **Frontend (`client/`)**: React 18, Vite, React Router v6 (`client/vercel.json` SPA rewrites), Axios (`30s` timeout, automatic single 3-second retry on transient `GET` failures, `ServerWakeupBanner` checking `/api/health`), Tailwind CSS v3, `lucide-react`, and `recharts`.
- **Backend (`server/`)**: Node.js (`>=18`), Express.js exported via `server/api/index.js` + `server/vercel.json`, `helmet`, `cors` (comma-separated `CLIENT_URL` allowlist + blocked-origin logging), `express-validator`, `bcryptjs`, `jsonwebtoken` (stateless `Authorization: Bearer <token>`), and `morgan`.
- **Database**: MongoDB Atlas (`threadly` database) with 6 Mongoose schemas:
  - `User` (`username`, `email`, hashed `password`, `karma`, `joinedCommunities`)
  - `Community` (`name`, `description`, `rules`, `settings`, `members`, `creator`)
  - `Post` (`title`, `body` with text index, `type`, `url`, `flair`, `upvotes`, `downvotes`, `score`, `commentCount`, `isPinned`, `status`)
  - `Comment` (`body`, `author`, `post`, `parentComment`, `upvotes`, `downvotes`, `score`, `isPinned`)
  - `Notification` (`recipient`, `type`, `message`, `link`, `isRead`)
  - `Feedback` (`name`, `email`, `category`, `message`)
- **Static Page (`static/`)**: Standalone semantic HTML5 + Tailwind CDN + Vanilla JS page (`static/index.html`, `static/app.js`) served by Express at `/feedback`.

---

## 4. Platform Features

| Feature Area | Key Capabilities |
| :--- | :--- |
| **Authentication** | JWT registration/login, protected routes (`RequireAuth`), automatic logout on `401`, client + server field error mapping. |
| **Feed, Sort & Filter** | `Hot` (score/age decay), `New`, `Top` (`Today` / `This Week` / `All Time`), flair `FilterChips`, and `Pagination` synced to URL query params via `useSearchParams`. |
| **Communities** | Community pages (`/r/:name`), membership toggle (`POST /api/communities/:name/join`), rule & policy display. |
| **Optimistic Voting** | Instant UI score/state update on posts & comments (`POST /vote`), with automatic rollback and toast alert if the request fails; updates author karma atomically. |
| **Nested Comments** | Recursive collapsible `CommentNode` tree built via `useMemo`, inline reply/edit/delete, OP & Pinned badges. |
| **Search** | Debounced navbar `SearchBar` suggestion dropdown + dedicated `/search` page with `Posts`, `Communities`, and `Users` tabs. |
| **Analytics Dashboard** | Protected `/dashboard` showing `StatCard`s (posts, comments, karma), a 7-day `recharts` bar chart, top communities, most upvoted post, and **My Posts** edit/delete CRUD with `Removed` status badges. |
| **Notifications** | Automatic reply alerts created on comments/replies, navbar unread badge polling every 30 seconds, mark read / mark all read (`/notifications`). |
| **Static Feedback** | Real-time Vanilla JS input validation (`input` & `submit` listeners), loading states, DOM card rendering from `GET /api/feedback`. |

---

## 5. Implementation Summary

### Design System & Accessibility
- **Color Tokens (`client/tailwind.config.js`)**: `creme` (`#EEE4DA`), `sand` (`#DBC4AC`), `dusty` (`#C9A4A5`), `burgundy` (`#6D0E13`), `ink` (`#2B1A1A`).
- **Typography**: `Cormorant Garamond` (uppercase editorial headings with wide tracking) and `Inter` (body text).
- **Accessibility**: High-contrast pairings (light text reserved for `burgundy`; `ink`/`burgundy` on `creme`/`sand`/`dusty`), visible `ring-2 ring-burgundy` focus indicators, semantic HTML5 landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`, `<article>`, `<time>`, `<footer>`), `aria-pressed` filter toggles, `aria-live="polite"` toast/status regions, and a responsive mobile slide-in sidebar drawer.

### Validation, Error Handling & Verification
- **Backend Validation**: Every `POST`/`PUT` route applies `express-validator` chains and `server/middleware/validate.js` to return `400` `{ success: false, errors: [{ field, message }] }`. Central `errorHandler.js` normalizes `400`, `401`, `403`, `404`, `409`, and `500` responses.
- **Database Seeding (`server/seed.js`)**: Connected to MongoDB Atlas (`cluster0.n9pweu7.mongodb.net/threadly`) and seeded **3 users, 4 communities, 15 posts, and 40 nested comments**, plus sample notifications and feedback records.
- **Production Build**: Frontend verified with `npm run build` (`vite build` producing `dist/`).
