// Pro 复刻实验室页面（Batch 1）：只放示例，不接站内数据。
// 数值/文案对齐公开 Storybook 的 KPI、KPI Group、TrendChip、NumberValue、EmptyState 示例。
import { Link } from "react-router-dom";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowChevronRight,
  Bell,
  ChartLine as GravityChartLine,
  ChartLinePoints,
  CircleDollar,
  CirclePlus,
  EllipsisVertical,
  FolderOpen as GravityFolderOpen,
  File,
  Folder,
  Globe,
  Moon,
  Persons,
  Shield,
  Signal,
  TriangleExclamation,
} from "@gravity-ui/icons";
import {
  ProEmptyState,
  ProKpi,
  ProKpiGroup,
  ProNumberValue,
  ProTrendChip,
} from "../components/pro-kpi";
import { ProItemCard, ProItemCardGroup, ProSwitch } from "../components/pro-item-card";
import { ProSegment } from "../components/pro-segment";
import { ProBadge, ProTimeline } from "../components/pro-timeline";
import { ProWidget } from "../components/pro-widget";
import { ProStepper } from "../components/pro-stepper";
import { ProCommand } from "../components/pro-command";
import { ProRating, ProTextShimmer } from "../components/pro-rating";
import { ProCellSelect, ProCellSlider, ProCellSwitch } from "../components/pro-cells";
import { ProCellColorPicker } from "../components/pro-cell-color-picker";
import { ProListView } from "../components/pro-list-view";
import { ProActionBar } from "../components/pro-action-bar";
import { ProApprovalCard } from "../components/pro-approval-card";
import { ProInlineSelect } from "../components/pro-inline-select";
import { ProNativeSelect } from "../components/pro-native-select";
import { ProChatMessage } from "../components/pro-chat-message";
import { ProModelComposer, PRO_MODELS } from "../components/pro-model-selector";
import { ProChatListView, type ProChatSummary } from "../components/pro-chat-list-view";
import { ProChatConversation } from "../components/pro-chat-conversation";
import { ProPromptInput } from "../components/pro-prompt-input";
import { ProMarkdown } from "../components/pro-markdown";
import { ProHoverCard, ProHoverProfile } from "../components/pro-hover-card";
import {
  ProAreaChart,
  ProBarChart,
  ProChartTooltip,
  ProComposedChart,
  ProLineChart,
  ProPieChart,
  ProRadialChart,
  ProRadarChart,
} from "../components/pro-charts";
import { ProEmojiReaction } from "../components/pro-emoji-reaction";
import { ProPromptSuggestion } from "../components/pro-prompt-suggestion";
import { ProChatLoader } from "../components/pro-chat-loader";
import { ProChatSource } from "../components/pro-chat-source";
import { ProReasoning } from "../components/pro-reasoning";
import { ProChatTool } from "../components/pro-chat-tool";
import { ProChatMessageActions } from "../components/pro-chat-message-actions";
import { ProPressable } from "../components/pro-pressable";
import { ProNumberStepper } from "../components/pro-number-stepper";
import { ProChatAttachment } from "../components/pro-chat-attachment";
import { ProCodeBlock } from "../components/pro-code-block";
import { ProChoiceGroup } from "../components/pro-choice-group";
import { ProAgendaPage } from "../components/pro-agenda";
import { ProCarouselPage } from "../components/pro-carousel";
import { ProDataGridPage } from "../components/pro-data-grid";
import { ProFileTreePage } from "../components/pro-file-tree";
import { ProFloatingTocPage } from "../components/pro-floating-toc";
import { ProHoloCardPage } from "../components/pro-holo-card";
import { ProKanbanPage } from "../components/pro-kanban";
import { ProMapPage } from "../components/pro-map";
import { ProChainOfThoughtPage } from "../components/pro-chain-of-thought";
import { ProLoaderPage } from "../components/pro-loader";
import { ProDropZonePage } from "../components/pro-drop-zone";
import { ProRichTextEditorPage } from "../components/pro-rich-text-editor";
import { ProResizablePage } from "../components/pro-resizable";
import { ProAppLayoutPage } from "../components/pro-app-layout";
import { ProNavbarPage } from "../components/pro-navbar";
import { ProSidebarPage } from "../components/pro-sidebar";
import { ProContextMenuPage } from "../components/pro-context-menu";
import { ProEmojiPickerPage } from "../components/pro-emoji-picker";
import { PRO_COMPONENTS, PRO_GROUPS, PRO_GROUP_LABELS, PRO_TOTAL, READY_COUNT, proName, type ProGroup } from "./pro-manifest";
import { AGENT_READY, AGENT_TOTAL, AGENT_CATEGORIES } from "./agent-manifest";
import { BASE_GROUPED, BASE_TOTAL } from "./base-manifest";

function PageHead({
  title,
  description,
  tag,
}: {
  title: string;
  description: string;
  tag: string;
}) {
  return (
    <header className="pro-page-head">
      <div className="pro-page-head__meta">
        <span className="pro-page-head__tag">{tag}</span>
        <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
      </div>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}

function Section({
  title,
  note,
  children,
  plain = false,
}: {
  title: string;
  note?: string;
  children: ReactNode;
  plain?: boolean;
}) {
  return (
    <section className="pro-section">
      <div className="pro-section__head">
        <h2>{title}</h2>
        {note !== undefined && <span>{note}</span>}
      </div>
      <div className={plain ? "pro-demo pro-demo--plain" : "pro-demo"}>{children}</div>
    </section>
  );
}

const revenueSeries = [18, 24, 21, 32, 28, 35, 31, 42, 38, 47, 44, 52, 49, 58, 55, 63];
const balanceSeries = [62, 58, 60, 55, 57, 52, 50, 48, 46, 47, 43, 41, 39, 40, 36, 34];
const usersSeries = [22, 28, 26, 34, 31, 39, 37, 44, 41, 48, 45, 51, 49, 56, 54, 61];

export function ProOverview() {
  return (
    <div className="docs-page">
      <header className="docs-head">
        <div className="docs-eyebrow">
          <span>HeroUI Pro Remake</span>
          <span className="docs-eyebrow__sep">/</span>
          <span>组件实验室</span>
        </div>
        <h1 className="docs-title">组件实验室</h1>
        <p className="docs-desc">
          公开 Storybook 目录、独立重写的 Pro 组件、Agent UI 示例与 HeroUI Base 全量展台。
          左侧目录树按组件分类展开，右侧为可交互预览。
        </p>
        <div className="docs-meta">
          <span className="docs-meta__item"><strong>{PRO_TOTAL}</strong> Pro 组件</span>
          <span className="docs-meta__item"><strong>{AGENT_TOTAL}</strong> Agent / 模板</span>
          <span className="docs-meta__item"><strong>{73}</strong> Base 组件</span>
          <span className="docs-meta__item"><span className="docs-meta__dot" aria-hidden="true" />全部可交互</span>
        </div>
      </header>

      <div className="lab-index">
        <Link to="/pro/kpi" className="lab-index__card">
          <div className="lab-index__top">
            <span className="lab-index__label">Pro 组件</span>
            <span className="lab-index__count">{PRO_TOTAL}</span>
          </div>
          <strong>按公开 Storybook 重写的 Pro 组件</strong>
          <p>图表、数据展示、AI、反馈、表单、布局、导航与浮层。</p>
          <div className="lab-index__groups">
            {PRO_GROUPS.map((group) => (
              <span key={group}>
                {PRO_GROUP_LABELS[group]} <em>{PRO_COMPONENTS.filter((item) => item.group === group).length}</em>
              </span>
            ))}
          </div>
        </Link>

        <Link to="/pro/agent/form-elements/complete-form" className="lab-index__card">
          <div className="lab-index__top">
            <span className="lab-index__label">Agent UI</span>
            <span className="lab-index__count">{AGENT_TOTAL}</span>
          </div>
          <strong>表单、展示、数据可视化与整页模板</strong>
          <p>126 个 Agent UI story，加上导出抽屉 6 态与 7 个模板。</p>
          <div className="lab-index__groups">
            {AGENT_CATEGORIES.map((category) => (
              <span key={category.slug}>
                {category.name} <em>{category.stories.length}</em>
              </span>
            ))}
          </div>
        </Link>

        <Link to="/pro/base" className="lab-index__card">
          <div className="lab-index__top">
            <span className="lab-index__label">HeroUI Base</span>
            <span className="lab-index__count">{BASE_TOTAL}</span>
          </div>
          <strong>开源 HeroUI v3 全量组件</strong>
          <p>输入与表单、集合与导航、浮层、状态反馈、布局与展示。</p>
          <div className="lab-index__groups">
            {BASE_GROUPED.map((group) => (
              <span key={group.group}>
                {group.group} <em>{group.items.length}</em>
              </span>
            ))}
          </div>
        </Link>
      </div>

      <section className="docs-section">
        <div className="docs-section__head">
          <h2>快速入口</h2>
          <span className="docs-section__note">常用组件</span>
        </div>
        <div className="docs-related">
          <Link to="/pro/kpi" className="docs-related__item"><span>指标卡 KPI</span><span>打开</span></Link>
          <Link to="/pro/agent/data-visualization/line-chart" className="docs-related__item"><span>Line Chart</span><span>打开</span></Link>
          <Link to="/pro/agent/form-elements/complete-form" className="docs-related__item"><span>Complete Form</span><span>打开</span></Link>
          <Link to="/pro/base/select" className="docs-related__item"><span>Select</span><span>打开</span></Link>
          <Link to="/pro/base/calendar" className="docs-related__item"><span>Calendar</span><span>打开</span></Link>
          <Link to="/pro/agent/templates/dashboard" className="docs-related__item"><span>Dashboard 模板</span><span>打开</span></Link>
        </div>
      </section>
    </div>
  );
}

export function ProKpiPage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="数据展示"
        title="指标卡 KPI"
        description="指标卡：标题、数值、趋势 chip；可选图标、进度、操作、页脚与底部/内联图表。卡内距 16、间距 12、圆角 16，数值 24·600，图表 80 高。"
      />
      <Section title="默认" note="标题 + 数值 + 趋势">
        <div className="pro-demo-grid">
          <ProKpi
            label="总收入"
            value={<ProNumberValue value={228451} currency="USD" />}
            trend="+3.3%"
            trendDirection="up"
          />
          <ProKpi
            label="客户 B（BAL）"
            value={<ProNumberValue value={49.33} currency="USD" />}
            trend="-1.9%"
            trendDirection="down"
          />
        </div>
      </Section>
      <Section title="带图标" note="32px 软色图标位">
        <div className="pro-demo-grid">
          <ProKpi
            label="总用户"
            icon={<Persons width={16} height={16} aria-hidden="true" />}
            iconTone="success"
            value={<ProNumberValue value={5400} />}
            trend="+33%"
            trendDirection="up"
          />
          <ProKpi
            label="总销售额"
            icon={<CircleDollar width={16} height={16} aria-hidden="true" />}
            iconTone="warning"
            value={<ProNumberValue value={15400} currency="USD" />}
            trend="0.0%"
            trendDirection="neutral"
          />
          <ProKpi
            label="净利润"
            icon={<GravityChartLine width={16} height={16} aria-hidden="true" />}
            iconTone="danger"
            value={<ProNumberValue value={10400} currency="USD" />}
            trend="-3.3%"
            trendDirection="down"
          />
        </div>
      </Section>
      <Section title="底部图表" note="80px 渐变面积图，入场裁切">
        <div className="pro-demo-grid">
          <ProKpi
            label="总收入"
            value={<ProNumberValue value={228451} currency="USD" />}
            trend="+3.3%"
            trendDirection="up"
            chart={revenueSeries}
            chartTone="success"
          />
          <ProKpi
            label="客户 B（BAL）"
            value={<ProNumberValue value={49.33} currency="USD" />}
            trend="-1.9%"
            trendDirection="down"
            chart={balanceSeries}
            chartTone="danger"
          />
        </div>
      </Section>
      <Section title="进度 / 操作 / 页脚" note="进度条 / 更多操作 / 页脚">
        <div className="pro-demo-grid">
          <ProKpi
            label="活跃用户"
            icon={<ChartLinePoints width={16} height={16} aria-hidden="true" />}
            iconTone="success"
            value={<ProNumberValue value={100000} locale="zh-CN" compact />}
            trend="10.9%"
            trendDirection="up"
            progress={72}
            footer="过去 30 天 · 目标 140,000"
          />
          <ProKpi
            label="待处理问题"
            icon={<TriangleExclamation width={16} height={16} aria-hidden="true" />}
            iconTone="warning"
            value={<ProNumberValue value={12} />}
            trend="-4"
            trendDirection="down"
            trendTone="success"
            actions={
              <button type="button" aria-label="指标操作">
                <EllipsisVertical width={16} height={16} aria-hidden="true" />
              </button>
            }
            footer="其中 2 个需要本周处理"
          />
        </div>
      </Section>
      <Section title="内联图表" note="数值右侧 140×48 图表">
        <div className="pro-demo-grid">
          <ProKpi
            label="每分钟请求"
            value={<ProNumberValue value={18420} />}
            trend="+8.2%"
            trendDirection="up"
            chart={usersSeries}
            chartInline
            chartTone="primary"
          />
        </div>
      </Section>
    </div>
  );
}

