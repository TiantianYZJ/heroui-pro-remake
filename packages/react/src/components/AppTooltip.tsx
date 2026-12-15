// 全站统一 Tooltip（2026-12-15，#25）：主应用所有说明/图标按钮/截断文本统一走 HeroUI Tooltip。
// 默认 delay=0 / closeDelay=0，避免 HeroUI 默认 1.5s 延迟；高密度热力图/心跳条用 DenseTooltip。
// 默认用 Tooltip.Trigger 包一层 div（React Aria 要求触发器消费 FocusableContext，裸 span 不会生效）；
// 传入 direct 可用于本身就是 HeroUI 可聚焦组件（Button/Link 等）的场景，避免多余包裹。
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { Tooltip } from "@heroui/react";

type Placement = "top" | "bottom" | "left" | "right" | "top start" | "top end" | "bottom start" | "bottom end" | "left top" | "left bottom" | "right top" | "right bottom";

export interface AppTooltipProps {
  content: ReactNode;
  children: ReactNode | ReactElement;
  placement?: Placement;
  delay?: number;
  closeDelay?: number;
  offset?: number;
  disabled?: boolean;
  contentClassName?: string;
  triggerClassName?: string;
  triggerStyle?: CSSProperties;
  /** children 自身已消费 FocusableContext（例如 HeroUI Button）时可直接作为触发器 */
  direct?: boolean;
}

export function AppTooltip({
  content,
  children,
  placement = "top",
  delay = 0,
  closeDelay = 0,
  offset = 6,
  disabled = false,
  contentClassName,
  triggerClassName,
  triggerStyle,
  direct = false,
}: AppTooltipProps) {
  if (disabled || content === null || content === undefined || content === "") {
    return <>{children}</>;
  }
  return (
    <Tooltip delay={delay} closeDelay={closeDelay}>
      {direct ? (
        children
      ) : (
        <Tooltip.Trigger className={triggerClassName ?? "app-tooltip-trigger"} style={triggerStyle}>
          {children}
        </Tooltip.Trigger>
      )}
      <Tooltip.Content placement={placement} offset={offset} className={contentClassName}>
        {content}
      </Tooltip.Content>
    </Tooltip>
  );
}
