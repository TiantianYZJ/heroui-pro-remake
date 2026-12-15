// Storybook 文档式画布（2026-12-10）：预览工具条 + 可切换网格背景 + 复制/新窗口。
// 只用于实验室内容区；站点的左侧栏/顶栏壳层不动。
import { useState, type ReactNode } from "react";
import { Check, Copy, ExternalLink, Grid3X3 } from "lucide-react";
import { Tooltip } from "@heroui/react";

export default function DocsCanvas({
  children,
  plain = false,
  minHeight = 420,
}: {
  children: ReactNode;
  plain?: boolean;
  minHeight?: number;
}) {
  const [grid, setGrid] = useState(!plain);
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* 剪贴板不可用时静默；用户仍可从地址栏复制 */
    }
  }

  return (
    <div className="docs-canvas">
      <div className="docs-canvas__bar">
        <span className="docs-canvas__label">预览</span>
        <div className="docs-canvas__tools">
          <Tooltip delay={0} closeDelay={0}>
            <Tooltip.Trigger>
              <button
                type="button"
                className="docs-tool"
                data-on={grid}
                aria-label={grid ? "关闭网格背景" : "打开网格背景"}
                onClick={() => setGrid((value) => !value)}
              >
                <Grid3X3 size={14} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Content>{grid ? "关闭网格背景" : "打开网格背景"}</Tooltip.Content>
          </Tooltip>
          <Tooltip delay={0} closeDelay={0}>
            <Tooltip.Trigger>
              <button type="button" className="docs-tool" aria-label="复制页面链接" onClick={() => void copyLink()}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </Tooltip.Trigger>
            <Tooltip.Content>{copied ? "已复制" : "复制页面链接"}</Tooltip.Content>
          </Tooltip>
          <Tooltip delay={0} closeDelay={0}>
            <Tooltip.Trigger>
              <button
                type="button"
                className="docs-tool"
                aria-label="在新窗口打开"
                onClick={() => window.open(window.location.href, "_blank", "noopener,noreferrer")}
              >
                <ExternalLink size={14} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Content>在新窗口打开</Tooltip.Content>
          </Tooltip>
        </div>
      </div>
      <div
        className={`docs-canvas__stage${grid ? " is-grid" : ""}`}
        style={{ minHeight }}
      >
        {children}
      </div>
    </div>
  );
}