export function ProKpiGroupPage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="数据展示"
        title="指标组 KPI Group"
        description="KPI 的排列容器：整组一张卡（白底 + 阴影 + radius 16），组内卡片之间 1px 分隔线；横向等分 / 纵向 220 宽单列。"
      />
      <Section title="水平" note="flex 等分 · 1px 竖分隔线">
        <ProKpiGroup layout="horizontal">
          <ProKpi label="总收入" value={<ProNumberValue value={228451} currency="USD" />} trend="+3.3%" trendDirection="up" />
          <ProKpi label="总销售额" value={<ProNumberValue value={15400} currency="USD" />} trend="0.0%" trendDirection="neutral" />
          <ProKpi label="净利润" value={<ProNumberValue value={10400} currency="USD" />} trend="-3.3%" trendDirection="down" />
        </ProKpiGroup>
      </Section>
      <Section title="纵向" note="220px 宽单列 · 1px 横分隔线">
        <ProKpiGroup layout="vertical">
          <ProKpi label="总收入" value={<ProNumberValue value={228451} currency="USD" />} trend="+3.3%" trendDirection="up" />
          <ProKpi label="总销售额" value={<ProNumberValue value={15400} currency="USD" />} trend="0.0%" trendDirection="neutral" />
          <ProKpi label="净利润" value={<ProNumberValue value={10400} currency="USD" />} trend="-3.3%" trendDirection="down" />
        </ProKpiGroup>
      </Section>
    </div>
  );
}

export function ProTrendChipPage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="反馈"
        title="趋势徽标 Trend Chip"
        description="趋势小胶囊：20/24/28 高、12/12/14 字号、软色底 + 箭头（12/14/16）；中性值不带箭头。"
      />
      <Section title="色调" note="up / down / neutral">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <ProTrendChip value="+3.3%" direction="up" />
          <ProTrendChip value="-1.9%" direction="down" />
          <ProTrendChip value="0.0%" direction="neutral" />
          <ProTrendChip value="+12.4%" direction="up" tone="primary" />
          <ProTrendChip value="-8.1%" direction="down" tone="warning" />
        </div>
      </Section>
      <Section title="尺寸" note="sm 20 / md 24 / lg 28">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <ProTrendChip value="+3.3%" direction="up" size="sm" />
          <ProTrendChip value="+3.3%" direction="up" size="md" />
          <ProTrendChip value="+3.3%" direction="up" size="lg" />
          <ProTrendChip value="-1.9%" direction="down" size="md" />
          <ProTrendChip value="-1.9%" direction="down" size="lg" />
        </div>
      </Section>
    </div>
  );
}

export function ProNumberValuePage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="反馈"
        title="数字显示 Number Value"
        description="Intl 本地化数字：货币、百分比、紧凑写法；挂载/改值 600ms 数字滚动，tabular-nums 防跳动。"
      />
      <Section title="格式" note="en-US / zh-CN">
        <div style={{ display: "grid", gap: 14 }}>
          <div><ProNumberValue value={228451} currency="USD" /></div>
          <div><ProNumberValue value={0.994} percent /></div>
          <div><ProNumberValue value={100000} locale="zh-CN" compact /></div>
          <div><ProNumberValue value={5400} /></div>
        </div>
      </Section>
      <Section title="无动画" note="animate=false">
        <div><ProNumberValue value={228451} currency="USD" animate={false} /></div>
      </Section>
    </div>
  );
}

export function ProEmptyStatePage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="数据展示"
        title="空状态 Empty State"
        description="空态：48px 软色圆形图标、16·600 标题、14 muted 描述、底部动作；支持默认 / 虚线描边 / 次级底色与三种尺寸。"
      />
      <Section title="默认" note="页面底色 · 居中">
        <ProEmptyState
          icon={<GravityFolderOpen width={20} height={20} aria-hidden="true" />}
          title="还没有项目"
          description="你还没有创建任何项目，先建一个试试。"
          actions={
            <>
              <button type="button" className="pro-button pro-button--primary">新建项目</button>
              <button type="button" className="pro-button pro-button--outline">导入项目</button>
            </>
          }
        />
      </Section>
      <Section title="描边 / 卡片底" note="虚线描边 / 次级底色">
        <div className="pro-demo-grid">
          <ProEmptyState
            variant="outline"
            icon={<CirclePlus width={20} height={20} aria-hidden="true" />}
            title="还没有集成"
            description="连接一个服务，开始同步数据。"
            actions={<button type="button" className="pro-button pro-button--outline">添加集成</button>}
          />
          <ProEmptyState
            variant="background"
            icon={<Persons width={20} height={20} aria-hidden="true" />}
            title="还没有成员"
            description="邀请同事一起协作。"
            actions={<button type="button" className="pro-button pro-button--primary">邀请成员</button>}
          />
        </div>
      </Section>
      <Section title="尺寸" note="sm / md / lg">
        <div style={{ display: "grid", gap: 12 }}>
          <ProEmptyState
            size="sm"
            icon={<GravityFolderOpen width={16} height={16} aria-hidden="true" />}
            title="小"
            description="较窄面板里的空态。"
            actions={<button type="button" className="pro-button pro-button--outline pro-button--sm">新建项目</button>}
          />
          <ProEmptyState
            size="md"
            icon={<GravityFolderOpen width={20} height={20} aria-hidden="true" />}
            title="中"
            description="默认尺寸。"
            actions={<button type="button" className="pro-button pro-button--outline">新建项目</button>}
          />
          <ProEmptyState
            size="lg"
            icon={<GravityFolderOpen width={24} height={24} aria-hidden="true" />}
            title="大"
            description="整页空态，留白更多。"
            actions={<button type="button" className="pro-button pro-button--outline pro-button--lg">新建项目</button>}
          />
        </div>
      </Section>
    </div>
  );
}

export function ProItemCardPage() {
  const [notify, setNotify] = useState(true);
  const [wifi, setWifi] = useState(false);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="数据展示"
        title="列表卡片 Item Card"
        description="列表卡片：36px 图标、14·500 标题、12 muted 描述、右侧动作。卡内距 12/16、圆角 16；支持可点击、开关与自定义动作。"
      />
      <Section title="默认" note="图标 + 标题 + 描述 + 动作">
        <div className="pro-item-stack">
          <ProItemCard
            icon={<Globe width={16} height={16} aria-hidden="true" />}
            title="语言"
            description="选择你偏好的语言"
            action={
              <button type="button" className="pro-button pro-button--outline pro-button--sm">
                英语
                <ArrowChevronRight width={14} height={14} aria-hidden="true" />
              </button>
            }
          />
        </div>
      </Section>
      <Section title="带开关" note="右侧开关 · 150ms 过渡">
        <div className="pro-item-stack">
          <ProItemCard
            icon={<Bell width={16} height={16} aria-hidden="true" />}
            title="通知"
            description="节点探测失败时提醒你"
            action={<ProSwitch checked={notify} onChange={setNotify} label="通知" />}
          />
          <ProItemCard
            icon={<WifiIcon />}
            title="自动连接"
            description="有 Wi-Fi 时自动使用"
            action={<ProSwitch checked={wifi} onChange={setWifi} label="Auto-connect" />}
          />
        </div>
      </Section>
      <Section title="变体" note="default / secondary / tertiary / outline / transparent">
        <div className="pro-item-stack">
          {(
            [
              ["default", "Default", "Surface background with shadow"],
              ["secondary", "Secondary", "Secondary surface, no shadow"],
              ["tertiary", "Tertiary", "Tertiary surface, no shadow"],
              ["outline", "Outline", "Transparent with border, no shadow"],
              ["transparent", "Transparent", "Transparent, no border"],
            ] as const
          ).map(([variant, title, description]) => (
            <ProItemCard
              key={variant}
              variant={variant}
              icon={<Globe width={16} height={16} aria-hidden="true" />}
              title={title}
              description={description}
            />
          ))}
        </div>
      </Section>
      <Section title="无图标 / 可点击" note="无图标 / 整卡可点">
        <div className="pro-item-stack">
          <ProItemCard title="仅标题" description="这个变体没有前置图标。" />
          <ProItemCard
            icon={<Moon width={16} height={16} aria-hidden="true" />}
            title="外观"
            description="切换浅色 / 深色"
            action={<ArrowChevronRight width={16} height={16} style={{ color: "var(--pro-muted)" }} aria-hidden="true" />}
            onClick={() => {}}
          />
        </div>
      </Section>
    </div>
  );
}

