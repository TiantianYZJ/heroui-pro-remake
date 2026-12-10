// HeroUI Base 展廊 · 集合与导航组（10 个）。
import { useState } from "react";
import {
  Accordion,
  Breadcrumbs,
  Button,
  Disclosure,
  DisclosureGroup,
  Label,
  ListBox,
  Pagination,
  Separator,
  Table,
  Tabs,
  Tag,
  TagGroup,
  Toolbar,
  ToggleButton,
  ToggleButtonGroup,
} from "@heroui/react";
import { ChevronDown, Funnel, Sliders } from "@gravity-ui/icons";

export function AccordionDemo() {
  return (
    <Accordion className="base-control" defaultExpandedKeys={["deploy"]}>
      <Accordion.Item id="deploy">
        <Accordion.Heading>
          <Accordion.Trigger>
            部署流程
            <Accordion.Indicator>
              <ChevronDown />
            </Accordion.Indicator>
          </Accordion.Trigger>
        </Accordion.Heading>
        <Accordion.Panel>
          <Accordion.Body>推送 main → 构建镜像 → 健康检查 → 原子切换，失败自动回滚。</Accordion.Body>
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item id="rollback">
        <Accordion.Heading>
          <Accordion.Trigger>
            怎么回滚
            <Accordion.Indicator>
              <ChevronDown />
            </Accordion.Indicator>
          </Accordion.Trigger>
        </Accordion.Heading>
        <Accordion.Panel>
          <Accordion.Body>部署脚本会保留上一版目录；健康检查不通过时自动换回上一版。</Accordion.Body>
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item id="data">
        <Accordion.Heading>
          <Accordion.Trigger>
            数据会不会丢
            <Accordion.Indicator>
              <ChevronDown />
            </Accordion.Indicator>
          </Accordion.Trigger>
        </Accordion.Heading>
        <Accordion.Panel>
          <Accordion.Body>数据卷独立于容器，重建容器不会删除 SQLite 与上传文件。</Accordion.Body>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  );
}

export function BreadcrumbsDemo() {
  return (
    <Breadcrumbs aria-label="面包屑" className="base-control">
      <Breadcrumbs.Item href="#" onClick={(e) => e.preventDefault()}>
        概览
      </Breadcrumbs.Item>
      <Breadcrumbs.Item href="#" onClick={(e) => e.preventDefault()}>
        项目
      </Breadcrumbs.Item>
      <Breadcrumbs.Item>PEYT Chat</Breadcrumbs.Item>
    </Breadcrumbs>
  );
}

export function DisclosureDemo() {
  return (
    <Disclosure className="base-control" defaultExpanded>
      <Disclosure.Heading>
        <Disclosure.Trigger>发布说明</Disclosure.Trigger>
        <Disclosure.Indicator />
      </Disclosure.Heading>
      <Disclosure.Content>
        <Disclosure.Body>本次更新了 API 监控、余额事件识别和 Base 组件展廊。</Disclosure.Body>
      </Disclosure.Content>
    </Disclosure>
  );
}

export function DisclosureGroupDemo() {
  return (
    <DisclosureGroup className="base-control" defaultExpandedKeys={["a"]}>
      <Disclosure id="a">
        <Disclosure.Heading>
          <Disclosure.Trigger>网络</Disclosure.Trigger>
          <Disclosure.Indicator />
        </Disclosure.Heading>
        <Disclosure.Content>
          <Disclosure.Body>所有节点经 Cloudflare Tunnel 暴露，源站不直接开公网端口。</Disclosure.Body>
        </Disclosure.Content>
      </Disclosure>
      <Disclosure id="b">
        <Disclosure.Heading>
          <Disclosure.Trigger>备份</Disclosure.Trigger>
          <Disclosure.Indicator />
        </Disclosure.Heading>
        <Disclosure.Content>
          <Disclosure.Body>数据库每日备份到独立卷，保留最近 14 天。</Disclosure.Body>
        </Disclosure.Content>
      </Disclosure>
    </DisclosureGroup>
  );
}

export function ListBoxDemo() {
  return (
    <ListBox
      className="base-control"
      aria-label="服务列表"
      selectionMode="multiple"
      defaultSelectedKeys={["web"]}
    >
      <ListBox.Item id="web" textValue="Web 前端">
        Web 前端
        <ListBox.ItemIndicator />
      </ListBox.Item>
      <ListBox.Item id="api" textValue="API 后端">
        API 后端
        <ListBox.ItemIndicator />
      </ListBox.Item>
      <ListBox.Item id="db" textValue="SQLite">
        SQLite
        <ListBox.ItemIndicator />
      </ListBox.Item>
    </ListBox>
  );
}

