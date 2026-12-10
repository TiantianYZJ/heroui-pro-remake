// HeroUI Base 展廊目录（2026-12-10）：覆盖 @heroui/react v3 的全部 73 个组件。
// 与 Pro 清单分开：Base 是开源组件本身的展台，Pro 是按公开 Storybook 独立重写的组件。
// 每个条目只描述「是什么 / 展什么」，demo 实现在 base-demos.tsx。

export type BaseGroup = "输入与表单" | "集合与导航" | "浮层与菜单" | "状态与反馈" | "布局与展示";

export interface BaseComponent {
  slug: string;
  name: string;
  group: BaseGroup;
  description: string;
}

export const BASE_GROUPS: BaseGroup[] = ["输入与表单", "集合与导航", "浮层与菜单", "状态与反馈", "布局与展示"];

export const BASE_COMPONENTS: BaseComponent[] = [
  // 输入与表单（29）
  { slug: "autocomplete", name: "Autocomplete", group: "输入与表单", description: "可搜索的单项选择，弹层里带过滤输入框。" },
  { slug: "checkbox", name: "Checkbox", group: "输入与表单", description: "单个复选，支持选中、半选与禁用。" },
  { slug: "checkbox-group", name: "Checkbox Group", group: "输入与表单", description: "一组复选项，带组标签、描述与错误位。" },
  { slug: "color-area", name: "Color Area", group: "输入与表单", description: "二维颜色面板，拖动取饱和度与明度。" },
  { slug: "color-field", name: "Color Field", group: "输入与表单", description: "颜色值输入框，可带色块前缀。" },
  { slug: "color-picker", name: "Color Picker", group: "输入与表单", description: "色块触发器 + 弹层面板，组合颜色输入。" },
  { slug: "color-slider", name: "Color Slider", group: "输入与表单", description: "按色相或通道拖动的颜色滑杆。" },
  { slug: "combo-box", name: "Combo Box", group: "输入与表单", description: "输入即筛选的下拉选择，支持受控值。" },
  { slug: "date-field", name: "Date Field", group: "输入与表单", description: "分段式日期输入，无弹层日历。" },
  { slug: "date-picker", name: "Date Picker", group: "输入与表单", description: "日期输入 + 日历弹层的完整选择器。" },
  { slug: "date-range-picker", name: "Date Range Picker", group: "输入与表单", description: "起止日期输入 + 双月区间日历。" },
  { slug: "field-error", name: "Field Error", group: "输入与表单", description: "字段级错误文案，跟随校验状态显示。" },
  { slug: "fieldset", name: "Fieldset", group: "输入与表单", description: "带图例与动作区的字段分组容器。" },
  { slug: "form", name: "Form", group: "输入与表单", description: "原生表单语义容器，串起校验与提交。" },
  { slug: "input", name: "Input", group: "输入与表单", description: "基础单行输入，配合 TextField 使用。" },
  { slug: "input-group", name: "Input Group", group: "输入与表单", description: "输入框前后可挂前缀、后缀与动作。" },
  { slug: "input-otp", name: "Input OTP", group: "输入与表单", description: "分段式一次性验证码输入。" },
  { slug: "label", name: "Label", group: "输入与表单", description: "字段标签，自动关联同组控件。" },
  { slug: "number-field", name: "Number Field", group: "输入与表单", description: "数字输入 + 步进按钮，支持范围与格式。" },
  { slug: "radio-group", name: "Radio Group", group: "输入与表单", description: "单选组，支持横向/纵向排列。" },
  { slug: "search-field", name: "Search Field", group: "输入与表单", description: "搜索输入，带放大镜与清空按钮。" },
  { slug: "select", name: "Select", group: "输入与表单", description: "下拉单项选择，弹层内为 ListBox。" },
  { slug: "slider", name: "Slider", group: "输入与表单", description: "单值或区间滑杆，支持刻度与输出值。" },
  { slug: "switch", name: "Switch", group: "输入与表单", description: "开关，立即表达开/关状态。" },
  { slug: "text-area", name: "Text Area", group: "输入与表单", description: "多行文本输入，可自动增高。" },
  { slug: "text-field", name: "Text Field", group: "输入与表单", description: "文本字段容器，组合 Label/Input/错误。" },
  { slug: "time-field", name: "Time Field", group: "输入与表单", description: "分段式时间输入，随时区与格式。" },
  { slug: "toggle-button", name: "Toggle Button", group: "输入与表单", description: "可保持按下状态的按钮。" },
  { slug: "toggle-button-group", name: "Toggle Button Group", group: "输入与表单", description: "一组互斥或多选的切换按钮。" },

  // 集合与导航（10）
  { slug: "accordion", name: "Accordion", group: "集合与导航", description: "可展开/收起的折叠面板组。" },
  { slug: "breadcrumbs", name: "Breadcrumbs", group: "集合与导航", description: "层级路径导航，末项为当前页。" },
  { slug: "disclosure", name: "Disclosure", group: "集合与导航", description: "单个可折叠区块，触发器可自定义。" },
  { slug: "disclosure-group", name: "Disclosure Group", group: "集合与导航", description: "多个 Disclosure 的分组与展开控制。" },
  { slug: "list-box", name: "List Box", group: "集合与导航", description: "可键盘导航的选项列表，Select 的弹层核心。" },
  { slug: "pagination", name: "Pagination", group: "集合与导航", description: "页码、上一页/下一页与省略号。" },
  { slug: "table", name: "Table", group: "集合与导航", description: "语义化数据表格，支持表头、行与单元格。" },
  { slug: "tabs", name: "Tabs", group: "集合与导航", description: "标签页切换，面板与标签自动关联。" },
  { slug: "tag-group", name: "Tag Group", group: "集合与导航", description: "可聚焦、可选择的标签集合。" },
  { slug: "toolbar", name: "Toolbar", group: "集合与导航", description: "把一组操作收进可键盘导航的工具条。" },

  // 浮层与菜单（8）
  { slug: "alert-dialog", name: "Alert Dialog", group: "浮层与菜单", description: "需要确认的危险操作对话框。" },
  { slug: "drawer", name: "Drawer", group: "浮层与菜单", description: "从边缘滑出的抽屉容器。" },
  { slug: "dropdown", name: "Dropdown", group: "浮层与菜单", description: "触发器 + 菜单弹层。" },
  { slug: "modal", name: "Modal", group: "浮层与菜单", description: "居中模态框，带遮罩与焦点管理。" },
  { slug: "popover", name: "Popover", group: "浮层与菜单", description: "锚定触发器的轻量浮层。" },
  { slug: "sheet", name: "Sheet", group: "浮层与菜单", description: "移动端风格的底部/侧边面板。" },
  { slug: "toast", name: "Toast", group: "浮层与菜单", description: "短暂的操作结果提示队列。" },
  { slug: "tooltip", name: "Tooltip", group: "浮层与菜单", description: "悬停/聚焦时出现的说明气泡。" },

  // 状态与反馈（8）
  { slug: "alert", name: "Alert", group: "状态与反馈", description: "页内提示条，支持状态与标题。" },
  { slug: "badge", name: "Badge", group: "状态与反馈", description: "附着在元素角上的计数/状态标记。" },
  { slug: "chip", name: "Chip", group: "状态与反馈", description: "紧凑的状态、标签或筛选胶囊。" },
  { slug: "meter", name: "Meter", group: "状态与反馈", description: "带上下文的度量条，区别于进度。" },
  { slug: "progress-bar", name: "Progress Bar", group: "状态与反馈", description: "水平进度，支持不确定状态。" },
  { slug: "progress-circle", name: "Progress Circle", group: "状态与反馈", description: "环形进度，可嵌中心数值。" },
  { slug: "skeleton", name: "Skeleton", group: "状态与反馈", description: "加载占位块，保持布局稳定。" },
  { slug: "spinner", name: "Spinner", group: "状态与反馈", description: "旋转加载指示，带尺寸与颜色。" },

  // 布局与展示（18）
  { slug: "avatar", name: "Avatar", group: "布局与展示", description: "头像，支持图片、首字母与占位。" },
  { slug: "avatar-group", name: "Avatar Group", group: "布局与展示", description: "重叠头像组，可显示剩余数量。" },
  { slug: "button", name: "Button", group: "布局与展示", description: "按钮，覆盖主要/次要/幽灵/危险等变体。" },
  { slug: "button-group", name: "Button Group", group: "布局与展示", description: "紧邻按钮组，共享边框与尺寸。" },
  { slug: "calendar", name: "Calendar", group: "布局与展示", description: "月历网格，支持选择、禁用与年选择。" },
  { slug: "card", name: "Card", group: "布局与展示", description: "内容卡片，组合标题、正文与动作。" },
  { slug: "close-button", name: "Close Button", group: "布局与展示", description: "标准关闭按钮，供弹层/提示复用。" },
  { slug: "color-swatch", name: "Color Swatch", group: "布局与展示", description: "纯色块展示，可作为颜色选择触发器。" },
  { slug: "color-swatch-picker", name: "Color Swatch Picker", group: "布局与展示", description: "一组预设色块，支持键盘选择。" },
  { slug: "description", name: "Description", group: "布局与展示", description: "字段说明文字，关联同组控件。" },
  { slug: "error-message", name: "Error Message", group: "布局与展示", description: "表单/区块级错误说明。" },
  { slug: "kbd", name: "Kbd", group: "布局与展示", description: "键盘按键样式，支持组合键。" },
  { slug: "link", name: "Link", group: "布局与展示", description: "文本链接，带下划线与外部跳转样式。" },
  { slug: "range-calendar", name: "Range Calendar", group: "布局与展示", description: "起止日期区间日历。" },
  { slug: "scroll-shadow", name: "Scroll Shadow", group: "布局与展示", description: "滚动边缘渐隐，提示还有内容。" },
  { slug: "separator", name: "Separator", group: "布局与展示", description: "水平/垂直分隔线。" },
  { slug: "surface", name: "Surface", group: "布局与展示", description: "站点表面容器，提供三级表面变体。" },
  { slug: "typography", name: "Typography", group: "布局与展示", description: "标题、段落、代码与富文本排版原语。" },
];

export const BASE_TOTAL = BASE_COMPONENTS.length;

/** 分组后的目录，供侧栏渲染。 */
export const BASE_GROUPED = BASE_GROUPS.map((group) => ({
  group,
  items: BASE_COMPONENTS.filter((c) => c.group === group),
}));

export function baseComponent(slug: string): BaseComponent | undefined {
  return BASE_COMPONENTS.find((c) => c.slug === slug);
}

export function baseName(slug: string): string {
  return baseComponent(slug)?.name ?? slug;
}