function WifiIcon() {
  return <Signal width={16} height={16} aria-hidden="true" />;
}

export function ProItemCardGroupPage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="数据展示"
        title="卡片组 Item Card Group"
        description="ItemCard 的容器：list / grid / grid-3，带分区标题与描述；卡片间距 12。"
      />
      <Section title="列表" note="单列 + 分区头">
        <ProItemCardGroup title="偏好设置" description="管理工作区的行为。">
          <ProItemCard
            icon={<Bell width={16} height={16} aria-hidden="true" />}
            title="通知"
            description="节点失败与提及提醒"
            action={<ArrowChevronRight width={16} height={16} style={{ color: "var(--pro-muted)" }} aria-hidden="true" />}
          />
          <ProItemCard
            icon={<Shield width={16} height={16} aria-hidden="true" />}
            title="安全"
            description="通行密钥与会话策略"
            action={<ArrowChevronRight width={16} height={16} style={{ color: "var(--pro-muted)" }} aria-hidden="true" />}
          />
          <ProItemCard
            icon={<Signal width={16} height={16} aria-hidden="true" />}
            title="设备"
            description="已登录的手机与平板"
            action={<ArrowChevronRight width={16} height={16} style={{ color: "var(--pro-muted)" }} aria-hidden="true" />}
          />
        </ProItemCardGroup>
      </Section>
      <Section title="网格 / 三列" note="两列 / 三列">
        <div style={{ display: "grid", gap: 20 }}>
          <ProItemCardGroup layout="grid">
            <ProItemCard icon={<Bell width={16} height={16} aria-hidden="true" />} title="告警" description="实时探测失败" />
            <ProItemCard icon={<Shield width={16} height={16} aria-hidden="true" />} title="安全" description="密钥与通行密钥" />
          </ProItemCardGroup>
          <ProItemCardGroup layout="grid-3">
            <ProItemCard icon={<Globe width={16} height={16} aria-hidden="true" />} title="域名" description="4 个在用域名" />
            <ProItemCard icon={<Signal width={16} height={16} aria-hidden="true" />} title="设备" description="6 台在线设备" />
            <ProItemCard icon={<Persons width={16} height={16} aria-hidden="true" />} title="成员" description="8 名成员" />
          </ProItemCardGroup>
        </div>
      </Section>
    </div>
  );
}

export function ProSegmentPage() {
  const [tab, setTab] = useState("dashboard");
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="导航"
        title="分段控件 Segment"
        description="分段控件：40 高容器 + 4 内距、32 高选项、白色滑块 220ms 滑动；支持 sm/md/lg、ghost、图标、禁用与键盘方向键。"
      />
      <Section title="默认" note="radiogroup · 220ms 滑块">
        <ProSegment
          ariaLabel="Dashboard sections"
          value={tab}
          onChange={setTab}
          items={[
            { value: "dashboard", label: "概览" },
            { value: "analytics", label: "分析" },
            { value: "reports", label: "报告" },
            { value: "settings", label: "设置" },
          ]}
        />
      </Section>
      <Section title="尺寸" note="sm / md / lg">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <ProSegment ariaLabel="Small segment" size="sm" defaultValue="a" items={[{ value: "a", label: "日" }, { value: "b", label: "周" }, { value: "c", label: "月" }]} />
          <ProSegment ariaLabel="Medium segment" size="md" defaultValue="a" items={[{ value: "a", label: "日" }, { value: "b", label: "周" }, { value: "c", label: "月" }]} />
          <ProSegment ariaLabel="Large segment" size="lg" defaultValue="a" items={[{ value: "a", label: "日" }, { value: "b", label: "周" }, { value: "c", label: "月" }]} />
        </div>
      </Section>
      <Section title="图标 / Ghost" note="图标 + ghost 变体">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <ProSegment
            ariaLabel="Views"
            defaultValue="chart"
            items={[
              { value: "chart", label: "图表", icon: <GravityChartLine width={14} height={14} aria-hidden="true" /> },
              { value: "list", label: "列表", icon: <GravityFolderOpen width={14} height={14} aria-hidden="true" /> },
              { value: "alerts", label: "告警", icon: <Bell width={14} height={14} aria-hidden="true" /> },
            ]}
          />
          <ProSegment
            ariaLabel="Ghost views"
            variant="ghost"
            defaultValue="chart"
            items={[
              { value: "chart", label: "图表" },
              { value: "list", label: "列表" },
              { value: "alerts", label: "告警" },
            ]}
          />
        </div>
      </Section>
      <Section title="禁用" note="整组 / 单项">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <ProSegment ariaLabel="Disabled segment" disabled defaultValue="a" items={[{ value: "a", label: "Day" }, { value: "b", label: "Week" }]} />
          <ProSegment ariaLabel="Partially disabled" defaultValue="a" items={[{ value: "a", label: "Day" }, { value: "b", label: "Week", disabled: true }, { value: "c", label: "Month" }]} />
        </div>
      </Section>
    </div>
  );
}

export function ProTimelinePage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="数据展示"
        title="时间线 Timeline"
        description="时间线：22px 圆点 + 2px 连接线、12px 标题/描述/时间（sm·compact）；支持 current/warning/success 等状态与软色徽标。"
      />
      <Section title="发布审计" note="默认 · 5 条事件">
        <ProTimeline
          items={[
            {
              id: "flag",
              title: "创建功能开关",
              description: <>在计费工作区创建了 <strong>checkout-redesign</strong>。</>,
              time: "09:12",
              status: "default",
              badge: <ProBadge>已分配负责人</ProBadge>,
            },
            {
              id: "canary",
              title: "开始灰度发布",
              description: <>对 <strong>5% 工作区</strong>开启，并开启会话回放采样。</>,
              time: "09:34",
              status: "current",
              badge: <ProBadge tone="accent">灰度</ProBadge>,
            },
            {
              id: "guardrail",
              title: "区域护栏触发",
              description: <><strong>eu-central-1</strong> 延迟升高，发布暂停等待路由恢复。</>,
              time: "09:51",
              status: "warning",
              badge: <ProBadge tone="warning">暂停</ProBadge>,
            },
            {
              id: "messaging",
              title: "客户通知已准备",
              description: "支持话术和更新日志草稿已就绪。",
              time: "10:05",
              status: "success",
              badge: <ProBadge>文档</ProBadge>,
            },
            {
              id: "window",
              title: "发布窗口已排期",
              description: "等待下一个低峰窗口全量发布。",
              time: "10:20",
              status: "muted",
              badge: <ProBadge>排队</ProBadge>,
            },
          ]}
        />
      </Section>
      <Section title="全部状态" note="default / current / warning / success / danger / muted">
        <ProTimeline
          compact
          items={[
            { id: "d", title: "默认事件", description: "中性标记。", time: "10:00", status: "default" },
            { id: "c", title: "当前事件", description: "蓝色标记。", time: "10:01", status: "current" },
            { id: "w", title: "警告事件", description: "橙色标记。", time: "10:02", status: "warning" },
            { id: "s", title: "成功事件", description: "绿色标记。", time: "10:03", status: "success" },
            { id: "e", title: "危险事件", description: "红色标记。", time: "10:04", status: "danger" },
            { id: "m", title: "静默事件", description: "灰色标记。", time: "10:05", status: "muted" },
          ]}
        />
      </Section>
    </div>
  );
}

function WidgetLine() {
  const series = [
    { color: "#3b82f6", d: "M0 34 C12 25, 20 11, 28 7 C36 3, 42 36, 50 34 C58 32, 64 18, 72 14 C80 10, 88 16, 100 12" },
    { color: "#93c5fd", d: "M0 37 C10 34, 18 30, 26 27 C34 24, 42 30, 50 29 C58 28, 66 22, 74 18 C82 14, 90 12, 100 9" },
  ];
  return (
    <div className="pro-widget__chart">
      <svg viewBox="0 0 100 42" preserveAspectRatio="none" role="img" aria-label="Tokens 趋势示例">
        {[8, 16, 24, 32, 40].map((y) => (
          <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="currentColor" strokeOpacity="0.08" strokeWidth="0.3" />
        ))}
        {series.map((s) => (
          <path key={s.d} d={s.d} fill="none" stroke={s.color} strokeWidth="0.7" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        ))}
      </svg>
      <div className="pro-widget__chart-axis">
        {["09/03", "09/06", "09/09", "09/12", "09/15", "09/18", "09/21", "09/24", "09/27", "09/30"].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </div>
  );
}

export function ProWidgetPage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="数据展示"
        title="数据容器 Widget"
        description="仪表盘容器：16px 次级灰底 + 32 高 header + 内嵌白色内容卡（margin 6 / padding 16 / radius 12）。用于放图表、KPI、表格或任意内容。"
      />
      <Section title="默认" note="Token 趋势">
        <div style={{ maxWidth: 520 }}>
          <ProWidget
            title="Token 趋势"
            legend={[
              { label: "输入", color: "#3b82f6" },
              { label: "输出", color: "#93c5fd" },
            ]}
          >
            <WidgetLine />
          </ProWidget>
        </div>
      </Section>
      <Section title="使用汇总" note="白内容卡里的行列表">
        <div style={{ maxWidth: 520 }}>
          <ProWidget title="Token 用量">
            <div className="pro-widget__rows">
              <div className="pro-widget__row"><span>输入 Token</span><strong>1.24M</strong></div>
              <div className="pro-widget__row"><span>输出 Token</span><strong>486K</strong></div>
              <div className="pro-widget__row"><span>请求数</span><strong>18,420</strong></div>
              <div className="pro-widget__row"><span>平均延迟</span><strong>212 ms</strong></div>
            </div>
          </ProWidget>
        </div>
      </Section>
      <Section title="两列容器" note="两列 Widget">
        <div className="pro-widget-grid">
          <ProWidget title="服务健康" legend={[{ label: "24 小时", color: "#22c55e" }]}>
            <div className="pro-widget__rows">
              <div className="pro-widget__row"><span>在线节点</span><strong>10 / 12</strong></div>
              <div className="pro-widget__row"><span>平均延迟</span><strong>1.8 s</strong></div>
            </div>
          </ProWidget>
          <ProWidget title="成员">
            <div className="pro-widget__rows">
              <div className="pro-widget__row"><span>在册</span><strong>6</strong></div>
              <div className="pro-widget__row"><span>未加入</span><strong>2</strong></div>
            </div>
          </ProWidget>
        </div>
      </Section>
    </div>
  );
}

