// HeroUI Pro 复刻 · RichTextEditor（2026-12-05）
// 官方实测（Storybook）：外壳 760×486、圆角 16、白底（primary）；工具栏 48 高 / 内距 8 / gap 4，按钮 32×32 圆角 24（历史组带 soft 底，激活 = 主色 15% 底 + 主色字），
// 组间 1×24 竖分隔（oklch(0.92 0.004 286.32)，外距 0·4）；正文内距 12·16、14·24；h2 20·28·600；引用左内距 16、muted 斜体；
// 列表左内距 24；代码块内距 12、圆角 12、等宽 14·20；页脚 40 高、12·16 muted（左侧说明 + 右侧「620 characters, 93 words」）。
// 官方引擎是 TipTap；这里不新增依赖，用 contentEditable + document.execCommand 独立实现同样的外观与基本格式化。
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@heroui/react";
import { Bold, Braces, Code, Eraser, Heading1, Heading2, Heading3, Italic, Link2, List, ListOrdered, Quote, Redo2, Strikethrough, Trash2, Underline, Undo2 } from "lucide-react";
import { AppTooltip } from "./AppTooltip";
import "../styles/pro.css";
import "./pro-rich-text-editor.css";

export type ProRichTextEditorGroup = "history" | "text" | "blocks" | "lists" | "clear";

export interface ProRichTextEditorProps {
  value?: string;
  defaultValue?: string;
  onChange?: (html: string, text: string) => void;
  variant?: "primary" | "secondary";
  placeholder?: string;
  disabled?: boolean;
  footerNote?: string;
  showCount?: boolean;
  /** 自定义工具栏：传分组名数组，或直接传节点（Custom Composition / Extensible） */
  toolbar?: ProRichTextEditorGroup[] | ReactNode;
  /** 追加的自定义按钮（Extensible） */
  extra?: { key: string; label: string; icon: ReactNode; run: (exec: (command: string, value?: string) => void) => void }[];
  height?: number;
  ariaLabel?: string;
}

const GROUPS: { key: ProRichTextEditorGroup; label: string }[] = [
  { key: "history", label: "History" },
  { key: "text", label: "Text style" },
  { key: "blocks", label: "Blocks" },
  { key: "lists", label: "Lists and links" },
  { key: "clear", label: "Clear" },
];

