// HeroUI Base 展廊 · 布局与展示组（18 个）。
import { useState } from "react";
import {
  Avatar,
  AvatarGroup,
  Button,
  ButtonGroup,
  Calendar,
  Card,
  CloseButton,
  ColorSwatch,
  ColorSwatchPicker,
  Description,
  ErrorMessage,
  Kbd,
  Link,
  RangeCalendar,
  ScrollShadow,
  Separator,
  Surface,
  Typography,
} from "@heroui/react";
import { ArrowRight, ChevronLeft, ChevronRight, Star } from "@gravity-ui/icons";
import { getLocalTimeZone, parseDate, today } from "@internationalized/date";

export function AvatarDemo() {
  return (
    <div className="base-row">
      <Avatar size="lg">
        <Avatar.Fallback>N</Avatar.Fallback>
      </Avatar>
      <Avatar size="md">
        <Avatar.Image src="/login/avatar-1.png" alt="" />
        <Avatar.Fallback>T</Avatar.Fallback>
      </Avatar>
      <Avatar size="sm">
        <Avatar.Fallback>Y</Avatar.Fallback>
      </Avatar>
    </div>
  );
}

export function AvatarGroupDemo() {
  return (
    <AvatarGroup max={3} size="md">
      <Avatar>
        <Avatar.Fallback>N</Avatar.Fallback>
      </Avatar>
      <Avatar>
        <Avatar.Fallback>T</Avatar.Fallback>
      </Avatar>
      <Avatar>
        <Avatar.Fallback>Y</Avatar.Fallback>
      </Avatar>
      <Avatar>
        <Avatar.Fallback>Z</Avatar.Fallback>
      </Avatar>
    </AvatarGroup>
  );
}

export function ButtonDemo() {
  return (
    <div className="base-row base-row--wrap">
      <Button variant="primary">主要</Button>
      <Button variant="secondary">次要</Button>
      <Button variant="ghost">幽灵</Button>
      <Button variant="outline">描边</Button>
      <Button variant="danger">危险</Button>
      <Button variant="primary" isDisabled>
        禁用
      </Button>
    </div>
  );
}

export function ButtonGroupDemo() {
  return (
    <ButtonGroup>
      <Button variant="secondary">
        <ChevronLeft width={14} height={14} aria-hidden="true" />
        上一页
      </Button>
      <Button variant="secondary">下一页</Button>
      <Button variant="secondary" isIconOnly aria-label="下一页">
        <ChevronRight width={14} height={14} aria-hidden="true" />
      </Button>
    </ButtonGroup>
  );
}

