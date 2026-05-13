# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server (Vite, port 5173)
npm run build        # Production build
npm run lint         # ESLint
npm run test         # Run tests once (Vitest)
npm run test:watch   # Run tests in watch mode
npm run preview      # Preview production build locally
```

To run a single test file:
```bash
npx vitest run src/test/someFile.test.ts
```

## Architecture

This is a **React 18 + TypeScript SPA** for an ERP system (Zenith ERP), built with Vite. The backend is assumed to be running at `http://localhost:8081` — Vite proxies `/api` there in development. The env var `VITE_API_BASE_URL` overrides the base URL (defaults to `/api`).

### Auth & API Layer

- **[src/lib/auth.tsx](src/lib/auth.tsx)** — `AuthProvider` + `useAuth` hook. Access tokens are kept **in memory only** (never `localStorage`). Session is restored from an httpOnly refresh cookie on mount. A `passwordChangeRequired` flag is returned at login.
- **[src/lib/api.ts](src/lib/api.ts)** — Thin fetch wrapper (`get`, `post`, `patch`, `delete`). On a 401, it transparently calls the refresh endpoint and retries the original request once. Always sends `credentials: 'include'` to forward cookies.

### Routing

Routes are defined in **[src/App.tsx](src/App.tsx)**. All routes except `/login` are wrapped in a `ProtectedRoutes` component that redirects unauthenticated users to `/login`.

Provider nesting order (outermost → innermost): `QueryClientProvider` → `AuthProvider` → `TooltipProvider` → `BrowserRouter`.

TanStack Query is configured with `staleTime: 30s` and `retry: 1`.

### Module Pattern

Each ERP module follows a consistent pattern:

- **Page** in `src/pages/` — layout, UI state, renders components
- **Hook** in `src/hooks/` — data fetching and mutations via TanStack Query + the API client (e.g. `useVendas`, `useProdutos`, `useFinanceiro`)
- **UI primitives** from `src/components/ui/` — these are shadcn/ui components (Radix UI based); do not modify them directly, re-generate via shadcn CLI if needed

The 10 main modules are: Dashboard, Vendas (POS/Sales), Produtos, Estoque, Clientes, Financeiro, Fiscal, Fornecedores, Relatórios, Análise Preditiva.

### Styling

- Tailwind CSS with class-based dark mode (`dark:` prefix)
- Color scheme uses CSS variables in HSL format (defined in `src/index.css`)
- `cn()` from `src/lib/utils.ts` merges class names (clsx + tailwind-merge)
- Path alias `@/` maps to `src/`

### TypeScript

`tsconfig.app.json` has lenient settings: `noImplicitAny: false`, `strictNullChecks: false`. ESLint has `no-unused-vars` disabled. Avoid tightening these without knowing the full impact.