export function ProRichTextEditor({ value, defaultValue = "", onChange, variant = "primary", placeholder, disabled = false, footerNote = "JSON-first editor state", showCount = true, toolbar, extra, height = 398, ariaLabel = "Rich text editor" }: ProRichTextEditorProps) {
  const editor = useRef<HTMLDivElement>(null);
  /** null = 尚未写入过初始内容 */
  const lastHtml = useRef<string | null>(null);
  const [state, setState] = useState({ bold: false, italic: false, underline: false, strike: false, block: "", ul: false, ol: false });
  const [count, setCount] = useState({ chars: 0, words: 0 });

  const sync = useCallback(() => {
    const el = editor.current;
    if (!el) return;
    const html = el.innerHTML;
    const text = el.textContent ?? "";
    lastHtml.current = html;
    setCount({ chars: text.length, words: text.trim() === "" ? 0 : text.trim().split(/\s+/).length });
    onChange?.(html, text);
  }, [onChange]);

  const readState = useCallback(() => {
    const el = editor.current;
    if (!el || document.activeElement !== el) return;
    const block = (document.queryCommandValue("formatBlock") || "").toString().toUpperCase();
    setState({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      strike: document.queryCommandState("strikeThrough"),
      block,
      ul: document.queryCommandState("insertUnorderedList"),
      ol: document.queryCommandState("insertOrderedList"),
    });
  }, []);

  // 初始内容 / 外部受控值：首次挂载写入；之后只有受控值与上次发出的 HTML 不同才重写（避免光标跳动）
  useEffect(() => {
    const el = editor.current;
    if (!el) return;
    const next = value ?? defaultValue;
    if (lastHtml.current === null || (value !== undefined && value !== lastHtml.current)) {
      el.innerHTML = next;
      lastHtml.current = next;
    }
    const text = el.textContent ?? "";
    setCount({ chars: text.length, words: text.trim() === "" ? 0 : text.trim().split(/\s+/).length });
  }, [value, defaultValue]);

  useEffect(() => {
    document.addEventListener("selectionchange", readState);
    return () => document.removeEventListener("selectionchange", readState);
  }, [readState]);

  const exec = useCallback(
    (command: string, arg?: string) => {
      const el = editor.current;
      if (!el || disabled) return;
      el.focus();
      document.execCommand(command, false, arg);
      readState();
      sync();
    },
    [disabled, readState, sync],
  );

  const inlineCode = () => {
    const selection = window.getSelection();
    const text = selection?.toString() ?? "";
    if (text === "") return;
    document.execCommand("insertHTML", false, `<code>${text.replace(/</g, "&lt;")}</code>`);
    sync();
  };

  const groups = Array.isArray(toolbar) ? toolbar : GROUPS.map((group) => group.key);
  const customToolbar = Array.isArray(toolbar) ? null : toolbar;

  const button = (key: string, label: string, icon: ReactNode, onClick: () => void, active = false, soft = false) => (
    <AppTooltip key={key} content={label}>
      <button type="button" className="pro-rich-text-editor__btn" aria-label={label} aria-pressed={active} data-active={active ? "true" : undefined} data-soft={soft ? "true" : undefined} disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={onClick}>
        {icon}
      </button>
    </AppTooltip>
  );

  return (
    <div className="pro-rich-text-editor" data-slot="rich-text-editor" data-variant={variant}>
      <div className="pro-rich-text-editor__shell" data-slot="rich-text-editor-shell" data-variant={variant}>
        {customToolbar ?? (
          <div className="pro-rich-text-editor__toolbar" role="toolbar" aria-label="Editor toolbar" aria-orientation="horizontal">
            {groups.map((group, index) => (
              <div key={group} className="pro-rich-text-editor__group-wrap">
                {index > 0 ? <span className="pro-rich-text-editor__sep" role="separator" aria-orientation="vertical" /> : null}
                <div className="pro-rich-text-editor__group" role="group" aria-label={GROUPS.find((item) => item.key === group)?.label ?? group}>
                  {group === "history" ? (
                    <>
                      {button("undo", "撤销", <Undo2 size={16} />, () => exec("undo"), false, true)}
                      {button("redo", "重做", <Redo2 size={16} />, () => exec("redo"), false, true)}
                    </>
                  ) : null}
                  {group === "text" ? (
                    <>
                      {button("bold", "加粗", <Bold size={16} />, () => exec("bold"), state.bold)}
                      {button("italic", "斜体", <Italic size={16} />, () => exec("italic"), state.italic)}
                      {button("underline", "下划线", <Underline size={16} />, () => exec("underline"), state.underline)}
                      {button("strike", "删除线", <Strikethrough size={16} />, () => exec("strikeThrough"), state.strike)}
                      {button("code", "行内代码", <Code size={16} />, inlineCode)}
                    </>
                  ) : null}
                  {group === "blocks" ? (
                    <>
                      {button("h1", "一级标题", <Heading1 size={16} />, () => exec("formatBlock", "H1"), state.block === "H1")}
                      {button("h2", "二级标题", <Heading2 size={16} />, () => exec("formatBlock", "H2"), state.block === "H2")}
                      {button("h3", "三级标题", <Heading3 size={16} />, () => exec("formatBlock", "H3"), state.block === "H3")}
                      {button("quote", "引用", <Quote size={16} />, () => exec("formatBlock", "BLOCKQUOTE"), state.block === "BLOCKQUOTE")}
                      {button("pre", "代码块", <Braces size={16} />, () => exec("formatBlock", "PRE"), state.block === "PRE")}
                    </>
                  ) : null}
                  {group === "lists" ? (
                    <>
                      {button("ul", "无序列表", <List size={16} />, () => exec("insertUnorderedList"), state.ul)}
                      {button("ol", "有序列表", <ListOrdered size={16} />, () => exec("insertOrderedList"), state.ol)}
                      {button("link", "链接", <Link2 size={16} />, () => exec("createLink", "https://tiptap.dev"))}
                    </>
                  ) : null}
                  {group === "clear" ? (
                    <>
                      {button("clear", "清除格式", <Eraser size={16} />, () => { exec("removeFormat"); exec("formatBlock", "P"); })}
                      {button("trash", "清空内容", <Trash2 size={16} />, () => { if (editor.current) { editor.current.innerHTML = ""; sync(); } })}
                    </>
                  ) : null}
                </div>
              </div>
            ))}
            {extra && extra.length > 0 ? (
              <div className="pro-rich-text-editor__group-wrap">
                <span className="pro-rich-text-editor__sep" role="separator" aria-orientation="vertical" />
                <div className="pro-rich-text-editor__group" role="group" aria-label="Custom">
                  {extra.map((item) => button(item.key, item.label, item.icon, () => item.run(exec)))}
                </div>
              </div>
            ) : null}
          </div>
        )}
        <div className="pro-rich-text-editor__content" data-slot="rich-text-editor-content" style={{ height }}>
          <div
            ref={editor}
            className="pro-rich-text-editor__prose"
            role="textbox"
            aria-multiline="true"
            aria-label={ariaLabel}
            data-slot="rich-text-editor-prosemirror"
            data-placeholder={placeholder}
            contentEditable={!disabled}
            suppressContentEditableWarning
            onInput={sync}
            onKeyUp={readState}
            onMouseUp={readState}
          />
        </div>
        <div className="pro-rich-text-editor__footer" data-slot="rich-text-editor-footer">
          <span>{footerNote}</span>
          {showCount ? (
            <span className="pro-rich-text-editor__count" data-slot="rich-text-editor-character-count">
              {count.chars} characters, {count.words} words
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- 示例
const DEMO_HTML = [
  "<h2>Features</h2>",
  "<blockquote><p>A composable rich text editor with toolbar controls, contextual menus, JSON persistence, and common writing shortcuts. Try markdown <code>**</code> or keyboard shortcuts for common marks.</p></blockquote>",
  "<p>Select the phrase <strong>contextual selection actions</strong> and use the bubble menu to apply bold, italic, underline, strike, or a link without leaving the document.</p>",
  "<h2>What to try</h2>",
  "<ul><li>Use the toolbar to switch headings, lists, quotes, and code blocks.</li><li>Add a link to <a href=\"https://tiptap.dev\">tiptap.dev</a> or remove formatting with the clear actions.</li><li>Notice how <code>onValueChange</code> can store JSON while still exposing HTML and text details.</li></ul>",
  "<pre><code>editor.chain().focus().toggleHeading({ level: 2 }).run()</code></pre>",
].join("");

function Section({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="pro-section">
      <div className="pro-section__head">
        <h2>{title}</h2>
        <span>{note}</span>
      </div>
      <div className="pro-demo">{children}</div>
    </section>
  );
}

function ControlledDemo() {
  const [html, setHtml] = useState(DEMO_HTML);
  return (
    <div className="pro-rich-text-editor-demo">
      <ProRichTextEditor value={html} onChange={(next) => setHtml(next)} />
      <div className="pro-rich-text-editor-demo__side">
        <span className="pro-rich-text-editor-demo__label">外部值（HTML）</span>
        <textarea className="pro-rich-text-editor-demo__textarea" value={html} aria-label="HTML 源码" onChange={(event) => setHtml(event.currentTarget.value)} />
        <Button variant="secondary" size="sm" onPress={() => setHtml("<h2>Reset</h2><p>External value replaced the document.</p>")}>
          用外部值重置
        </Button>
      </div>
    </div>
  );
}

function ExtensibleDemo() {
  return (
    <ProRichTextEditor
      defaultValue="<p>Select some text and try the custom <strong>highlight</strong> action.</p>"
      extra={[
        {
          key: "highlight",
          label: "高亮",
          icon: <span className="pro-rich-text-editor-demo__mark">H</span>,
          run: (exec) => {
            const text = window.getSelection()?.toString() ?? "";
            if (text !== "") document.execCommand("insertHTML", false, `<mark>${text.replace(/</g, "&lt;")}</mark>`);
            else exec("insertHTML", "<mark>highlight</mark>");
          },
        },
      ]}
    />
  );
}

/** /pro/rich-text-editor 页面。 */
export function ProRichTextEditorPage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">表单</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>Rich Text Editor</h1>
        <p>工具栏 + 正文 + 页脚三段式编辑器：历史 / 文本样式 / 区块 / 列表与链接 / 清除五组按钮，页脚实时统计字数。</p>
      </header>

      <Section title="默认" note="官方 Default · 760 宽 / primary">
        <ProRichTextEditor defaultValue={DEMO_HTML} />
      </Section>
      <Section title="次级变体" note="官方 Secondary">
        <ProRichTextEditor variant="secondary" defaultValue={DEMO_HTML} />
      </Section>
      <Section title="受控" note="官方 Controlled · 外部 HTML 双向同步">
        <ControlledDemo />
      </Section>
      <Section title="字数统计" note="官方 Character Count">
        <ProRichTextEditor defaultValue="<p>Type here and watch the counter in the footer.</p>" footerNote="Live count" />
      </Section>
      <Section title="占位符" note="官方 Placeholder">
        <ProRichTextEditor placeholder="Write something…" footerNote="Empty state" />
      </Section>
      <Section title="禁用" note="官方 Disabled">
        <ProRichTextEditor disabled defaultValue="<p>This editor is read-only.</p>" />
      </Section>
      <Section title="自定义组合" note="官方 Custom Composition · 只保留部分工具组">
        <ProRichTextEditor toolbar={["history", "text"]} defaultValue="<p>Only history and text style groups are shown.</p>" />
      </Section>
      <Section title="可扩展" note="官方 Extensible · 追加自定义动作">
        <ExtensibleDemo />
      </Section>
    </div>
  );
}