export function ProStepperPage() {
  const [step, setStep] = useState(1);
  const steps = [
    { id: "cart", title: "购物车" },
    { id: "shipping", title: "配送" },
    { id: "payment", title: "支付" },
    { id: "confirm", title: "确认" },
  ];
  const detailed = [
    { id: "account", title: "账户", description: "创建你的账户" },
    { id: "profile", title: "资料", description: "完善个人信息" },
    { id: "settings", title: "设置", description: "配置偏好" },
    { id: "review", title: "复核", description: "检查并确认" },
  ];
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="导航"
        title="步骤条 Stepper"
        description="步骤指示器：28px 指示器、12·500 标题、2px 连接线；横向/纵向、sm/md/lg，支持点击切换与完成态填充动画。"
      />
      <Section title="水平" note="点击步骤切换 · 220ms 连接线">
        <div style={{ padding: "8px 0" }}>
          <ProStepper items={steps} activeIndex={step} onStepClick={setStep} />
        </div>
      </Section>
      <Section title="纵向带描述" note="纵向 · 标题 + 描述">
        <ProStepper orientation="vertical" items={detailed} activeIndex={1} onStepClick={() => {}} />
      </Section>
      <Section title="尺寸" note="sm / md / lg">
        <div style={{ display: "grid", gap: 28 }}>
          <ProStepper size="sm" items={steps} activeIndex={2} onStepClick={() => {}} />
          <ProStepper size="md" items={steps} activeIndex={2} onStepClick={() => {}} />
          <ProStepper size="lg" items={steps} activeIndex={2} onStepClick={() => {}} />
        </div>
      </Section>
    </div>
  );
}

export function ProCommandPage() {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="pro-lab__content">
      <PageHead
        tag="浮层"
        title="命令面板 Command"
        description="⌘K 命令面板：512 宽 / 304 高、搜索过滤、分组、↑↓/Enter/Esc、开合 150ms；输入区 44 高、条目 36 高、footer 键盘提示。"
      />
      <Section title="启动器" note="⌘K / Ctrl+K 也可打开">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
          <button type="button" className="pro-button pro-button--outline" onClick={() => setOpen(true)}>
            打开命令面板
            <span className="pro-command__kbd" style={{ marginLeft: 8 }}>⌘ K</span>
          </button>
          {picked !== null && <span style={{ fontSize: 13, color: "var(--pro-muted)" }}>已选择：{picked}</span>}
        </div>
      </Section>
      <ProCommand
        open={open}
        onOpenChange={setOpen}
        items={[
          { id: "create-project", group: "操作", label: "新建项目", icon: <CirclePlus width={16} height={16} />, onSelect: () => setPicked("新建项目") },
          { id: "create-member", group: "操作", label: "新建成员", icon: <Persons width={16} height={16} />, onSelect: () => setPicked("新建成员") },
          { id: "create-device", group: "操作", label: "登记设备", icon: <Signal width={16} height={16} />, onSelect: () => setPicked("登记设备") },
          { id: "dashboard", group: "导航", label: "去概览", icon: <GravityChartLine width={16} height={16} />, shortcut: "G D", onSelect: () => setPicked("概览") },
          { id: "projects", group: "导航", label: "去项目", icon: <GravityFolderOpen width={16} height={16} />, shortcut: "G P", onSelect: () => setPicked("项目") },
          { id: "devices", group: "导航", label: "去设备", icon: <Signal width={16} height={16} />, onSelect: () => setPicked("设备") },
          { id: "settings", group: "导航", label: "去设置", icon: <Shield width={16} height={16} />, onSelect: () => setPicked("设置") },
          { id: "theme", group: "设置", label: "切换主题", icon: <Moon width={16} height={16} />, onSelect: () => setPicked("切换主题") },
          { id: "shortcuts", group: "设置", label: "键盘快捷键", icon: <Bell width={16} height={16} />, onSelect: () => setPicked("键盘快捷键") },
        ]}
      />
    </div>
  );
}

export function ProRatingPage() {
  const [value, setValue] = useState(3);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="反馈"
        title="评分 Rating"
        description="星级评分：20px 星、5px 间距、选中金色；hover 预览、点击/方向键、sm/md/lg、只读。"
      />
      <Section title="默认" note="3 星 · 可交互">
        <ProRating value={value} onChange={setValue} />
        <span style={{ marginLeft: 12, fontSize: 12, color: "var(--pro-muted)" }}>{value} / 5</span>
      </Section>
      <Section title="尺寸" note="sm / md / lg">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center" }}>
          <ProRating size="sm" defaultValue={4} />
          <ProRating size="md" defaultValue={4} />
          <ProRating size="lg" defaultValue={4} />
        </div>
      </Section>
      <Section title="只读" note="4.0 · 不可点">
        <ProRating value={4} readOnly />
      </Section>
    </div>
  );
}

export function ProTextShimmerPage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="微光文字 Text Shimmer"
        description="流式/思考中的文本微光：原文 45% 透明 + aria-hidden 高光层，2.5s ease 扫过，不改变文本布局。"
      />
      <Section title="默认" note="正在思考…">
        <div style={{ display: "grid", gap: 16, fontSize: 14 }}>
          <ProTextShimmer>正在思考…</ProTextShimmer>
          <ProTextShimmer>正在生成回复…</ProTextShimmer>
        </div>
      </Section>
      <Section title="行内" note="与正文混排">
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6 }}>
          Agent is <ProTextShimmer>正在读取文件</ProTextShimmer> 并准备补丁。
        </p>
      </Section>
    </div>
  );
}

const themeOptions = [
  { value: "default", label: "默认" },
  { value: "dark", label: "深色" },
  { value: "system", label: "跟随系统" },
];

export function ProCellSelectPage() {
  const [theme, setTheme] = useState("default");
  const [motion, setMotion] = useState(true);
  const [spacing, setSpacing] = useState(0.5);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="表单组件"
        title="选择单元格 Cell Select"
        description="设置面板里的一行下拉：左侧标签、右侧当前值，点击展开选项；36 高、12 圆角，和开关、滑杆共用同一套行骨架。"
      />
      <Section title="默认" note="252 × 36">
        <div style={{ width: 252 }}>
          <ProCellSelect label="主题" value={theme} options={themeOptions} onChange={setTheme} />
        </div>
      </Section>
      <Section title="当前值" note="选中项带勾">
        <div style={{ width: 252 }}>
          <ProCellSelect label="主题" value="dark" options={themeOptions} />
        </div>
      </Section>
      <Section title="设置组" note="三行堆叠，间距 8">
        <div style={{ width: 252, display: "grid", gap: 8 }}>
          <ProCellSelect label="主题" value={theme} options={themeOptions} onChange={setTheme} />
          <ProCellSwitch label="动画" checked={motion} onChange={setMotion} />
          <ProCellSlider label="间距" value={spacing} onChange={setSpacing} />
        </div>
      </Section>
      <Section title="禁用" note="不可展开">
        <div style={{ width: 252 }}>
          <ProCellSelect label="主题" value="default" options={themeOptions} disabled />
        </div>
      </Section>
    </div>
  );
}

export function ProCellSwitchPage() {
  const [motion, setMotion] = useState(true);
  const [beta, setBeta] = useState(false);
  const [spacing, setSpacing] = useState(0.5);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="表单组件"
        title="开关单元格 Cell Switch"
        description="整行可点的开关：40 × 20 轨道、22 × 16 滑块，选中后滑块 300ms 滑到右侧；适合设置面板里的单个布尔项。"
      />
      <Section title="默认" note="开 / 关">
        <div style={{ width: 252, display: "grid", gap: 8 }}>
          <ProCellSwitch label="动画" checked={motion} onChange={setMotion} />
          <ProCellSwitch label="实验特性" checked={beta} onChange={setBeta} />
        </div>
      </Section>
      <Section title="带说明" note="次级说明 12px">
        <div style={{ width: 320 }}>
          <ProCellSwitch
            label="自动保存"
            description="编辑后 2 秒写入草稿"
            checked={motion}
            onChange={setMotion}
          />
        </div>
      </Section>
      <Section title="设置组" note="与选择、滑杆混排">
        <div style={{ width: 252, display: "grid", gap: 8 }}>
          <ProCellSelect label="主题" value="default" options={themeOptions} />
          <ProCellSwitch label="动画" checked={motion} onChange={setMotion} />
          <ProCellSlider label="间距" value={spacing} onChange={setSpacing} />
        </div>
      </Section>
      <Section title="禁用" note="整行不可操作">
        <div style={{ width: 252 }}>
          <ProCellSwitch label="动画" checked disabled />
        </div>
      </Section>
    </div>
  );
}

export function ProCellSliderPage() {
  const [spacing, setSpacing] = useState(0.5);
  const [duration, setDuration] = useState(5);
  const [opacity, setOpacity] = useState(0.8);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="表单组件"
        title="滑杆单元格 Cell Slider"
        description="把滑杆压进一行设置项：左侧旧值区浅灰、右侧白底，中间 2 × 16 分隔针；拖动与方向键都可调，数值实时显示。"
      />
      <Section title="默认" note="0 – 1，步进 0.01">
        <div style={{ width: 252 }}>
          <ProCellSlider label="间距" value={spacing} onChange={setSpacing} />
        </div>
      </Section>
      <Section title="整数步进" note="1 – 10，显示整数">
        <div style={{ width: 252 }}>
          <ProCellSlider
            label="时长"
            value={duration}
            onChange={setDuration}
            min={1}
            max={10}
            step={1}
            format={(v) => `${v.toFixed(0)} 天`}
          />
        </div>
      </Section>
      <Section title="设置组" note="填充比例跟随值">
        <div style={{ width: 252, display: "grid", gap: 8 }}>
          <ProCellSwitch label="动画" checked />
          <ProCellSlider label="透明度" value={opacity} onChange={setOpacity} />
          <ProCellSlider label="间距" value={spacing} onChange={setSpacing} />
        </div>
      </Section>
      <Section title="禁用" note="保留当前值">
        <div style={{ width: 252 }}>
          <ProCellSlider label="间距" value={0.3} disabled />
        </div>
      </Section>
    </div>
  );
}

