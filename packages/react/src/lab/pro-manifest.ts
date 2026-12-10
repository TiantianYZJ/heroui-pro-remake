// HeroUI Pro 复刻清单（2026-12-04）：以公开 Storybook 的 69 个 Pro 组件为目录。
// status=ready 的组件可在 /pro/<slug> 查看；planned 只占位，按批次推进。
// 这里只存「目录与进度」，不放任何 Pro 源码/样式；实现全部在 pro/components 下独立重写。

export type ProGroup =
  | "Charts"
  | "Data Display"
  | "AI"
  | "Feedback"
  | "Forms"
  | "Layout"
  | "Navigation"
  | "Overlays";

export interface ProComponent {
  slug: string;
  name: string;
  group: ProGroup;
  status: "ready" | "planned";
}

export const PRO_GROUPS: ProGroup[] = [
  "Charts",
  "Data Display",
  "AI",
  "Feedback",
  "Forms",
  "Layout",
  "Navigation",
  "Overlays",
];

/** 全量目录；ready 首批 = KPI 家族 + EmptyState。 */
export const PRO_COMPONENTS: ProComponent[] = [
  // Charts
  { slug: "area-chart", name: "Area Chart", group: "Charts", status: "ready" },
  { slug: "bar-chart", name: "Bar Chart", group: "Charts", status: "ready" },
  { slug: "chart-tooltip", name: "Chart Tooltip", group: "Charts", status: "ready" },
  { slug: "composed-chart", name: "Composed Chart", group: "Charts", status: "ready" },
  { slug: "line-chart", name: "Line Chart", group: "Charts", status: "ready" },
  { slug: "pie-chart", name: "Pie Chart", group: "Charts", status: "ready" },
  { slug: "radar-chart", name: "Radar Chart", group: "Charts", status: "ready" },
  { slug: "radial-chart", name: "Radial Chart", group: "Charts", status: "ready" },

  // Data Display
  { slug: "action-bar", name: "Action Bar", group: "Data Display", status: "ready" },
  { slug: "agenda", name: "Agenda", group: "Data Display", status: "ready" },
  { slug: "carousel", name: "Carousel", group: "Data Display", status: "ready" },
  { slug: "data-grid", name: "Data Grid", group: "Data Display", status: "ready" },
  { slug: "empty-state", name: "Empty State", group: "Data Display", status: "ready" },
  { slug: "file-tree", name: "File Tree", group: "Data Display", status: "ready" },
  { slug: "floating-toc", name: "Floating TOC", group: "Data Display", status: "ready" },
  { slug: "holo-card", name: "Holo Card", group: "Data Display", status: "ready" },
  { slug: "hover-card", name: "Hover Card", group: "Data Display", status: "ready" },
  { slug: "item-card", name: "Item Card", group: "Data Display", status: "ready" },
  { slug: "item-card-group", name: "Item Card Group", group: "Data Display", status: "ready" },
  { slug: "kanban", name: "Kanban", group: "Data Display", status: "ready" },
  { slug: "kpi", name: "KPI", group: "Data Display", status: "ready" },
  { slug: "kpi-group", name: "KPI Group", group: "Data Display", status: "ready" },
  { slug: "list-view", name: "List View", group: "Data Display", status: "ready" },
  { slug: "map", name: "Map", group: "Data Display", status: "ready" },
  { slug: "timeline", name: "Timeline", group: "Data Display", status: "ready" },
  { slug: "widget", name: "Widget", group: "Data Display", status: "ready" },

  // AI
  { slug: "approval-card", name: "Approval Card", group: "AI", status: "ready" },
  { slug: "chain-of-thought", name: "Chain Of Thought", group: "AI", status: "ready" },
  { slug: "chat-attachment", name: "Chat Attachment", group: "AI", status: "ready" },
  { slug: "chat-conversation", name: "Chat Conversation", group: "AI", status: "ready" },
  { slug: "chat-list-view", name: "Chat List View", group: "AI", status: "ready" },
  { slug: "chat-loader", name: "Chat Loader", group: "AI", status: "ready" },
  { slug: "chat-message", name: "Chat Message", group: "AI", status: "ready" },
  { slug: "chat-message-actions", name: "Chat Message Actions", group: "AI", status: "ready" },
  { slug: "chat-source", name: "Chat Source", group: "AI", status: "ready" },
  { slug: "chat-tool", name: "Chat Tool", group: "AI", status: "ready" },
  { slug: "code-block", name: "Code Block", group: "AI", status: "ready" },
  { slug: "loader", name: "Loader", group: "AI", status: "ready" },
  { slug: "markdown", name: "Markdown", group: "AI", status: "ready" },
  { slug: "model-selector", name: "Model Selector", group: "AI", status: "ready" },
  { slug: "prompt-input", name: "Prompt Input", group: "AI", status: "ready" },
  { slug: "prompt-suggestion", name: "Prompt Suggestion", group: "AI", status: "ready" },
  { slug: "reasoning", name: "Reasoning", group: "AI", status: "ready" },
  { slug: "text-shimmer", name: "Text Shimmer", group: "AI", status: "ready" },

  // Feedback
  { slug: "emoji-reaction-button", name: "Emoji Reaction Button", group: "Feedback", status: "ready" },
  { slug: "number-value", name: "Number Value", group: "Feedback", status: "ready" },
  { slug: "pressable-feedback", name: "Pressable Feedback", group: "Feedback", status: "ready" },
  { slug: "rating", name: "Rating", group: "Feedback", status: "ready" },
  { slug: "trend-chip", name: "Trend Chip", group: "Feedback", status: "ready" },

  // Forms
  { slug: "cell-color-picker", name: "Cell Color Picker", group: "Forms", status: "ready" },
  { slug: "cell-select", name: "Cell Select", group: "Forms", status: "ready" },
  { slug: "cell-slider", name: "Cell Slider", group: "Forms", status: "ready" },
  { slug: "cell-switch", name: "Cell Switch", group: "Forms", status: "ready" },
  { slug: "checkbox-button-group", name: "Checkbox Button Group", group: "Forms", status: "ready" },
  { slug: "drop-zone", name: "Drop Zone", group: "Forms", status: "ready" },
  { slug: "inline-select", name: "Inline Select", group: "Forms", status: "ready" },
  { slug: "native-select", name: "Native Select", group: "Forms", status: "ready" },
  { slug: "number-stepper", name: "Number Stepper", group: "Forms", status: "ready" },
  { slug: "radio-button-group", name: "Radio Button Group", group: "Forms", status: "ready" },
  { slug: "rich-text-editor", name: "Rich Text Editor", group: "Forms", status: "ready" },
  { slug: "resizable", name: "Resizable", group: "Forms", status: "ready" },

  // Layout
  { slug: "app-layout", name: "App Layout", group: "Layout", status: "ready" },

  // Navigation
  { slug: "navbar", name: "Navbar", group: "Navigation", status: "ready" },
  { slug: "segment", name: "Segment", group: "Navigation", status: "ready" },
  { slug: "sidebar", name: "Sidebar", group: "Navigation", status: "ready" },
  { slug: "stepper", name: "Stepper", group: "Navigation", status: "ready" },

  // Overlays
  { slug: "command", name: "Command", group: "Overlays", status: "ready" },
  { slug: "context-menu", name: "Context Menu", group: "Overlays", status: "ready" },
  { slug: "emoji-picker", name: "Emoji Picker", group: "Overlays", status: "ready" },
];

