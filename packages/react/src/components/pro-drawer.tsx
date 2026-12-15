// 站内抽屉统一外壳（2026-12-15）：改为 HeroUI Drawer 原语。
// 触发/遮罩/进场动画/焦点管理/关闭触发全部来自 HeroUI；这里只保留
// 标题行（icon + 标题 + badge）与描述、正文内容插槽的少量页面级布局。
import type { ReactNode } from "react";
import { Drawer } from "@heroui/react";
import "../styles/pro.css";
import "./pro-drawer.css";

export interface ProDrawerProps {
  open: boolean;
  side: "left" | "right";
  title: string;
  icon?: ReactNode;
  /** 标题右侧的计数 / 类型徽标。 */
  badge?: ReactNode;
  description?: ReactNode;
  onClose: () => void;
  /** 面板宽度（px）；覆盖 HeroUI 默认的 384px。 */
  width?: number;
  children: ReactNode;
}

export function ProDrawer({
  open,
  side,
  title,
  icon,
  badge,
  description,
  onClose,
  width = 320,
  children,
}: ProDrawerProps) {
  return (
    <Drawer.Backdrop
      isOpen={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      isDismissable
    >
      <Drawer.Content placement={side}>
        <Drawer.Dialog
          className="drawer__dialog pro-drawer"
          aria-label={title}
          style={{ width }}
        >
          <Drawer.CloseTrigger
            className="drawer__close-trigger pro-drawer__close"
            aria-label={`收起${title}`}
          />
          <Drawer.Header className="drawer__header pro-drawer__head">
            <div className="pro-drawer__title">
              {icon !== undefined && (
                <span className="pro-drawer__icon" aria-hidden="true">
                  {icon}
                </span>
              )}
              <Drawer.Heading className="pro-drawer__title-text">{title}</Drawer.Heading>
              {badge !== undefined && <span className="pro-drawer__badge">{badge}</span>}
            </div>
            {description !== undefined && description !== null && description !== "" && (
              <p className="pro-drawer__desc">{description}</p>
            )}
          </Drawer.Header>
          <Drawer.Body className="drawer__body pro-drawer__body">{children}</Drawer.Body>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}