export function PaginationDemo() {
  const [page, setPage] = useState(3);
  const pages = [1, 2, 3, 4, 5];
  return (
    <Pagination className="base-control" aria-label="分页">
      <Pagination.Content>
        <Pagination.Item>
          <Pagination.Previous
            aria-label="上一页"
            isDisabled={page <= 1}
            onPress={() => setPage((p) => Math.max(1, p - 1))}
          >
            <Pagination.PreviousIcon />
          </Pagination.Previous>
        </Pagination.Item>
        {pages.map((item) => (
          <Pagination.Item key={item}>
            <Pagination.Link isActive={item === page} onPress={() => setPage(item)}>
              {item}
            </Pagination.Link>
          </Pagination.Item>
        ))}
        <Pagination.Item>
          <Pagination.Next
            aria-label="下一页"
            isDisabled={page >= pages.length}
            onPress={() => setPage((p) => Math.min(pages.length, p + 1))}
          >
            <Pagination.NextIcon />
          </Pagination.Next>
        </Pagination.Item>
      </Pagination.Content>
    </Pagination>
  );
}

export function TableDemo() {
  return (
    <Table className="base-control">
      <Table.ScrollContainer>
        <Table.Content aria-label="节点状态">
          <Table.Header>
            <Table.Column isRowHeader>节点</Table.Column>
            <Table.Column>环境</Table.Column>
            <Table.Column>状态</Table.Column>
          </Table.Header>
          <Table.Body>
            <Table.Row id="nas">
              <Table.Cell>NAS-01</Table.Cell>
              <Table.Cell>生产</Table.Cell>
              <Table.Cell>正常</Table.Cell>
            </Table.Row>
            <Table.Row id="aliyun">
              <Table.Cell>阿里云 8.136</Table.Cell>
              <Table.Cell>生产</Table.Cell>
              <Table.Cell>正常</Table.Cell>
            </Table.Row>
            <Table.Row id="home">
              <Table.Cell>家庭服务器</Table.Cell>
              <Table.Cell>内网</Table.Cell>
              <Table.Cell>维护中</Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}

export function TabsDemo() {
  return (
    <Tabs className="base-control" defaultSelectedKey="overview">
      <Tabs.ListContainer>
        <Tabs.List aria-label="项目视图">
          <Tabs.Tab id="overview">
            概览
            <Tabs.Indicator />
          </Tabs.Tab>
          <Tabs.Tab id="services">
            服务
            <Tabs.Indicator />
          </Tabs.Tab>
          <Tabs.Tab id="activity">
            动态
            <Tabs.Indicator />
          </Tabs.Tab>
        </Tabs.List>
      </Tabs.ListContainer>
      <Tabs.Panel id="overview">项目概况、成员分工与最近部署。</Tabs.Panel>
      <Tabs.Panel id="services">服务与节点、健康检查与维护窗口。</Tabs.Panel>
      <Tabs.Panel id="activity">最近的提交、部署和操作记录。</Tabs.Panel>
    </Tabs>
  );
}

export function TagGroupDemo() {
  return (
    <TagGroup className="base-control" aria-label="标签" selectionMode="multiple">
      <Label>项目标签</Label>
      <TagGroup.List>
        <Tag id="infra">基础设施</Tag>
        <Tag id="frontend">前端</Tag>
        <Tag id="ai">AI</Tag>
        <Tag id="internal">内部工具</Tag>
      </TagGroup.List>
    </TagGroup>
  );
}

export function ToolbarDemo() {
  return (
    <Toolbar className="base-control" aria-label="表格工具条">
      <Button size="sm" variant="secondary">
        <Funnel width={14} height={14} aria-hidden="true" />
        筛选
      </Button>
      <Button size="sm" variant="ghost">
        <Sliders width={14} height={14} aria-hidden="true" />
        排序
      </Button>
      <Separator orientation="vertical" className="toolbar-separator" />
      <ToggleButtonGroup aria-label="密度" defaultSelectedKeys={["comfortable"]} selectionMode="single">
        <ToggleButton id="compact">紧凑</ToggleButton>
        <ToggleButton id="comfortable">舒适</ToggleButton>
      </ToggleButtonGroup>
    </Toolbar>
  );
}

export function BaseCollectionDemos({ slug }: { slug: string }) {
  switch (slug) {
    case "accordion":
      return <AccordionDemo />;
    case "breadcrumbs":
      return <BreadcrumbsDemo />;
    case "disclosure":
      return <DisclosureDemo />;
    case "disclosure-group":
      return <DisclosureGroupDemo />;
    case "list-box":
      return <ListBoxDemo />;
    case "pagination":
      return <PaginationDemo />;
    case "table":
      return <TableDemo />;
    case "tabs":
      return <TabsDemo />;
    case "tag-group":
      return <TagGroupDemo />;
    case "toolbar":
      return <ToolbarDemo />;
    default:
      return null;
  }
}