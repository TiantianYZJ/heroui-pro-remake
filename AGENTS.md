# AGENTS.md

## Project

Unofficial, non-commercial HeroUI Pro visual remake. Source-first React 19 + TypeScript +
plain CSS. Not affiliated with HeroUI Inc. Do not add HeroUI Pro source, present the repo
as official, or use it for commercial activity.

## Commands

```bash
pnpm install
pnpm dev        # http://localhost:5178
pnpm typecheck
pnpm build
```

## Layout

- `packages/react/src/components/` — one file per component family; CSS lives beside it.
- `packages/react/src/lab/` — manifests, gallery pages, demo compositions, shell.
- `packages/react/src/styles/pro.css` — Pro token layer (`.pro-app` / `.pro-lab`).
- `apps/lab/` — Vite shell, topbar, theme toggle, sidebar.

## Rules

- Keep components independent of PEYT Studio business logic and auth.
- Use HeroUI semantic tokens; do not hard-code light/dark colours.
- Keep the unofficial-replica badge and README disclaimer intact.
- Visual changes need a light/dark screenshot and a narrow-viewport check.
- Conventional Commits; do not commit credentials or private URLs.
