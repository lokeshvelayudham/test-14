## Overview

This solution improves performance, reliability, and UX across backend and frontend.

### Backend
- Replaced blocking I/O with async operations in `backend/src/routes/items.js` (`fs.promises`).
- Added pagination and server-side search to `GET /api/items`:
  - Backward compatible: returns an array if `page/pageSize` not provided; otherwise returns `{ items, total, page, pageSize, q }`.
- Implemented in-memory cached stats in `backend/src/routes/stats.js`:
  - Cache invalidated via `fs.watch` on `data/items.json`.
  - Uses `fs.promises` and `mean` util.
- Hardened error handling:
  - Centralized JSON error handler in `backend/src/index.js`.
  - Input validation for `POST /api/items` (name, price, category).
- Testing:
  - Exported `app` without listening in test mode.
  - Jest + Supertest tests for items routes (list, filter, limit, detail, 404, create).

Trade-offs
- Cache is process-local and memory-based; not shared across instances and resets on restart.
- `fs.watch` can miss changes on some platforms; acceptable for this demo; a TTL or `fs.stat` based check could supplement.
- Data persists to a JSON file; concurrent writes are not locked beyond the single-process event loop.
- Pagination is slice-based after loading into memory; fine for small datasets, not for large files or multi-GB data.

### Frontend
- Fixed memory leak in `Items` by using `AbortController` and passing `signal` to `fetch` via `DataContext`.
- Added server-driven pagination/search with `DataContext` holding `items/total/page/pageSize/query` and a single `fetchItems(signal, overrides)` API.
- Virtualized list with `react-window` v2 `List` for smooth rendering of large lists.
- UX/a11y polish:
  - Dark theme and layout (`index.css`), panelized UI, styled toolbar and pagination.
  - Accessible search form, `aria-live` updates, `role=status`, disabled states.
  - Skeleton loader while initial data is loading; virtualization preserved.
- Error handling:
  - Client checks `res.ok`, surfaces server error messages, and provides a Retry button.

Trade-offs
- Virtualization uses fixed row height; truly variable heights would require `rowHeight` as a function or a different strategy.
- The UI remains minimal; no routing for query parameters (URL state) to keep changes scoped.

### How to run
- Backend: `cd backend && npm install && npm run dev` (or `npm start`)
- Frontend: `cd frontend && npm install && npm start`

### Tests
- Backend: `cd backend && npm test` (Jest + Supertest)
- Frontend: `cd frontend && npm test` (react-scripts; includes a smoke test)


