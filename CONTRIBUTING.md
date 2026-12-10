# Contributing

Thanks for taking a look at the HeroUI Pro Remake.

> This is an **unofficial, non-commercial** study project. Please do not present it as
> HeroUI's official repository, do not add proprietary HeroUI Pro source code, and do not
> use the project or any contribution for commercial activity.

## Local workflow

```bash
pnpm install
pnpm typecheck
pnpm build
pnpm dev
```

The lab runs at <http://localhost:5178>.

## Commit convention

Use [Conventional Commits](https://www.conventionalcommits.org/):

```text
feat(kpi): add progress footer variant
fix(chat-source): keep hover card inside viewport
docs(readme): clarify unofficial status
```

## Pull requests

- Keep changes focused; one component or one cross-cutting concern per PR.
- Include light/dark screenshots for visual changes, plus a narrow-viewport check when relevant.
- Run `pnpm typecheck` and `pnpm build` before opening a PR.
- If a change depends on a public HeroUI behaviour, link the public Storybook story or documentation.
- Do not commit credentials, private URLs, or copied proprietary assets.

## What belongs here

- Source-first implementations of Pro-style components.
- Lab demos, manifests, and documentation.
- Theme/token improvements that keep the public reference intact.

## What does not belong here

- HeroUI Pro package source, compiled bundles, or private assets.
- Claims of official affiliation.
- Site-specific PEYT Studio business logic (this repository is the component lab, not the dashboard).

## Reporting issues

Please include the component slug, browser, colour mode, viewport, reproduction steps,
and a screenshot when possible. Label visual regressions clearly.