export function CalendarDemo() {
  return (
    <Calendar aria-label="选择日期" defaultValue={today(getLocalTimeZone())}>
      <Calendar.Header>
        <Calendar.Heading />
        <Calendar.NavButton slot="previous" />
        <Calendar.NavButton slot="next" />
      </Calendar.Header>
      <Calendar.Grid>
        <Calendar.GridHeader>
          {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
        </Calendar.GridHeader>
        <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
      </Calendar.Grid>
    </Calendar>
  );
}

export function CardDemo() {
  return (
    <Card className="base-control">
      <Card.Header>
        <Card.Title>PEYT Chat</Card.Title>
        <Card.Description>端到端加密的即时通讯客户端。</Card.Description>
      </Card.Header>
      <Card.Content>
        <p className="base-muted">Delta Chat 协议 · Tauri 桌面端 · 最近更新于 2 天前。</p>
      </Card.Content>
      <Card.Footer>
        <Button size="sm" variant="secondary">
          打开项目
          <ArrowRight width={14} height={14} aria-hidden="true" />
        </Button>
      </Card.Footer>
    </Card>
  );
}

export function CloseButtonDemo() {
  return (
    <div className="base-row">
      <CloseButton aria-label="关闭" />
      <CloseButton aria-label="关闭" />
      <CloseButton aria-label="关闭" isDisabled />
    </div>
  );
}

export function ColorSwatchDemo() {
  return (
    <div className="base-row">
      <ColorSwatch color="#0485F7" size="lg" />
      <ColorSwatch color="#22c55e" size="md" />
      <ColorSwatch color="#f97316" size="sm" />
      <ColorSwatch color="#ef4444" shape="square" />
    </div>
  );
}

export function ColorSwatchPickerDemo() {
  return (
    <ColorSwatchPicker aria-label="预设颜色" defaultValue="#0485F7">
      <ColorSwatchPicker.Item color="#0485F7">
        <ColorSwatchPicker.Swatch />
        <ColorSwatchPicker.Indicator />
      </ColorSwatchPicker.Item>
      <ColorSwatchPicker.Item color="#22c55e">
        <ColorSwatchPicker.Swatch />
        <ColorSwatchPicker.Indicator />
      </ColorSwatchPicker.Item>
      <ColorSwatchPicker.Item color="#f97316">
        <ColorSwatchPicker.Swatch />
        <ColorSwatchPicker.Indicator />
      </ColorSwatchPicker.Item>
      <ColorSwatchPicker.Item color="#ef4444">
        <ColorSwatchPicker.Swatch />
        <ColorSwatchPicker.Indicator />
      </ColorSwatchPicker.Item>
    </ColorSwatchPicker>
  );
}

export function DescriptionDemo() {
  return (
    <div className="base-col">
      <Description>普通说明：用于补充字段用途或格式。</Description>
      <Description className="base-muted">
        长说明会自动换行；表单里建议控制在两行以内。
      </Description>
    </div>
  );
}

export function ErrorMessageDemo() {
  return (
    <div className="base-col">
      <ErrorMessage>这个域名已经被其他项目占用。</ErrorMessage>
      <ErrorMessage>
        <Star width={14} height={14} aria-hidden="true" />
        自定义图标会显示在文案左侧。
      </ErrorMessage>
    </div>
  );
}

export function KbdDemo() {
  return (
    <div className="base-row">
      <Kbd>
        <Kbd.Abbr keyValue="command" />
        <Kbd.Content>K</Kbd.Content>
      </Kbd>
      <Kbd>Esc</Kbd>
      <Kbd>
        <Kbd.Abbr keyValue="shift" />
        <Kbd.Content>Enter</Kbd.Content>
      </Kbd>
    </div>
  );
}

export function LinkDemo() {
  return (
    <div className="base-col">
      <Link href="#" onClick={(e) => e.preventDefault()}>
        站内链接
      </Link>
      <Link href="https://heroui.com" target="_blank" rel="noreferrer noopener">
        外部链接（新窗口）
      </Link>
      <Link isDisabled>禁用链接</Link>
    </div>
  );
}

export function RangeCalendarDemo() {
  return (
    <RangeCalendar
      aria-label="选择日期区间"
      defaultValue={{ start: parseDate("2026-12-03"), end: parseDate("2026-12-08") }}
      firstDayOfWeek="mon"
    >
      <RangeCalendar.Header>
        <RangeCalendar.Heading />
        <RangeCalendar.NavButton slot="previous" />
        <RangeCalendar.NavButton slot="next" />
      </RangeCalendar.Header>
      <RangeCalendar.Grid>
        <RangeCalendar.GridHeader>
          {(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}
        </RangeCalendar.GridHeader>
        <RangeCalendar.GridBody>
          {(date) => <RangeCalendar.Cell date={date} />}
        </RangeCalendar.GridBody>
      </RangeCalendar.Grid>
    </RangeCalendar>
  );
}

export function ScrollShadowDemo() {
  return (
    <ScrollShadow className="base-scroll-shadow" orientation="vertical" hideScrollBar>
      {Array.from({ length: 12 }, (_, index) => (
        <div key={index} className="base-scroll-row">
          节点 {String(index + 1).padStart(2, "0")} · 运行正常
        </div>
      ))}
    </ScrollShadow>
  );
}

export function SeparatorDemo() {
  return (
    <div className="base-col base-control">
      <span>上方内容</span>
      <Separator />
      <span>下方内容</span>
      <div className="base-row base-separator-row">
        <span>左</span>
        <Separator orientation="vertical" />
        <span>右</span>
      </div>
    </div>
  );
}

export function SurfaceDemo() {
  return (
    <div className="base-surface-grid">
      <Surface className="base-surface-card" variant="default">
        <strong>Surface default</strong>
        <span className="base-muted">主表面，用于页面主体。</span>
      </Surface>
      <Surface className="base-surface-card" variant="secondary">
        <strong>Surface secondary</strong>
        <span className="base-muted">次级表面，用于分区。</span>
      </Surface>
      <Surface className="base-surface-card" variant="tertiary">
        <strong>Surface tertiary</strong>
        <span className="base-muted">三级表面，用于嵌套块。</span>
      </Surface>
    </div>
  );
}

export function TypographyDemo() {
  return (
    <div className="base-control base-col">
      <Typography.Heading level={2}>排版标题</Typography.Heading>
      <Typography.Paragraph>
        正文段落用于承载说明文字，行高与字距按阅读节奏设置。数量、状态和动作仍然交给组件表达。
      </Typography.Paragraph>
      <Typography.Paragraph size="sm" color="muted">
        次级段落：更小的字号与更弱的颜色。
      </Typography.Paragraph>
      <Typography.Code>npm run build</Typography.Code>
    </div>
  );
}

export function BaseDisplayDemos({ slug }: { slug: string }) {
  switch (slug) {
    case "avatar":
      return <AvatarDemo />;
    case "avatar-group":
      return <AvatarGroupDemo />;
    case "button":
      return <ButtonDemo />;
    case "button-group":
      return <ButtonGroupDemo />;
    case "calendar":
      return <CalendarDemo />;
    case "card":
      return <CardDemo />;
    case "close-button":
      return <CloseButtonDemo />;
    case "color-swatch":
      return <ColorSwatchDemo />;
    case "color-swatch-picker":
      return <ColorSwatchPickerDemo />;
    case "description":
      return <DescriptionDemo />;
    case "error-message":
      return <ErrorMessageDemo />;
    case "kbd":
      return <KbdDemo />;
    case "link":
      return <LinkDemo />;
    case "range-calendar":
      return <RangeCalendarDemo />;
    case "scroll-shadow":
      return <ScrollShadowDemo />;
    case "separator":
      return <SeparatorDemo />;
    case "surface":
      return <SurfaceDemo />;
    case "typography":
      return <TypographyDemo />;
    default:
      return null;
  }
}