const reactionSeed = [
  { emoji: "❤️", count: 12, selected: true },
  { emoji: "🎉", count: 1, selected: false },
  { emoji: "👍", count: 5, selected: false },
  { emoji: "😂", count: 3, selected: false },
  { emoji: "🚀", count: 1, selected: false },
];

export function ProEmojiReactionPage() {
  const [reactions, setReactions] = useState(reactionSeed);
  function toggle(index: number) {
    setReactions((list) => list.map((r, i) => (i === index ? { ...r, selected: !r.selected } : r)));
  }
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="反馈组件"
        title="表情回应按钮 Emoji Reaction"
        description="消息底下的胶囊回应：表情 + 计数，选中变成品牌色淡底；点击切换，键盘可操作，只读时只展示结果。"
      />
      <Section title="默认" note="点击切换选中">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {reactions.map((reaction, i) => (
            <ProEmojiReaction
              key={reaction.emoji}
              emoji={reaction.emoji}
              count={reaction.count}
              selected={reaction.selected}
              onChange={() => toggle(i)}
            />
          ))}
        </div>
      </Section>
      <Section title="尺寸" note="sm / md / lg">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <ProEmojiReaction emoji="👍" count={8} size="sm" />
          <ProEmojiReaction emoji="👍" count={8} size="md" />
          <ProEmojiReaction emoji="👍" count={8} size="lg" />
        </div>
      </Section>
      <Section title="只读与禁用" note="只读保留选中态">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <ProEmojiReaction emoji="❤️" count={12} selected readOnly />
          <ProEmojiReaction emoji="🎉" count={1} disabled />
        </div>
      </Section>
    </div>
  );
}

export function ProPromptSuggestionPage() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="提示建议 Prompt Suggestion"
        description="空会话首页的引导区：一句标题 + 一行说明 + 两列建议项；点一项把提示词交给输入框。"
      />
      <Section title="默认" note="标题 / 说明 / 6 条建议">
        <ProPromptSuggestion
          title="今天想先做点什么？"
          description="直接提问，或从下面的建议里挑一个开始。"
          items={[
            "给团队写一封本周项目进展邮件",
            "把这段会议记录整理成待办",
            "帮我列一份产品发布检查清单",
            "写一条友好的客服回复",
            "给开发者工具想几个名字",
            "用简单的话解释这段报错",
          ]}
          onSelect={setPicked}
        />
        {picked !== null && (
          <p style={{ margin: "16px 0 0", fontSize: 13, color: "var(--pro-muted)" }}>
            已选择：{picked}
          </p>
        )}
      </Section>
      <Section title="无说明" note="只有标题与建议">
        <ProPromptSuggestion
          title="从一句话开始"
          items={["总结这周的变更", "找出最慢的三个接口", "生成发布说明"]}
        />
      </Section>
    </div>
  );
}

export function ProChatLoaderPage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="对话加载 Chat Loader"
        description="等待回复时的四种占位：三点跳动、单点呼吸、转圈、以及带头像的骨架屏；颜色和间距跟聊天正文一致。"
      />
      <Section title="Dots" note="6px × 3 / 1.2s">
        <ProChatLoader variant="dots" />
      </Section>
      <Section title="Pulse" note="8px / 1.4s">
        <ProChatLoader variant="pulse" />
      </Section>
      <Section title="Spinner" note="24px / 1s 旋转">
        <ProChatLoader variant="spinner" />
      </Section>
      <Section title="Skeleton" note="32 头像 + 3 条骨架">
        <div style={{ width: 420 }}>
          <ProChatLoader variant="skeleton" lines={3} />
        </div>
      </Section>
      <Section title="带标签" note="加载点 + 文案">
        <ProChatLoader variant="dots" label="正在读取上下文…" />
      </Section>
    </div>
  );
}

export function ProChatSourcePage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="对话来源 Chat Source"
        description="回复末尾的引用胶囊：网页来源带图标和跳转，悬停出站点预览；文档来源带文件图标；24 高、软底、12px 文本，可横向排成一行。"
      />
      <Section title="默认" note="网页 + 文档">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <ProChatSource type="url" title="PEYT Studio" href="https://dash.peyt.org" />
          <ProChatSource type="document" title="Q3 发布说明.pdf" />
          <ProChatSource type="url" title="HeroUI 文档" href="https://heroui.com" />
        </div>
      </Section>
      <Section title="长标题" note="最多 220px 后省略">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <ProChatSource type="document" title="2026 年第三季度基础设施巡检与容量规划记录.pdf" />
        </div>
      </Section>
      <Section title="短文档" note="紧凑行内引用">
        <div style={{ display: "flex", gap: 8 }}>
          <ProChatSource type="document" title="brief.md" />
          <ProChatSource type="document" title="api.md" />
        </div>
      </Section>
    </div>
  );
}

export function ProReasoningPage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="思考过程 Reasoning"
        description="可折叠的思考块：流式时用九宫格 loader + 微光标签，结束后显示耗时；点标题展开推理正文，高度 200ms 过渡。"
      />
      <Section title="流式" note="九宫格 + 微光">
        <ProReasoning
          status="streaming"
          text="先确认问题范围，再读取接口契约和最近一次部署记录，最后给出结论。"
        />
      </Section>
      <Section title="已完成（展开）" note="默认展开">
        <ProReasoning
          status="done"
          label="已思考 12 秒"
          defaultOpen
          text={"用户想知道 dash.peyt.org 最近为什么变快。\n先看后端耗时：dashboard 聚合 -87%，metrics -93%；再确认 gzip 已开启，传输量 -93%。\n结论：瓶颈在旧版重复聚合与未压缩 JSON，不是机器性能。"}
        />
      </Section>
      <Section title="已停止 / 失败" note="不显示 loader">
        <div style={{ display: "grid", gap: 12 }}>
          <ProReasoning status="stopped" label="已停止思考" text="推理在 5 秒后被手动终止。" />
          <ProReasoning status="error" label="没能完成思考" defaultOpen text="上游模型返回 429，重试后仍然失败。" />
        </div>
      </Section>
    </div>
  );
}

export function ProChatToolPage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="工具调用卡 Chat Tool"
        description="助手调用工具时的一行记录：状态图标 + 工具名 + 折叠箭头；展开后看 JSON 参数与结果，成功绿、失败红、运行中转圈。"
      />
      <Section title="已完成" note="折叠，点击展开">
        <div style={{ maxWidth: 640 }}>
          <ProChatTool
            name="getWeather"
            args={{ city: "Paris" }}
            result={{ summary: "18°C, partly cloudy" }}
          />
        </div>
      </Section>
      <Section title="已完成（展开）" note="参数 + 结果">
        <div style={{ maxWidth: 640 }}>
          <ProChatTool
            name="queryMetrics"
            defaultOpen
            args={{ range: "24h", service: "dashboard" }}
            result={{ p95: 128, p50: 41, requests: 18234 }}
          />
        </div>
      </Section>
      <Section title="运行中 / 失败" note="状态色">
        <div style={{ display: "grid", gap: 8, maxWidth: 640 }}>
          <ProChatTool name="searchDocs" status="running" />
          <ProChatTool name="deployService" status="failed" result={{ error: "upstream timeout after 30s" }} />
        </div>
      </Section>
    </div>
  );
}

export function ProChatMessageActionsPage() {
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [copied, setCopied] = useState(false);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="消息操作条 Chat Message Actions"
        description="助手消息下方的一排圆钮：复制、有帮助、没帮助、重新生成、更多；32×32、16px 图标，悬停出现浅底并弹出文字气泡，反馈选中高亮品牌色。"
      />
      <Section title="默认" note="可交互">
        <div style={{ maxWidth: 640 }}>
          <p style={{ margin: "0 0 8px", fontSize: 14, lineHeight: 1.6 }}>
            dash.peyt.org 的聚合接口已改成单次查询，P95 从 412ms 降到 54ms。
          </p>
          <ProChatMessageActions
            feedback={feedback}
            onFeedback={setFeedback}
            onCopy={() => setCopied(true)}
            onRegenerate={() => setCopied(false)}
          />
          {copied && <p style={{ margin: "4px 0 0 4px", fontSize: 12, color: "var(--pro-muted)" }}>已复制到剪贴板</p>}
        </div>
      </Section>
      <Section title="选中反馈" note="上 / 下按钮高亮">
        <div style={{ display: "flex", gap: 24 }}>
          <ProChatMessageActions feedback="up" />
          <ProChatMessageActions feedback="down" />
        </div>
      </Section>
    </div>
  );
}

export function ProModelSelectorPage() {
  const [model, setModel] = useState("claude-opus-5-5");
  const [effort, setEffort] = useState(3);
  const current = PRO_MODELS.find((item) => item.value === model) ?? PRO_MODELS[0];
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="模型选择器 Model Selector"
        description="输入框工具栏里的模型选择：胶囊触发器显示品牌图标与模型名；弹层按厂商分组，悬停行在右侧滑出详情卡；底部 Effort 四档，Max 时滑轨转为品牌色并带流光。"
      />
      <Section title="默认" note="点击模型名展开，悬停条目看详情">
        <ProModelComposer value={model} onChange={setModel} effort={effort} onEffortChange={setEffort} />
      </Section>
      <Section title="当前状态" note="由控件回传">
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px", fontSize: 13, color: "var(--pro-muted)" }}>
          <span>模型 <code style={{ color: "var(--pro-fg)" }}>{current?.name}</code></span>
          <span>Effort <code style={{ color: "var(--pro-fg)" }}>{["Low", "Medium", "High", "Max"][effort]}</code></span>
          <span>上下文 <code style={{ color: "var(--pro-fg)" }}>{current?.context} tokens</code></span>
        </div>
      </Section>
    </div>
  );
}

const chatSamples: ProChatSummary[] = [
  {
    id: "launch",
    title: "Product launch planning",
    preview: "Can you help me draft a launch checklist?",
    time: "2h ago",
  },
  {
    id: "feedback",
    title: "Customer feedback review",
    preview: "Summarize the customer feedback from last week.",
    time: "Yesterday",
  },
  {
    id: "editing",
    title: "Copy editing help",
    preview: "Rewrite this paragraph to sound more concise.",
    time: "Mon",
  },
];

