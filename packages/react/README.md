# @peyt/heroui-pro-remake

Unofficial, source-first reimplementation of HeroUI Pro component visuals, extracted
from the HeroUI Pro Remake.

> Not affiliated with HeroUI Inc. No HeroUI Pro source code is included.

## What is in this package

- `src/components/` — 69 independently written Pro-style components and their CSS.
- `src/lab/` — manifests, galleries, demo pages, and the lab shell.
- `src/lib/theme.ts` — light/dark preference hook.
- `src/lib/charts.tsx` — ECharts host shared by the chart components.
- `src/styles/pro.css` — the Pro token layer (scoped by `.pro-app` / `.pro-lab`).
- `src/index.ts` — public component exports.

The package is source-first: it exports `.ts` / `.tsx` / `.css` directly and is consumed
by the Vite lab in `apps/lab`. There is no separate build step.

## Usage

```tsx
import { ProKpi, ProKpiGroup } from "@peyt/heroui-pro-remake";
import "@peyt/heroui-pro-remake/styles/pro.css";
```

Wrap the subtree in a `.pro-app` container to receive the Pro tokens.

## License

PolyForm Noncommercial 1.0.0. See the repository root `LICENSE` and `NOTICE`.
