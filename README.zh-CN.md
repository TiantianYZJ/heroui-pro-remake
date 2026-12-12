<h1 align="center">HeroUI Pro Remake</h1>

<p align="center">
  <strong>独立、非商业的 HeroUI Pro 组件视觉研究。</strong><br />
  由 <a href="https://github.com/TiantianYZJ">TiantianYZJ</a> / PEYT Studio 用于个人学习与设计系统研究。
</p>

<p align="center">
  <a href="README.md">English</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-PolyForm%20Noncommercial%201.0.0-black?style=flat" alt="PolyForm Noncommercial 1.0.0"></a>
  <img src="https://img.shields.io/badge/status-unofficial%20remake-orange?style=flat" alt="Unofficial remake">
  <img src="https://img.shields.io/badge/use-personal%20study%20only-red?style=flat" alt="Personal study only">
  <a href="https://lab.peyt.org/heroui/"><img src="https://img.shields.io/badge/live-lab.peyt.org%2Fheroui-111?style=flat" alt="Live lab"></a>
  <img src="https://img.shields.io/badge/React-19-149eca?style=flat" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-8-646cff?style=flat" alt="Vite 8">
</p>

**在线实验室：** <https://lab.peyt.org/heroui/> —— 公开演示，非商业用途。

> [!CAUTION]
> **本仓库不是 HeroUI，与 HeroUI Inc. 没有任何隶属关系，也不是官方产品。**
>
> 仓库不包含 HeroUI Pro 源码、私有包、付费资源或专有文件。
> 它是对公开可见的组件布局与交互的独立重写，仅用于个人学习、研究与设计参考。
>
> **严禁任何商业使用。** 不得销售、转售、再许可、作为付费服务托管、纳入商业产品，
> 或以其他方式将本仓库及其产物用于商业活动。详见 [`LICENSE`](LICENSE)（PolyForm Noncommercial 1.0.0）
> 与 [`NOTICE`](NOTICE)。
>
> HeroUI 与 HeroUI Pro 是其权利人的商标，本项目不授予任何商标许可。
> 本项目不构成法律意见，也不代表对法律状态的保证。

## 为什么有这个项目

HeroUI Pro 有一套很容易辨认的视觉语言：紧凑的仪表盘、打磨过的 AI 界面、克制的数据展示，以及调得很细的交互状态。在开发 PEYT Studio Dashboard 时，我们需要一个**可读源码、可检查**的公开视觉参考——而不是一个复制来的包。

HeroUI Pro Remake 就是这份参考：

- **独立实现** —— React 19 + TypeScript + 原生 CSS，依据公开文档与公开 Storybook 重建。
- **源码优先** —— 每个组件都能读、能改；没有编译后的 Pro bundle，也没有黑盒依赖。
- **完整的研究实验室** —— 69 个 Pro 风格组件、139 个 Agent UI 组合，以及 73 个 HeroUI Base 目录组件。
- **设计令牌试验台** —— 明暗主题、圆角、主色色相、投影、G3 曲率与动效控制。
- **严格非商业** —— 仅限个人学习，不允许商业使用。

## 这是什么 / 不是什么

| 本项目是 | 本项目不是 |
|---|---|
| 一份独立的视觉研究 | HeroUI 或官方 HeroUI 仓库 |
| 源码优先的学习参考 | `@heroui/pro` 的即插即用替代品 |
| 依据公开文档 / Storybook 重建 | HeroUI Pro 源码的复制 |
| 可免费用于个人非商业学习 | 可用于商业使用或转售 |
| 试验设计令牌的实验室 | 生产级设计系统发行版 |

## 仓库里有什么

| 区域 | 数量 | 说明 |
|---|---:|---|
| **Pro Remake** | 69 | 图表、数据展示、AI、反馈、表单、布局、导航、浮层 |
| **Agent UI** | 139 | 表单、展示、数据可视化、动作、JSON、OpenUI、设计系统与页面研究 |
| **HeroUI Base** | 73 | HeroUI v3 公开基础组件目录，使用官方包渲染 |
| **实验室页面** | 281 | 侧栏里的每个条目都能单独打开 |

