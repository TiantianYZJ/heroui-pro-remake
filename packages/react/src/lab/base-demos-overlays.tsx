// HeroUI Base 展廊 · 浮层与菜单组（8 个）。
import { useState } from "react";
import {
  AlertDialog,
  Button,
  Drawer,
  Dropdown,
  Modal,
  Popover,
  Sheet,
  Toast,
  ToastQueue,
  Tooltip,
  buttonVariants,

} from "@heroui/react";
import {EllipsisVertical, TrashBin} from "@gravity-ui/icons";

export function AlertDialogDemo() {
  return (
    <AlertDialog>
      <AlertDialog.Trigger>
        <Button variant="danger-soft">删除项目</Button>
      </AlertDialog.Trigger>
      <AlertDialog.Backdrop>
        <AlertDialog.Container size="sm">
          <AlertDialog.Dialog>
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger" />
              <AlertDialog.Heading>删除这个项目？</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              项目下的服务、节点与探针记录会一起删除，不可恢复。
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button slot="close" variant="ghost">
                取消
              </Button>
              <Button variant="danger">
                <TrashBin width={14} height={14} aria-hidden="true" />
                确认删除
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  );
}

export function DrawerDemo() {
  return (
    <Drawer>
      <Drawer.Trigger className={buttonVariants({ variant: "secondary" })}>打开抽屉</Drawer.Trigger>
      <Drawer.Backdrop>
        <Drawer.Content placement="right">
          <Drawer.Dialog>
            <Drawer.Header>
              <Drawer.Heading>节点详情</Drawer.Heading>
              <Drawer.CloseTrigger aria-label="关闭" />
            </Drawer.Header>
            <Drawer.Body>
              <p className="base-muted">NAS-01 · 生产 · 延迟 12ms · 运行 42 天。</p>
            </Drawer.Body>
            <Drawer.Footer>
              <Button variant="secondary">查看监控</Button>
              <Button variant="primary">保存</Button>
            </Drawer.Footer>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}

export function DropdownDemo() {
  return (
    <Dropdown>
      <Dropdown.Trigger
        aria-label="更多操作"
        className="base-icon-trigger"
      >
        <EllipsisVertical width={16} height={16} aria-hidden="true" />
      </Dropdown.Trigger>
      <Dropdown.Popover placement="bottom end">
        <Dropdown.Menu onAction={() => undefined}>
          <Dropdown.Item id="edit" textValue="编辑">
            编辑
          </Dropdown.Item>
          <Dropdown.Item id="copy" textValue="复制 ID">
            复制 ID
          </Dropdown.Item>
          <Dropdown.Item id="delete" textValue="删除" className="base-danger-item">
            删除
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}

export function ModalDemo() {
  return (
    <Modal>
      <Modal.Trigger>
        <Button variant="secondary">打开弹窗</Button>
      </Modal.Trigger>
      <Modal.Backdrop>
        <Modal.Container size="md" placement="center">
          <Modal.Dialog>
            <Modal.Header>
              <Modal.Heading>新建服务</Modal.Heading>
              <Modal.CloseTrigger aria-label="关闭" />
            </Modal.Header>
            <Modal.Body>
              <p className="base-muted">服务名称、节点与负责人会在下一步填写。</p>
            </Modal.Body>
            <Modal.Footer>
              <Button slot="close" variant="ghost">
                取消
              </Button>
              <Button variant="primary">继续</Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

export function PopoverDemo() {
  return (
    <Popover>
      <Popover.Trigger>
        <Button variant="secondary">查看说明</Button>
      </Popover.Trigger>
      <Popover.Content>
        <Popover.Dialog>
          <Popover.Heading>健康检查</Popover.Heading>
          <p className="base-muted">
            每 60 秒请求一次 <code>/health</code>，连续失败 3 次标记为异常。
          </p>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}

export function SheetDemo() {
  return (
    <Sheet>
      <Sheet.Trigger>
        <Button variant="secondary">打开底部面板</Button>
      </Sheet.Trigger>
      <Sheet.Backdrop>
        <Sheet.Content className="mx-auto max-h-[80vh] max-w-[420px]">
          <Sheet.Dialog>
            <Sheet.Handle />
            <Sheet.CloseTrigger />
            <Sheet.Header>
              <Sheet.Heading>部署选项</Sheet.Heading>
            </Sheet.Header>
            <Sheet.Body>
              <p className="base-muted">选择环境、镜像标签与是否跳过健康检查。</p>
            </Sheet.Body>
            <Sheet.Footer>
              <Sheet.Close>
                <Button variant="secondary">取消</Button>
              </Sheet.Close>
              <Sheet.Close>
                <Button variant="primary">部署</Button>
              </Sheet.Close>
            </Sheet.Footer>
          </Sheet.Dialog>
        </Sheet.Content>
      </Sheet.Backdrop>
    </Sheet>
  );
}

export function ToastDemo() {
  // 实验室用独立队列 + 自己的 Provider：站点根部已有全局 Toast（右上），
  // 共用全局队列会让演示同时弹两次，也盖住这里想展示的 bottom end 定位。
  const [queue] = useState(() => new ToastQueue());
  return (
    <div className="base-col">
      <Toast.Provider placement="bottom end" queue={queue} />
      <div className="base-row">
        <Button variant="secondary" onPress={() => queue.add({ title: "草稿已保存" })}>
          普通
        </Button>
        <Button
          variant="secondary"
          onPress={() => queue.add({ title: "部署完成", variant: "success" })}
        >
          成功
        </Button>
        <Button
          variant="secondary"
          onPress={() => queue.add({ title: "健康检查失败", variant: "danger" })}
        >
          失败
        </Button>
      </div>
    </div>
  );
}

export function TooltipDemo() {
  return (
    <Tooltip delay={200}>
      <Tooltip.Trigger>
        <Button variant="ghost">悬停看提示</Button>
      </Tooltip.Trigger>
      <Tooltip.Content>这个操作会把当前草稿发布到生产环境。</Tooltip.Content>
    </Tooltip>
  );
}

export function BaseOverlayDemos({ slug }: { slug: string }) {
  switch (slug) {
    case "alert-dialog":
      return <AlertDialogDemo />;
    case "drawer":
      return <DrawerDemo />;
    case "dropdown":
      return <DropdownDemo />;
    case "modal":
      return <ModalDemo />;
    case "popover":
      return <PopoverDemo />;
    case "sheet":
      return <SheetDemo />;
    case "toast":
      return <ToastDemo />;
    case "tooltip":
      return <TooltipDemo />;
    default:
      return null;
  }
}