export const READY_COUNT = PRO_COMPONENTS.filter((c) => c.status === "ready").length;
export const PRO_TOTAL = PRO_COMPONENTS.length;

/** 组件中文名（站内展示用；slug/英文名保留给 Storybook 对照与搜索）。 */
export const PRO_NAMES: Record<string, string> = {
  "area-chart": "面积图",
  "bar-chart": "柱状图",
  "chart-tooltip": "图表提示",
  "composed-chart": "组合图",
  "line-chart": "折线图",
  "pie-chart": "饼图",
  "radar-chart": "雷达图",
  "radial-chart": "径向图",
  "action-bar": "操作条",
  agenda: "日程",
  carousel: "轮播",
  "data-grid": "数据表格",
  "empty-state": "空状态",
  "file-tree": "文件树",
  "floating-toc": "浮动目录",
  "holo-card": "全息卡片",
  "hover-card": "悬停卡片",
  "item-card": "列表卡片",
  "item-card-group": "卡片组",
  kanban: "看板",
  kpi: "指标卡",
  "kpi-group": "指标组",
  "list-view": "列表视图",
  map: "地图",
  timeline: "时间线",
  widget: "数据容器",
  "approval-card": "审批卡",
  "chain-of-thought": "思维链",
  "chat-attachment": "聊天附件",
  "chat-conversation": "聊天会话",
  "chat-list-view": "会话列表",
  "chat-loader": "聊天加载",
  "chat-message": "聊天消息",
  "chat-message-actions": "消息操作",
  "chat-source": "引用来源",
  "chat-tool": "工具调用",
  "code-block": "代码块",
  loader: "加载指示",
  markdown: "Markdown 渲染",
  "model-selector": "模型选择器",
  "prompt-input": "提示输入框",
  "prompt-suggestion": "提示建议",
  reasoning: "推理块",
  "text-shimmer": "微光文字",
  "emoji-reaction-button": "表情回应按钮",
  "number-value": "数字显示",
  "pressable-feedback": "按压反馈",
  rating: "评分",
  "trend-chip": "趋势徽标",
  "cell-color-picker": "颜色单元格",
  "cell-select": "选择单元格",
  "cell-slider": "滑杆单元格",
  "cell-switch": "开关单元格",
  "checkbox-button-group": "复选按钮组",
  "drop-zone": "拖放上传",
  "inline-select": "行内选择",
  "native-select": "原生选择",
  "number-stepper": "数字步进器",
  "radio-button-group": "单选按钮组",
  "rich-text-editor": "富文本编辑器",
  resizable: "可调整面板",
  "app-layout": "应用布局",
  navbar: "导航栏",
  segment: "分段控件",
  sidebar: "侧栏",
  stepper: "步骤条",
  command: "命令面板",
  "context-menu": "右键菜单",
  "emoji-picker": "表情选择器",
};

export const PRO_GROUP_LABELS: Record<ProGroup, string> = {
  Charts: "图表",
  "Data Display": "数据展示",
  AI: "AI 组件",
  Feedback: "反馈",
  Forms: "表单",
  Layout: "布局",
  Navigation: "导航",
  Overlays: "浮层",
};

export function proName(c: { slug: string; name: string }): string {
  return PRO_NAMES[c.slug] ?? c.name;
}

export function proGroupName(group: ProGroup): string {
  return PRO_GROUP_LABELS[group];
}