export function ProChatListViewPage() {
  const [active, setActive] = useState<string | null>(null);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="会话列表 Chat List View"
        description="侧栏里的最近会话：16px 消息图标、标题与预览两行、右侧相对时间；行悬停浅底，点击后整行铺主色软底，紧凑模式只保留标题。"
      />
      <Section title="默认" note="480 宽 · 点击切换选中">
        <ProChatListView items={chatSamples} activeId={active} onSelect={setActive} />
      </Section>
      <Section title="紧凑" note="280 宽 · 只保留标题">
        <ProChatListView items={chatSamples} compact width={280} />
      </Section>
    </div>
  );
}

const conversationSamples = [
  {
    role: "user" as const,
    text: "How does auto-scroll work in chat UIs?",
  },
  {
    role: "assistant" as const,
    text:
      "Stick-to-bottom keeps the view on the latest message while a reply streams in.\n\n" +
      "Once you scroll up, new content arrives without pulling the view away from what you are reading.",
  },
  {
    role: "user" as const,
    text: "What brings me back to the latest message?",
  },
  {
    role: "assistant" as const,
    text:
      "Scroll back to the bottom and the view follows new content again. A jump button can do the same in one press.",
  },
  {
    role: "user" as const,
    text: "Does it work with markdown replies?",
  },
  {
    role: "assistant" as const,
    text:
      "Yes. Any content can grow inside the conversation:\n\n" +
      "•  Markdown and code blocks\n" +
      "•  Reasoning traces and tool calls\n" +
      "•  Images and attachments",
  },
];

export function ProChatConversationPage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="聊天会话 Chat Conversation"
        description="消息的滚动容器：默认贴底跟随新内容，向上滚动后不抢视线，右下浮出回底按钮；上下 32px 渐隐遮罩，内容最大 714 / padding 32·16 / 消息间距 32。"
      />
      <Section title="默认" note="520 高 · 向上滚动出现回底按钮">
        <ProChatConversation>
          {conversationSamples.map((message, index) => (
            <ProChatMessage key={`${message.role}-${index}`} role={message.role}>
              {message.text}
            </ProChatMessage>
          ))}
        </ProChatConversation>
      </Section>
    </div>
  );
}

export function ProPromptInputPage() {
  const [model, setModel] = useState("claude-opus-5-5");
  const [secondaryModel, setSecondaryModel] = useState("claude-sonnet-5-5");
  const [sent, setSent] = useState("");
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="提示输入框 Prompt Input"
        description="聊天输入区：640 上限、16 圆角外壳，文本区自动长高；工具栏里是附件、模型选择与发送。空输入发送按钮半透明禁用，发送后转为停止按钮。"
      />
      <Section title="默认" note="输入内容后发送；生成中可点停止">
        <div className="pro-prompt-demo">
          <ProPromptInput model={model} onModelChange={setModel} onSend={setSent} />
        </div>
        {sent && <p style={{ margin: "8px 0 0", fontSize: 12, color: "var(--pro-muted)" }}>已发送：{sent}</p>}
      </Section>
      <Section title="次要底" note="secondary">
        <div className="pro-prompt-demo">
          <ProPromptInput variant="secondary" model={secondaryModel} onModelChange={setSecondaryModel} onSend={setSent} />
        </div>
      </Section>
      <Section title="紧凑" note="48 高 · 单行">
        <div className="pro-prompt-demo">
          <ProPromptInput layout="compact" showModelSelector={false} placeholder="Send follow-up" onSend={setSent} />
        </div>
      </Section>
    </div>
  );
}

const markdownSample = `# HeroUI Pro AI Markdown

This component uses **react-markdown** with block-level memoization for streaming performance.

## Features

- Headings, lists, and links
- Inline \`code\` snippets
- Fenced code blocks with Shiki highlighting

\`\`\`tsx
<ChatMessage.Assistant>
  <ChatMessage.Avatar alt="Assistant" fallback="AI" show />
  <ChatMessage.Body>
    <ChatMessage.Content>
      <Markdown>{response}</Markdown>
    </ChatMessage.Content>
  </ChatMessage.Body>
</ChatMessage.Assistant>
\`\`\`

> AI responses can include rich formatting without coupling to any SDK.`;

const markdownTableSample = `## Release notes

| Version | Change |
| --- | --- |
| 3.2.0 | Streaming blocks memoized |
| 3.1.0 | Code block copy feedback |

See the [Markdown docs](https://heroui.pro/docs/react) for the full component API.`;

export function ProMarkdownPage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="Markdown 渲染 Markdown"
        description="AI 回复的富文本排版：20/18/16 三级标题、1.625 行高、紧凑列表、行内代码与全宽代码块，引用块带 2px 左边线；代码块复用站内 Prism 深浅色高亮。"
      />
      <Section title="默认" note="标题 / 列表 / 代码 / 引用">
        <ProMarkdown>{markdownSample}</ProMarkdown>
      </Section>
      <Section title="表格与链接" note="GFM">
        <ProMarkdown>{markdownTableSample}</ProMarkdown>
      </Section>
    </div>
  );
}

function HeroProfileCard() {
  return (
    <ProHoverProfile
      name="HeroUI"
      handle="@hero_ui"
      avatar="H"
      bio={<>Building the future of UI for web &amp; mobile.<br />🚀 (YC S24)</>}
      stats={[
        { value: "4", label: "Following" },
        { value: "97.1K", label: "Followers" },
      ]}
    />
  );
}

export function ProHoverCardPage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="数据展示"
        title="悬停卡片 Hover Card"
        description="悬停或聚焦触发器后浮出的资料卡：16 内距、16 圆角、overlay 阴影；卡内可继续悬停，离开后 100ms 退出，支持上下左右定位与可选箭头。"
      />
      <Section title="默认" note="悬停 500ms 打开">
        <p className="pro-hover-demo">
          Check out{" "}
          <ProHoverCard
            trigger={<a href="https://x.com/hero_ui" target="_blank" rel="noreferrer">@hero_ui</a>}
          >
            <HeroProfileCard />
          </ProHoverCard>{" "}
          for beautiful React components.
        </p>
      </Section>
      <Section title="带箭头" note="向上展开">
        <div className="pro-hover-demo__stage">
          <ProHoverCard arrow trigger={<a href="https://x.com/hero_ui" target="_blank" rel="noreferrer">@hero_ui</a>}>
            <HeroProfileCard />
          </ProHoverCard>
        </div>
      </Section>
      <Section title="向下展开" note="placement=bottom">
        <div className="pro-hover-demo__stage">
          <ProHoverCard placement="bottom" trigger={<button type="button" className="pro-hover-demo__button">Hover me</button>}>
            <HeroProfileCard />
          </ProHoverCard>
        </div>
      </Section>
    </div>
  );
}

const CHART_ENTRIES: Record<string, { title: string; description: string; node: ReactNode; tooltip?: boolean }> = {
  "area-chart": {
    title: "面积图 Area Chart",
    description: "平滑折线 + 自上而下渐隐的面积；坐标轴只保留 11px 标签与浅分隔线，卡 264 高。",
    node: <ProAreaChart />,
  },
  "bar-chart": {
    title: "柱状图 Bar Chart",
    description: "圆角柱 + 顶部趋势 Chip；柱宽 10、间距均匀，底部分类轴无轴线。",
    node: <ProBarChart />,
  },
  "chart-tooltip": {
    title: "图表提示 Chart Tooltip",
    description: "图表悬停时的小卡片：12px 内距 / 12 圆角，标题 muted，系列名带色点、数值右对齐。",
    node: <ProChartTooltip />,
    tooltip: true,
  },
  "composed-chart": {
    title: "组合图 Composed Chart",
    description: "柱状与折线共享分类轴、双数值轴；柱表示收入，折线表示订单。",
    node: <ProComposedChart />,
  },
  "line-chart": {
    title: "折线图 Line Chart",
    description: "双系列折线 + 顶部图例；允许部分月份无数据，折线在缺口处自然断开。",
    node: <ProLineChart />,
  },
  "pie-chart": {
    title: "饼图 Pie Chart",
    description: "四段饼图 + 底部圆点图例；切片间用 2px surface 留缝，不显示引导线标签。",
    node: <ProPieChart />,
  },
  "radar-chart": {
    title: "雷达图 Radar Chart",
    description: "六维能力雷达：4 层分隔线、11px 轴名，半透明蓝色面积。",
    node: <ProRadarChart />,
  },
  "radial-chart": {
    title: "径向图 Radial Chart",
    description: "三圈进度环 + 中心 Calories 数值；左侧为三项活动读数。",
    node: <ProRadialChart />,
  },
};

export function ProChartPage({ slug }: { slug: string }) {
  const entry = CHART_ENTRIES[slug] ?? CHART_ENTRIES["area-chart"];
  return (
    <div className="pro-lab__content">
      <PageHead tag="图表" title={entry.title} description={entry.description} />
      <Section title="默认" note={entry.tooltip ? "独立提示卡" : "520 宽 · 264 高"}>
        {entry.tooltip ? (
          <div className="pro-hover-demo__stage" style={{ padding: 40 }}>
            {entry.node}
          </div>
        ) : (
          <div style={{ maxWidth: 520 }}>{entry.node}</div>
        )}
      </Section>
    </div>
  );
}

export function ProPressableFeedbackPage() {
  const [count, setCount] = useState(0);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="反馈组件"
        title="按压反馈 Pressable Feedback"
        description="按住时按钮内出现径向高光、松开淡出；波纹被裁在圆角里，不改布局。适合按钮、卡片和任何可点表面。"
      />
      <Section title="按钮" note="按住看波纹">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <ProPressable variant="primary" onPress={() => setCount((v) => v + 1)}>主要按钮</ProPressable>
          <ProPressable variant="secondary" onPress={() => setCount((v) => v + 1)}>次要按钮</ProPressable>
          <ProPressable variant="outline" onPress={() => setCount((v) => v + 1)}>描边按钮</ProPressable>
          <ProPressable variant="ghost" onPress={() => setCount((v) => v + 1)}>幽灵按钮</ProPressable>
          <ProPressable variant="danger" onPress={() => setCount((v) => v + 1)}>危险按钮</ProPressable>
        </div>
        <p style={{ margin: "12px 0 0", fontSize: 12, color: "var(--pro-muted)" }}>
          已点击 {count} 次
        </p>
      </Section>
      <Section title="卡片表面" note="整卡可按">
        <ProPressable variant="secondary" className="pro-pressable--card" onPress={() => setCount((v) => v + 1)}>
          <strong>重新探测节点</strong>
          <span>对 6 台设备重新发起一次健康检查；按住可看到卡片表面的径向反馈。</span>
        </ProPressable>
      </Section>
      <Section title="禁用" note="不响应指针">
        <div style={{ display: "flex", gap: 8 }}>
          <ProPressable variant="primary" disabled>不可用</ProPressable>
          <ProPressable variant="outline" disabled>不可用</ProPressable>
        </div>
      </Section>
    </div>
  );
}