Pro Remake 组件全部为独立实现。Agent UI 与 Base 画廊是基于 HeroUI 与 remake 原语搭建的研究组合。

## 截图——真实运行的 remake

下面每张图都是**我们在实验室里运行自己的 remake** 后截取的深色主题画面，不是 HeroUI 官方素材。先看复杂组件：它们能暴露最多细节（密度、状态样式、鼠标悬停结构、缩放行为）。

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/kanban.png"><img src="docs/screenshots/kanban.png" alt="Kanban 看板 remake" width="100%" /></a><br />
      <sub><b>Kanban</b> —— 四列、带标签的卡片、进度条、负责人头像堆叠与列计数</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/data-grid.png"><img src="docs/screenshots/data-grid.png" alt="Data Grid remake" width="100%" /></a><br />
      <sub><b>Data Grid</b> —— 可排序表头、状态胶囊、行操作、右对齐数字列</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/rich-text-editor.png"><img src="docs/screenshots/rich-text-editor.png" alt="Rich Text Editor remake" width="100%" /></a><br />
      <sub><b>Rich Text Editor</b> —— 分组工具栏、行内格式、引用、代码块与列表</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/app-layout.png"><img src="docs/screenshots/app-layout.png" alt="App Layout remake" width="100%" /></a><br />
      <sub><b>App Layout</b> —— 全高侧栏、顶栏、可折叠分组、响应式抽屉</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/chat-conversation.png"><img src="docs/screenshots/chat-conversation.png" alt="Chat Conversation remake" width="100%" /></a><br />
      <sub><b>Chat Conversation</b> —— 消息列、推理与工具块、悬停消息操作</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/file-tree.png"><img src="docs/screenshots/file-tree.png" alt="File Tree remake" width="100%" /></a><br />
      <sub><b>File Tree</b> —— 嵌套文件夹、选中态、整行悬停、行内操作</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/kpi-group.png"><img src="docs/screenshots/kpi-group.png" alt="KPI Group remake" width="100%" /></a><br />
      <sub><b>KPI Group</b> —— 紧凑指标、趋势胶囊、迷你图悬停读数、对比增量</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/timeline.png"><img src="docs/screenshots/timeline.png" alt="Timeline remake" width="100%" /></a><br />
      <sub><b>Timeline</b> —— 纵向轨道、状态节点、分组事件与时间标签</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/composed-chart.png"><img src="docs/screenshots/composed-chart.png" alt="Composed Chart remake" width="100%" /></a><br />
      <sub><b>Composed Chart</b> —— 柱线混合序列、双轴、图例与提示框样式</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/prompt-input.png"><img src="docs/screenshots/prompt-input.png" alt="Prompt Input remake" width="100%" /></a><br />
      <sub><b>Prompt Input</b> —— 模型选择、附件、发送动作与辅助说明</sub>
    </td>
  </tr>
</table>

更多内容在在线实验室：<https://lab.peyt.org/heroui/> —— 侧栏每个条目都可交互，右侧是令牌检查器（圆角、主色色相、投影、G3 曲率、动效）。

## 包

| 包 | 说明 |
|---|---|
| [`@peyt/heroui-pro-remake`](packages/react) | 源码优先的 remake 组件、示例、清单与实验室壳层 |
| [`@peyt/heroui-remake-lab`](apps/lab) | 独立研究实验室的 Vite 应用 |

## 快速开始

### 环境要求

- Node.js **22+**
- pnpm **12+**

### 安装与运行

```bash
pnpm install
pnpm dev
```

打开 <http://localhost:5178>。用侧栏浏览 Pro、Agent UI 与 HeroUI Base 条目；右上角切换明暗主题，右下角浮动的 **参数** 按钮打开令牌检查器。

