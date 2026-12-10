// HeroUI Pro 复刻 · Markdown（2026-12-06）
// Storybook 实测：根 640 宽 / 14·1.625；h1 20·28·600、h2 18·28·600，标题下 8；
// 列表 14·22.75 / 左内距 8 / 项间 4；行内代码 12.25·19.9 / padding 2·6 / radius 4；
// fenced code 用 CodeBlock 全宽；blockquote 14 italic muted / 左 2px 边 + 16 内距 / 上下 12。
import { Children, isValidElement, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ProCodeBlock } from "./pro-code-block";
import { ProMarkdownTable } from "./pro-markdown-table";

/** fenced code 的 pre 子树里取源码与语言，交给现有 CodeBlock；行内 code 走 CSS。 */
function MarkdownCode({ children }: { children?: ReactNode }) {
  const child = Children.toArray(children)[0];
  if (!isValidElement(child)) return <>{children}</>;
  const props = child.props as { children?: ReactNode; className?: string };
  const source = String(props.children ?? "").replace(/\n$/, "");
  const classes = props.className ?? "";
  const syntax = classes.startsWith("language-") ? classes.slice(9) : "text";
  return <ProCodeBlock code={source} language={syntax} maxHeight={420} />;
}

export function ProMarkdown({ children }: { children: string }) {
  return (
    <div className="pro-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children: value }: { children?: ReactNode }) => <h1>{value}</h1>,
          h2: ({ children: value }: { children?: ReactNode }) => <h2>{value}</h2>,
          h3: ({ children: value }: { children?: ReactNode }) => <h3>{value}</h3>,
          p: ({ children: value }: { children?: ReactNode }) => <p>{value}</p>,
          ul: ({ children: value }: { children?: ReactNode }) => <ul>{value}</ul>,
          ol: ({ children: value }: { children?: ReactNode }) => <ol>{value}</ol>,
          li: ({ children: value }: { children?: ReactNode }) => <li>{value}</li>,
          blockquote: ({ children: value }: { children?: ReactNode }) => <blockquote>{value}</blockquote>,
          a: ({ children: value, href }: { children?: ReactNode; href?: string }) => (
            <a href={href} target="_blank" rel="noreferrer">{value}</a>
          ),
          table: ProMarkdownTable,
          pre: MarkdownCode,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}