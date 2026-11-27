# PShop — Next.js + TypeScript frontend (`frontend-next`)

Converted from the CRA (`frontend/`) app to **Next.js 14 (App Router) + TypeScript (`.tsx`)**.

## Run

```bash
cd frontend-next
npm install
cp .env.example .env.local   # point URLs at your backends
npm run dev                  # http://localhost:3000
```

Env vars (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SOCKET_URL`) — defaults target
`http://localhost:8000/api/v2` and `http://localhost:4000`.

## Structure

- `app/` — App Router routes (one folder per URL, e.g. `product/[id]/page.tsx`),
  plus `layout.tsx` and `providers.tsx` (Redux + Stripe + Toasts, replaces `App.js`).
- `src/screens/` — migrated pages (was CRA `src/pages/`; renamed so Next doesn't
  treat it as the Pages Router).
- `components/` — all migrated components (`.tsx`, `"use client"`), top-level folder.
- `src/redux/` — store (`RootState`/`AppDispatch` exported), actions, reducers.
- `src/lib/server.ts` — API base URL (`server`, `backend_url`).
- `src/lib/router-compat.tsx` — `react-router-dom` compatibility layer
  (`Link` accepting `to`/`href`, `useNavigate`, `useParams`, `useSearchParams`,
  `Navigate`), so migrated components work under the App Router.

## Checks

```bash
npm run typecheck   # tsc --noEmit (clean)
npm run build       # production build (35 static pages)
```

## Notes / bugs fixed during migration

- `window.addEventListener("scroll")` in `Header` moved into `useEffect` (SSR-safe).
- `localStorage` reads in cart/wishlist reducers guarded for SSR.
- `@mui/x-data-grid` v7 props migrated (`pageSize` → `initialState` +
  `pageSizeOptions`, `disableSelectionOnClick` → `disableRowSelectionOnClick`,
  invalid `type: "text"` → `"string"`).
- `document.getElementById("end-date").min = ...toISOString.slice(...)` fixed to
  `toISOString().slice(...)`.
- `cols`/`rows` textarea strings → numbers; `class=` → `className`;
  `tile=` (react-icons) → `title=`.
- Pre-existing quirk preserved: `createProduct` thunk takes 9 positional args
  but is called with one object (axios posts the object as the body — same as
  before). Footer shop links now come from the server category API.