### 构建与类型检查

```bash
pnpm typecheck
pnpm build
pnpm preview
```

## 仓库结构

```text
.
├── apps/
│   └── lab/                     # 独立 Vite 实验室
│       ├── public/
│       └── src/
├── packages/
│   └── react/                   # @peyt/heroui-pro-remake
│       ├── src/
│       │   ├── components/      # 69 个独立编写的 remake 组件
│       │   ├── lab/             # 实验室壳层、清单、画廊、示例
│       │   ├── lib/             # 主题 hook + ECharts 宿主
│       │   ├── styles/          # pro.css 与画廊样式
│       │   └── index.ts
│       └── package.json
├── deploy/                      # nginx + Cloudflare Tunnel 路径规则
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
├── README.md                    # English (primary)
├── README.zh-CN.md              # 简体中文
└── pnpm-workspace.yaml
```

## 从 Dashboard 自动同步

remake 从私有的 PEYT Studio Dashboard 中抽取，Dashboard 是上游工作副本。Dashboard 仓库里的 GitHub Actions 每次推送 `main` 时：

1. 检出 Dashboard 与本仓库；
2. 运行 `scripts/sync-from-dashboard.sh`；
3. 复制组件源码、实验室示例、清单、图表宿主与样式文件；
4. 只重写已知的 import 路径；
5. 在本仓库运行 `pnpm typecheck`；
6. 只有抽出的文件确实变化时才提交并推送。

以下文件**不会**被同步覆盖：`README.md`、`README.zh-CN.md`、`LICENSE`、`NOTICE`、`deploy/`、`scripts/`、`.github/`、`apps/lab`、`packages/react/src/lab/ProLab.tsx` 与 `packages/react/src/lib/theme.ts`。这些属于独立实验室或部署事项，在本仓库维护。

跨仓库写入使用专用 SSH deploy key（对本仓库有写权限），保存在 Dashboard 仓库的 `HEROUI_REMAKE_DEPLOY_KEY` secret 中。密钥可随时吊销，不影响 Dashboard。

## 研究笔记

实现方法始终一致：

1. 测量公开参考（尺寸、间距、字体、圆角、颜色、状态、动效）。
2. 用 React 19、TypeScript 与原生 CSS 重建。
3. 保持源码可检查；不使用编译后的 Pro bundle，也不复制 Pro 源码。
4. 用截图验证明暗主题、窄视口、浮层、悬停 / 按下状态与滚动行为。

令牌层在 `packages/react/src/styles/pro.css`，作用域为 `.pro-app` / `.pro-lab`。

## 免责声明

**请阅读完整的 [DISCLAIMER.md](DISCLAIMER.md)。** 下面的摘要不能替代它。

本项目为独立、非官方的个人学习项目，与 HeroUI 官方及其公司无任何隶属、授权、赞助或背书关系。
仓库不包含 HeroUI Pro 源码、私有包或付费资源；组件名称与公开设计规格仅用于学习、互操作与视觉对照。
HeroUI / HeroUI Pro 相关商标归其权利人所有，本项目不授予任何商标许可。**本项目仅限个人非商业学习，
禁止任何商业使用、转售、再许可、付费托管或纳入商业产品。** 若权利人认为内容需要删除或调整，请联系维护者，
我们会及时处理。本声明不构成法律意见，也不代表对法律状态的保证。

## 贡献

见 [`CONTRIBUTING.md`](CONTRIBUTING.md)。贡献仅按同样的非商业条款接受，且不得引入 HeroUI Pro 官方源码或私有资源。

## 安全

见 [`SECURITY.md`](SECURITY.md)。

## 许可

[PolyForm Noncommercial 1.0.0](LICENSE)。禁止商业使用。第三方依赖保留各自的许可。HeroUI 及其商标归其权利人所有。