const attachmentSample =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8ec5ff"/><stop offset="1" stop-color="#6d5efc"/></linearGradient></defs><rect width="128" height="128" fill="url(#g)"/><circle cx="88" cy="38" r="18" fill="#fff" fill-opacity=".55"/><path d="M0 96l34-30 26 22 24-18 44 34v24H0z" fill="#fff" fill-opacity=".28"/></svg>',
  );

export function ProNumberStepperPage() {
  const [quantity, setQuantity] = useState(2);
  const [hours, setHours] = useState(8);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="表单组件"
        title="数字步进器 Number Stepper"
        description="数量选择用的小步进器：胶囊灰底、左右白色圆钮、中间数值，输入框支持键盘方向键；到边界时对应按钮自动禁用。"
      />
      <Section title="默认" note="步进 1">
        <ProNumberStepper value={quantity} onChange={setQuantity} label="数量" />
      </Section>
      <Section title="步进与范围" note="1–10，步进 5">
        <ProNumberStepper value={hours} onChange={setHours} min={1} max={10} step={5} label="时长" />
      </Section>
      <Section title="禁用" note="保留当前值">
        <ProNumberStepper value={3} disabled label="数量" />
      </Section>
    </div>
  );
}

export function ProChatAttachmentPage() {
  const [files, setFiles] = useState([
    { name: "project-brief.pdf", size: "805 KB" },
    { name: "design-assets.zip", size: "14.5 MB" },
    { name: "screenshot.png", size: "243 KB" },
  ]);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="对话附件 Chat Attachment"
        description="消息里的文件与图片附件：文件卡 64 高、20 图标、名称与大小两行；图片卡 64×64，悬停才显示文件名。输入框里的附件是紧凑方块：图片 64×64 预览、文档 76×64 的图标加删除钮。"
      />
      <Section title="文件" note="不同扩展名">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <ProChatAttachment name="project-brief.pdf" size="805 KB" />
          <ProChatAttachment name="design-assets.zip" size="14.5 MB" />
          <ProChatAttachment name="quarterly-report.xlsx" size="96 KB" />
          <ProChatAttachment name="index.tsx" size="4 KB" />
        </div>
      </Section>
      <Section title="图片" note="64 × 64">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <ProChatAttachment name="screenshot.png" size="243 KB" variant="media" src={attachmentSample} />
          <ProChatAttachment name="cover.webp" size="1.2 MB" variant="media" />
        </div>
      </Section>
      <Section title="可移除" note="输入框里的附件方块">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {files.map((file) => (
            <ProChatAttachment
              key={file.name}
              name={file.name}
              size={file.size}
              compact
              variant={file.name.endsWith(".png") ? "media" : "file"}
              src={file.name.endsWith(".png") ? attachmentSample : undefined}
              onRemove={() => setFiles((list) => list.filter((item) => item.name !== file.name))}
            />
          ))}
          {files.length === 0 && <span style={{ fontSize: 12, color: "var(--pro-muted)" }}>附件已全部移除</span>}
        </div>
      </Section>
    </div>
  );
}

const tsCode = 'function greet(name: string) {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(greet("HeroUI"));';
const jsonCode = '{\n  "endpoint": "POST /mcp",\n  "tools": 76,\n  "scope": "full"\n}';

export function ProCodeBlockPage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="代码块 Code Block"
        description="回复里的代码容器：软灰底、16 圆角，头部是语言标签与复制按钮；代码 13px 等宽并跟随站点深浅色着色，复制成功切绿勾 1.6 秒。"
      />
      <Section title="TypeScript" note="默认">
        <ProCodeBlock code={tsCode} language="typescript" />
      </Section>
      <Section title="JSON" note="可滚动">
        <ProCodeBlock code={jsonCode} language="json" maxHeight={120} />
      </Section>
    </div>
  );
}


const featureItems = [
  { value: "security", label: "安全防护", description: "实时威胁检测与拦截" },
  { value: "storage", label: "云存储", description: "自动备份与版本历史" },
  { value: "analytics", label: "访问分析", description: "按页面和来源统计访问量" },
];
const planItems = [
  { value: "starter", label: "入门", description: "适合个人与小项目", meta: "US$5/mo" },
  { value: "pro", label: "专业", description: "适合成长中的团队", meta: "US$15/mo" },
  { value: "team", label: "团队", description: "适合多人协作与权限管理", meta: "US$29/mo" },
];

export function ProCheckboxButtonGroupPage() {
  const [features, setFeatures] = useState<string[]>(["security", "storage"]);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="表单组件"
        title="复选按钮组 Checkbox Button Group"
        description="多选功能清单：每项是一张可选卡片，右上角方形指示器；选中后卡片内描边变成品牌色、指示器填充并绘制对勾；整卡可点，键盘可操作。"
      />
      <Section title="默认" note="可多选">
        <ProChoiceGroup
          type="checkbox"
          label="选择功能"
          description="勾选所有需要的功能"
          items={featureItems}
          value={features}
          onChange={(value) => { if (Array.isArray(value)) setFeatures(value); }}
        />
      </Section>
      <Section title="单选外观" note="只选中一项">
        <ProChoiceGroup
          type="checkbox"
          label="选择功能"
          items={featureItems}
          value={["analytics"]}
        />
      </Section>
    </div>
  );
}

export function ProRadioButtonGroupPage() {
  const [plan, setPlan] = useState("pro");
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="表单组件"
        title="单选按钮组 Radio Button Group"
        description="方案选择清单：卡片内含标题、说明和价格，右侧圆形指示器；选中一张卡片即切换，整卡可点。"
      />
      <Section title="默认" note="每月价格">
        <ProChoiceGroup
          type="radio"
          label="选择方案"
          description="选择最适合你的方案"
          items={planItems}
          value={plan}
          onChange={(value) => { if (typeof value === "string") setPlan(value); }}
        />
      </Section>
      <Section title="无说明" note="纯标题 + 价格">
        <ProChoiceGroup
          type="radio"
          label="选择方案"
          items={[
            { value: "starter", label: "入门", meta: "US$5/mo" },
            { value: "pro", label: "专业", meta: "US$15/mo" },
          ]}
          value="starter"
        />
      </Section>
    </div>
  );
}

export function ProCellColorPickerPage() {
  const [color, setColor] = useState("#3B82F6");
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="表单组件"
        title="颜色单元格 Cell Color Picker"
        description="设置行里的颜色选择：右侧十六进制值与圆形色板，点开是 232×232 的饱和度-亮度区 + 色相条；拖动、方向键、点击外部关闭。"
      />
      <Section title="默认" note="252 × 36">
        <div style={{ width: 252 }}>
          <ProCellColorPicker label="强调色" value={color} onChange={setColor} />
        </div>
        <p style={{ margin: "10px 0 0", fontSize: 12, color: "var(--pro-muted)" }}>
          当前颜色 {color.toUpperCase()}
        </p>
      </Section>
      <Section title="设计色" note="预设初值">
        <div style={{ width: 252 }}>
          <ProCellColorPicker label="品牌色" defaultValue="#7C3AED" />
        </div>
      </Section>
      <Section title="禁用" note="不可展开">
        <div style={{ width: 252 }}>
          <ProCellColorPicker label="强调色" value="#22C55E" disabled />
        </div>
      </Section>
    </div>
  );
}

const listFiles = [
  { id: "documents", title: "Documents", description: "2 天前更新", icon: <Folder width={16} height={16} /> },
  { id: "photos", title: "Photos", description: "1 周前更新", icon: <Folder width={16} height={16} /> },
  { id: "readme", title: "README.md", description: "3 小时前更新", icon: <File width={16} height={16} /> },
  { id: "package", title: "package.json", description: "昨天更新", icon: <File width={16} height={16} /> },
  { id: "src", title: "src", description: "刚刚更新", icon: <Folder width={16} height={16} /> },
  { id: "gitignore", title: ".gitignore", description: "2 周前更新", icon: <File width={16} height={16} /> },
];

export function ProListViewPage() {
  const [selected, setSelected] = useState<string[]>(["documents", "readme"]);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="数据展示"
        title="列表视图 List View"
        description="文件列表：448 宽浅灰底、4 内距、20 圆角；行 62 高、白底、首尾 16 圆角；可选行左侧 16 方块，选中变品牌色并整行变灰。"
      />
      <Section title="可选择" note="多选">
        <ProListView items={listFiles} selected={selected} selectable onSelectionChange={setSelected} />
        <p style={{ margin: "10px 0 0", fontSize: 12, color: "var(--pro-muted)" }}>
          已选择 {selected.length} 项
        </p>
      </Section>
      <Section title="只读" note="无选择框">
        <ProListView items={listFiles.slice(0, 4)} />
      </Section>
    </div>
  );
}

export function ProActionBarPage() {
  const [selected, setSelected] = useState<string[]>(["documents", "readme"]);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="数据展示"
        title="批量操作条 Action Bar"
        description="选中文件后从底部浮出的操作条：计数、编辑/导出/归档/删除，整条 300ms 上浮淡入；图标 hover 时有各自的摆动、回弹、下压和抖动，关闭时整条淡出下沉。"
      />
      <Section title="选择文件" note="选中至少 1 项出现浮条">
        <ProListView items={listFiles} selected={selected} selectable onSelectionChange={setSelected} />
        <p style={{ margin: "10px 0 0", fontSize: 12, color: "var(--pro-muted)" }}>
          已选择 {selected.length} 项；点右侧 × 收起浮条，再勾选一项可重看完整入场与图标依次出现的动画。
        </p>
      </Section>
      <ProActionBar
        count={selected.length}
        onEdit={() => {}}
        onExport={() => {}}
        onArchive={() => {}}
        onDelete={() => setSelected([])}
        onClose={() => setSelected([])}
      />
    </div>
  );
}

