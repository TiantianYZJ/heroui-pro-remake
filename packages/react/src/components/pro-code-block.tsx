// HeroUI Pro 复刻 · Code Block（2026-12-05）
// Storybook：480 宽 / 软灰底 / 16 圆角；header 32（padding 8·12·0，语言 12 muted +
// 24 圆钮复制）；代码 13px / 1.55 / padding 8·12。独立重写：复制成功切绿勾 1.6s。
// 2026-12-05 按用户要求接入站内代码配色（Prism oneLight/oneDark），补复制 Tooltip；
// 导出 ProCodeText 给 ChatTool 等内部代码块复用，避免第二套高亮实现。
import { useEffect, useState } from "react";
import { Check, Copy } from "@gravity-ui/icons";
import { Tooltip } from "@heroui/react";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark, oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import css from "react-syntax-highlighter/dist/esm/languages/prism/css";
import javascript from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import markup from "react-syntax-highlighter/dist/esm/languages/prism/markup";
import jsx from "react-syntax-highlighter/dist/esm/languages/prism/jsx";
import tsx from "react-syntax-highlighter/dist/esm/languages/prism/tsx";
import typescript from "react-syntax-highlighter/dist/esm/languages/prism/typescript";
import { useColorModePref } from "../lib/theme";

SyntaxHighlighter.registerLanguage("typescript", typescript);
SyntaxHighlighter.registerLanguage("tsx", tsx);
SyntaxHighlighter.registerLanguage("jsx", jsx);
SyntaxHighlighter.registerLanguage("javascript", javascript);
SyntaxHighlighter.registerLanguage("json", json);
SyntaxHighlighter.registerLanguage("bash", bash);
SyntaxHighlighter.registerLanguage("css", css);
SyntaxHighlighter.registerLanguage("markup", markup);

const LANGUAGE_ALIASES: Record<string, string> = {
  ts: "typescript",
  typescript: "typescript",
  tsx: "tsx",
  jsx: "jsx",
  js: "javascript",
  javascript: "javascript",
  json: "json",
  bash: "bash",
  shell: "bash",
  sh: "bash",
  css: "css",
  html: "markup",
  xml: "markup",
  markup: "markup",
};

const CODE_FONT = 'var(--code-editor-font, "JetBrains Mono", "Cascadia Code", "Fira Code", "SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace)';

/** 站内同款代码配色；没有注册的语言退化为等宽纯文本。 */
export function ProCodeText({
  code,
  language = "typescript",
  fontSize = 13,
  lineHeight = 1.55,
}: {
  code: string;
  language?: string;
  fontSize?: number;
  lineHeight?: number;
}) {
  const [, , resolved] = useColorModePref();
  const prismLanguage = LANGUAGE_ALIASES[language.toLowerCase()];
  if (prismLanguage === undefined) {
    return (
      <pre className="pro-code-text-plain" style={{ fontSize, lineHeight }}>
        <code>{code}</code>
      </pre>
    );
  }
  return (
    <SyntaxHighlighter
      language={prismLanguage}
      style={resolved === "dark" ? oneDark : oneLight}
      customStyle={{
        margin: 0,
        padding: 0,
        background: "transparent",
        fontSize,
        lineHeight,
        overflow: "visible",
      }}
      codeTagProps={{ style: { fontFamily: CODE_FONT } }}
    >
      {code}
    </SyntaxHighlighter>
  );
}

export function ProCodeBlock({
  code,
  language = "typescript",
  maxHeight = 280,
}: {
  code: string;
  language?: string;
  maxHeight?: number;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      const area = document.createElement("textarea");
      area.value = code;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      setCopied(true);
    }
  }

  return (
    <div className="pro-code-block">
      <div className="pro-code-block__header">
        <span className="pro-code-block__language">{language}</span>
        <Tooltip delay={0} closeDelay={0}>
          <Tooltip.Trigger>
            <button
              type="button"
              className="pro-code-block__copy"
              aria-label={copied ? "已复制" : "复制代码"}
              data-copied={copied || undefined}
              onClick={copy}
            >
              <span className="pro-code-block__icon" data-copied={copied || undefined} aria-hidden="true">
                <span className="pro-code-block__icon-layer pro-code-block__icon-layer--copy">
                  <Copy width={16} height={16} />
                </span>
                <span className="pro-code-block__icon-layer pro-code-block__icon-layer--check">
                  <Check width={16} height={16} />
                </span>
              </span>
            </button>
          </Tooltip.Trigger>
          <Tooltip.Content placement="top" className="pro-tooltip">
            {copied ? "已复制" : "复制代码"}
          </Tooltip.Content>
        </Tooltip>
      </div>
      <div className="pro-code-block__pre" style={{ maxHeight }}>
        <ProCodeText code={code} language={language} />
      </div>
    </div>
  );
}
