<h1 align="center">HeroUI Pro Remake</h1>

<p align="center">
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <strong>An independent, non-commercial visual study of HeroUI Pro components.</strong><br />
  Built for personal learning and design-system research by
  <a href="https://github.com/TiantianYZJ">TiantianYZJ</a> / PEYT Studio.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-PolyForm%20Noncommercial%201.0.0-black?style=flat" alt="PolyForm Noncommercial 1.0.0"></a>
  <img src="https://img.shields.io/badge/status-unofficial%20remake-orange?style=flat" alt="Unofficial remake">
  <img src="https://img.shields.io/badge/use-personal%20study%20only-red?style=flat" alt="Personal study only">
  <a href="https://lab.peyt.org/heroui/"><img src="https://img.shields.io/badge/live-lab.peyt.org%2Fheroui-111?style=flat" alt="Live lab"></a>
  <img src="https://img.shields.io/badge/React-19-149eca?style=flat" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-8-646cff?style=flat" alt="Vite 8">
</p>

**Live lab:** <https://lab.peyt.org/heroui/> — public demo, non-commercial.

> [!CAUTION]
> **This repository is NOT HeroUI, NOT affiliated with HeroUI Inc., and NOT an official product.**
>
> It contains no HeroUI Pro source code, private packages, paid assets, or proprietary files.
> It is an independent reimplementation of publicly visible component layouts and interactions,
> created solely for personal learning, study, and design research.
>
> **Commercial use is strictly prohibited.** You may not sell, resell, sublicense, host as a paid
> service, include in a commercial product, or otherwise use this repository or its output for
> commercial activity. See [`LICENSE`](LICENSE) (PolyForm Noncommercial 1.0.0) and [`NOTICE`](NOTICE).
>
> HeroUI and HeroUI Pro are trademarks of their respective owner. No trademark license is granted.
> This project is not legal advice, and nothing here should be read as a guarantee of legal status.

## Why this project exists

HeroUI Pro has a distinctive visual language: dense dashboards, polished AI surfaces, calm data display, and carefully tuned interaction states. While building the PEYT Studio dashboard, we needed a **source-level, inspectable reference** for those public visuals — not a copied package.

HeroUI Pro Remake is that reference:

- **Independent implementation** — React 19 + TypeScript + plain CSS, reconstructed from public documentation and the public Storybook.
- **Source-first** — every component is readable and editable; no compiled Pro bundle or opaque dependency.
- **Complete study lab** — 69 Pro-style components, 139 Agent UI compositions, and the 73-component HeroUI Base catalogue.
- **Design-token playground** — light/dark themes, radius, accent hue, shadow, G3 curvature, and motion controls.
- **Strictly non-commercial** — personal study only; commercial use is not permitted.

## What this is / is not

| This project is | This project is not |
|---|---|
| An independent visual study | HeroUI or an official HeroUI repository |
| A source-first learning reference | A drop-in replacement for `@heroui/pro` |
| Built from public docs / Storybook | A copy of HeroUI Pro source code |
| Free for personal, non-commercial study | Available for commercial use or resale |
| A lab for experimenting with design tokens | A production design-system distribution |

## What's inside

| Area | Count | Description |
|---|---:|---|
| **Pro Remake** | 69 | Charts, data display, AI, feedback, forms, layout, navigation, overlays |
| **Agent UI** | 139 | Form, display, data-viz, actions, JSON, OpenUI, design-system and page studies |
| **HeroUI Base** | 73 | The public HeroUI v3 base catalogue, rendered with the official package |
| **Lab pages** | 281 | Every entry navigable from the component sidebar |

The Pro Remake components are independent implementations. Agent UI and Base galleries are study compositions built on HeroUI and the remake primitives.

## Screens — the remake, actually running

Every image below is **our own remake rendered in the lab**, captured in the dark theme — not
HeroUI official material. Complex components come first: they expose the most detail (density,
state styling, hover-ready structure, resize behavior).

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/kanban.png"><img src="docs/screenshots/kanban.png" alt="Kanban board remake" width="100%" /></a><br />
      <sub><b>Kanban</b> — four columns, tagged cards, progress bars, assignee stacks and per-column counters</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/data-grid.png"><img src="docs/screenshots/data-grid.png" alt="Data Grid remake" width="100%" /></a><br />
      <sub><b>Data Grid</b> — sortable headers, status pills, row actions, right-aligned numeric columns</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/rich-text-editor.png"><img src="docs/screenshots/rich-text-editor.png" alt="Rich Text Editor remake" width="100%" /></a><br />
      <sub><b>Rich Text Editor</b> — grouped toolbars, inline formatting, quotes, code blocks and lists</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/app-layout.png"><img src="docs/screenshots/app-layout.png" alt="App Layout remake" width="100%" /></a><br />
      <sub><b>App Layout</b> — full-height sidebar, navbar, collapsible groups, responsive sheet</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/chat-conversation.png"><img src="docs/screenshots/chat-conversation.png" alt="Chat Conversation remake" width="100%" /></a><br />
      <sub><b>Chat Conversation</b> — message column, reasoning and tool blocks, hover message actions</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/file-tree.png"><img src="docs/screenshots/file-tree.png" alt="File Tree remake" width="100%" /></a><br />
      <sub><b>File Tree</b> — nested folders, selection state, full-row hover, inline actions</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/kpi-group.png"><img src="docs/screenshots/kpi-group.png" alt="KPI Group remake" width="100%" /></a><br />
      <sub><b>KPI Group</b> — compact metrics, trend chips, sparkline hover readout, comparison deltas</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/timeline.png"><img src="docs/screenshots/timeline.png" alt="Timeline remake" width="100%" /></a><br />
      <sub><b>Timeline</b> — vertical rail, status nodes, grouped events and time labels</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/composed-chart.png"><img src="docs/screenshots/composed-chart.png" alt="Composed Chart remake" width="100%" /></a><br />
      <sub><b>Composed Chart</b> — mixed bar/line series, dual axis, legend and tooltip styling</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/prompt-input.png"><img src="docs/screenshots/prompt-input.png" alt="Prompt Input remake" width="100%" /></a><br />
      <sub><b>Prompt Input</b> — model selector, attachment, send action and helper text</sub>
    </td>
  </tr>