const approvalSteps = [
  {
    id: "method",
    title: "用户应该怎么登录？",
    options: [
      { value: "passkeys", label: "通行密钥", description: "Face ID / Touch ID，不需要密码" },
      { value: "magic-link", label: "魔法链接", description: "一次性链接发送到邮箱" },
      { value: "oauth", label: "Google 或 GitHub", description: "用已有账号一键登录" },
    ],
  },
  {
    id: "scope",
    title: "默认开放哪些页面？",
    options: [
      { value: "all", label: "全部页面", description: "登录后可直接访问概览与详情" },
      { value: "workspace", label: "仅工作区", description: "先进入工作区，再按需申请" },
      { value: "custom", label: "自定义", description: "由管理员逐页配置权限" },
    ],
  },
  {
    id: "session",
    title: "会话数据放在哪里？",
    options: [
      { value: "database", label: "数据库", description: "Postgres 主库，事务与审计都在这里" },
      { value: "cookie", label: "签名 Cookie", description: "无服务端状态，浏览器持有签名会话" },
      { value: "redis", label: "Redis", description: "低延迟会话缓存，支持主动失效" },
      { value: "other", label: "其他", description: "自定义存储方式", inputPlaceholder: "输入自定义存储方式…" },
    ],
  },
];

export function ProApprovalCardPage() {
  const [open, setOpen] = useState(true);
  const [result, setResult] = useState<Record<string, string> | null>(null);
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="审批卡 Approval Card"
        description="把需要确认的决策拆成几步：每步一组单选项，底部分页点、跳过/继续；选完提交后显示结果，关闭按钮可收起。"
      />
      <Section title="三步审批" note="继续按钮需先选择">
        {open ? (
          <ProApprovalCard
            steps={approvalSteps}
            onDismiss={() => setOpen(false)}
            onSubmit={(answers) => {
              setResult(answers);
              setOpen(false);
            }}
          />
        ) : (
          <div style={{ display: "grid", gap: 12, maxWidth: 400 }}>
            <div className="pro-approval" style={{ padding: 16 }}>
              <strong style={{ fontSize: 14 }}>{result === null ? "审批卡已关闭" : "已提交审批"}</strong>
              {result !== null && (
                <div style={{ display: "grid", gap: 6, marginTop: 8, fontSize: 12, color: "var(--pro-muted)" }}>
                  {approvalSteps.map((step) => {
                    const value = result[step.id];
                    const label = step.options.find((o) => o.value === value)?.label;
                    const extra = result[`${step.id}.text`];
                    return <span key={step.id}>{step.title} {label ?? "未回答"}{extra !== undefined && extra !== "" ? ` · ${extra}` : ""}</span>;
                  })}
                </div>
              )}
              <button
                type="button"
                className="pro-button pro-button--outline pro-button--sm"
                style={{ justifySelf: "start", marginTop: 12 }}
                onClick={() => {
                  setResult(null);
                  setOpen(true);
                }}
              >
                重新打开
              </button>
            </div>
          </div>
        )}
      </Section>
    </div>
  );
}

const inlineLanguages = [
  { value: "zh", label: "中文" },
  { value: "en", label: "English" },
  { value: "ja", label: "日本語" },
];

export function ProInlineSelectPage() {
  const [language, setLanguage] = useState("zh");
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="表单组件"
        title="内联选择 Inline Select"
        description="句子里直接切换选项：24 高文字触发器，140 宽弹层、22 大圆角；选中项带对勾，当前项有双层焦点环。"
      />
      <Section title="行内" note="24 高">
        <div style={{ margin: 0, fontSize: 14, lineHeight: 1.8 }}>
          界面语言：
          <ProInlineSelect label="界面语言" value={language} options={inlineLanguages} onChange={setLanguage} />
          ，切换后立即生效。
        </div>
      </Section>
      <Section title="单独使用" note="140 宽弹层">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13, color: "var(--pro-muted)" }}>语言</span>
          <ProInlineSelect label="语言" value={language} options={inlineLanguages} onChange={setLanguage} />
        </div>
      </Section>
    </div>
  );
}

const nativeStatuses = [
  { value: "todo", label: "待办" },
  { value: "in-progress", label: "进行中" },
  { value: "done", label: "已完成" },
  { value: "cancelled", label: "已取消" },
];

export function ProNativeSelectPage() {
  const [status, setStatus] = useState("");
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="表单组件"
        title="原生选择 Native Select"
        description="保留系统下拉的原生选择：36 高、12 圆角、白色软阴影，右侧 16 chevron；悬停、聚焦有过渡，弹层交给操作系统。"
      />
      <Section title="默认" note="占位提示">
        <div style={{ width: 220 }}>
          <ProNativeSelect value={status} options={nativeStatuses} onChange={setStatus} />
        </div>
        <p style={{ margin: "10px 0 0", fontSize: 12, color: "var(--pro-muted)" }}>
          当前值：{status === "" ? "未选择" : nativeStatuses.find((o) => o.value === status)?.label}
        </p>
      </Section>
      <Section title="已选择" note="受控值">
        <div style={{ width: 220 }}>
          <ProNativeSelect value="in-progress" options={nativeStatuses} label="任务状态" />
        </div>
      </Section>
    </div>
  );
}

export function ProChatMessagePage() {
  return (
    <div className="pro-lab__content">
      <PageHead
        tag="AI 组件"
        title="聊天消息 Chat Message"
        description="对话里的两种消息：user 右对齐 soft 气泡，assistant 左侧 32 头像 + 正文 + 操作条；消息宽 714，气泡 16 圆角、内距 8·16。"
      />
      <Section title="对话" note="user / assistant">
        <div style={{ display: "grid", gap: 32, maxWidth: 714 }}>
          <ProChatMessage role="user">
            组合式组件为什么更适合做不绑定 SDK 的 AI 聊天界面？
          </ProChatMessage>
          <ProChatMessage
            role="assistant"
            actions={<ProChatMessageActions showMore={false} />}
          >
            {"组合式组件把消息结构交给使用方拼装，状态仍留在应用层。这样换模型、换流式协议时，只替换数据适配层，消息布局和交互不用重写。"}
          </ProChatMessage>
          <ProChatMessage role="user">那头像和操作条也属于组合的一部分吗？</ProChatMessage>
          <ProChatMessage role="assistant">
            是的。头像、正文、附件、操作条都能独立插槽，默认样式只是其中一种组合。
          </ProChatMessage>
        </div>
      </Section>
    </div>
  );
}

export function ProPageFor(slug: string): ReactNode {
  switch (slug) {
    case "":
      return <ProOverview />;
    case "area-chart":
    case "bar-chart":
    case "chart-tooltip":
    case "composed-chart":
    case "line-chart":
    case "pie-chart":
    case "radar-chart":
    case "radial-chart":
      return <ProChartPage slug={slug} />;
    case "kpi":
      return <ProKpiPage />;
    case "kpi-group":
      return <ProKpiGroupPage />;
    case "trend-chip":
      return <ProTrendChipPage />;
    case "number-value":
      return <ProNumberValuePage />;
    case "empty-state":
      return <ProEmptyStatePage />;
    case "item-card":
      return <ProItemCardPage />;
    case "item-card-group":
      return <ProItemCardGroupPage />;
    case "segment":
      return <ProSegmentPage />;
    case "timeline":
      return <ProTimelinePage />;
    case "widget":
      return <ProWidgetPage />;
    case "stepper":
      return <ProStepperPage />;
    case "command":
      return <ProCommandPage />;
    case "rating":
      return <ProRatingPage />;
    case "text-shimmer":
      return <ProTextShimmerPage />;
    case "cell-select":
      return <ProCellSelectPage />;
    case "cell-switch":
      return <ProCellSwitchPage />;
    case "cell-slider":
      return <ProCellSliderPage />;
    case "cell-color-picker":
      return <ProCellColorPickerPage />;
    case "list-view":
      return <ProListViewPage />;
    case "action-bar":
      return <ProActionBarPage />;
    case "approval-card":
      return <ProApprovalCardPage />;
    case "inline-select":
      return <ProInlineSelectPage />;
    case "native-select":
      return <ProNativeSelectPage />;
    case "chat-message":
      return <ProChatMessagePage />;
    case "model-selector":
      return <ProModelSelectorPage />;
    case "chat-list-view":
      return <ProChatListViewPage />;
    case "chat-conversation":
      return <ProChatConversationPage />;
    case "prompt-input":
      return <ProPromptInputPage />;
    case "markdown":
      return <ProMarkdownPage />;
    case "hover-card":
      return <ProHoverCardPage />;
    case "emoji-reaction-button":
      return <ProEmojiReactionPage />;
    case "prompt-suggestion":
      return <ProPromptSuggestionPage />;
    case "chat-loader":
      return <ProChatLoaderPage />;
    case "chat-source":
      return <ProChatSourcePage />;
    case "reasoning":
      return <ProReasoningPage />;
    case "chat-tool":
      return <ProChatToolPage />;
    case "chat-message-actions":
      return <ProChatMessageActionsPage />;
    case "pressable-feedback":
      return <ProPressableFeedbackPage />;
    case "number-stepper":
      return <ProNumberStepperPage />;
    case "chat-attachment":
      return <ProChatAttachmentPage />;
    case "code-block":
      return <ProCodeBlockPage />;
    case "checkbox-button-group":
      return <ProCheckboxButtonGroupPage />;
    case "radio-button-group":
      return <ProRadioButtonGroupPage />;
    case "agenda":
      return <ProAgendaPage />;
    case "carousel":
      return <ProCarouselPage />;
    case "data-grid":
      return <ProDataGridPage />;
    case "file-tree":
      return <ProFileTreePage />;
    case "floating-toc":
      return <ProFloatingTocPage />;
    case "holo-card":
      return <ProHoloCardPage />;
    case "kanban":
      return <ProKanbanPage />;
    case "map":
      return <ProMapPage />;
    case "chain-of-thought":
      return <ProChainOfThoughtPage />;
    case "loader":
      return <ProLoaderPage />;
    case "drop-zone":
      return <ProDropZonePage />;
    case "rich-text-editor":
      return <ProRichTextEditorPage />;
    case "resizable":
      return <ProResizablePage />;
    case "app-layout":
      return <ProAppLayoutPage />;
    case "navbar":
      return <ProNavbarPage />;
    case "sidebar":
      return <ProSidebarPage />;
    case "context-menu":
      return <ProContextMenuPage />;
    case "emoji-picker":
      return <ProEmojiPickerPage />;
    default:
      return <ProOverview />;
  }
}

/** 给 ProLab 用：按 group 分组，保持 69 个组件的顺序。 */
export const GROUPED = PRO_GROUPS.map((group) => ({
  group: group as ProGroup,
  items: PRO_COMPONENTS.filter((c) => c.group === group),
}));