</table>

More in the live lab: <https://lab.peyt.org/heroui/> — every entry in the sidebar is interactive,
with the token inspector (radius, accent hue, shadow, G3 curvature, motion) on the right.

## Packages

| Package | Description |
|---|---|
| [`@peyt/heroui-pro-remake`](packages/react) | Source-first remake components, demos, manifests, and lab shell |
| [`@peyt/heroui-remake-lab`](apps/lab) | Vite application that serves the standalone study lab |

## Getting Started

### Prerequisites

- Node.js **22+**
- pnpm **12+**

### Install and run

```bash
pnpm install
pnpm dev
```

Open <http://localhost:5178>. Use the sidebar to browse Pro, Agent UI, and HeroUI Base entries. The top-right button toggles light/dark; the floating **参数** button opens the token inspector.

### Build and typecheck

```bash
pnpm typecheck
pnpm build
pnpm preview
```

## Repository structure

```text
.
├── apps/
│   └── lab/                     # Standalone Vite lab
│       ├── public/
│       └── src/
├── packages/
│   └── react/                   # @peyt/heroui-pro-remake
│       ├── src/
│       │   ├── components/      # 69 independently written remake components
│       │   ├── lab/             # Lab shell, manifests, galleries, demos
│       │   ├── lib/             # Theme hook + ECharts host
│       │   ├── styles/          # pro.css and gallery styles
│       │   └── index.ts
│       └── package.json
├── deploy/                      # nginx + Cloudflare Tunnel path rule
├── scripts/
│   ├── deploy-nas.sh
│   ├── cf-ssh-proxy.mjs
│   └── sync-from-dashboard.sh
├── .github/workflows/ci.yml
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── DISCLAIMER.md
├── LICENSE                      # PolyForm Noncommercial 1.0.0
├── NOTICE
├── README.md
└── pnpm-workspace.yaml
```

## Automated sync from the dashboard

The remake is extracted from the private PEYT Studio dashboard, which is the upstream working
copy. A GitHub Actions workflow in the dashboard repository runs on every push to `main`:

1. checks out the dashboard and this repository;
2. runs `scripts/sync-from-dashboard.sh`;
3. copies the component source, lab demos, manifests, charts host, and style files;
4. rewrites only the known import paths;
5. runs `pnpm typecheck` in this repository;
6. commits and pushes only when the extracted files actually changed.

Files intentionally **not** overwritten by the sync: `README.md`, `README.zh-CN.md`, `LICENSE`, `NOTICE`,
`deploy/`, `scripts/`, `.github/`, `apps/lab`, `packages/react/src/lab/ProLab.tsx`, and
`packages/react/src/lib/theme.ts`. These are maintained here because they are standalone-lab
or deployment concerns.

Cross-repository writes use a dedicated SSH deploy key with write access to this repository,
stored as the `HEROUI_REMAKE_DEPLOY_KEY` secret in the dashboard repository. The key can be
revoked at any time without affecting the dashboard.

## Study notes

The implementation follows the same method:

1. Measure the public reference (dimensions, spacing, typography, radii, colors, states, motion).
2. Rebuild with React 19, TypeScript, and plain CSS.
3. Keep the source inspectable; no compiled Pro bundle and no copied Pro source.
4. Verify light/dark, narrow viewports, overlays, hover/press states, and scroll behavior with screenshots.

The token layer lives in `packages/react/src/styles/pro.css`, scoped by `.pro-app` / `.pro-lab`.

## Disclaimer / 免责声明

**Read the full [DISCLAIMER.md](DISCLAIMER.md).** The summary below is not a substitute.

**English**

This is an unofficial, independent study project. It is not affiliated with, endorsed by, or
sponsored by HeroUI Inc. It contains no HeroUI Pro source code or private assets. Component names
and public design specifications are referenced solely for interoperability, study, and visual
comparison. HeroUI and HeroUI Pro are trademarks of their respective owner; no trademark license
is granted. The project is provided for personal, non-commercial learning only. Commercial use,
resale, sublicensing, paid hosting, or inclusion in a commercial product is prohibited. If you are
a rights holder and believe any content should be removed or changed, please open an issue or
contact the maintainer; we will respond promptly. This disclaimer is not legal advice and does not
constitute a guarantee of legal status.

**中文**

本项目为独立、非官方的个人学习项目，与 HeroUI 官方及其公司无任何隶属、授权、赞助或背书关系。
仓库不包含 HeroUI Pro 源码、私有包或付费资源；组件名称与公开设计规格仅用于学习、互操作与视觉对照。
HeroUI / HeroUI Pro 相关商标归其权利人所有，本项目不授予任何商标许可。**本项目仅限个人非商业学习，
禁止任何商业使用、转售、再许可、付费托管或纳入商业产品。** 若权利人认为内容需要删除或调整，请联系维护者，
我们会及时处理。本声明不构成法律意见，也不代表对法律状态的保证。

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md). Contributions are accepted only under the same
non-commercial terms and must not introduce official HeroUI Pro source or private assets.

## Security

See [`SECURITY.md`](SECURITY.md).

## License

[PolyForm Noncommercial 1.0.0](LICENSE). Commercial use is prohibited. Third-party dependencies
remain under their own licenses. HeroUI and its marks remain the property of their respective owner.