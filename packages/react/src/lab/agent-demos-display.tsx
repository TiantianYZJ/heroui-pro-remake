// Agent UI / Display Information（59 个公开 story）。
// 卡片语言：白色 surface / 16 圆角 / 20 内距；图片与蓝渐变卡保持官方示例的结构。
import { useState, type ReactNode } from "react";
import { Accordion, Button, Tabs } from "@heroui/react";
import {
  ArrowDown,
  ArrowRight,
  Bell,
  Check,
  HardDrive,
  Pause,
  Play,
  RefreshCw,
  Star,
  TriangleAlert,
} from "lucide-react";
import { ChevronDown } from "@gravity-ui/icons";
import { ProMap } from "../components/pro-map";

const IMG = {
  banner: "/login/banner.webp",
  about: "/login/about.webp",
  notify: "/login/notify.webp",
  contributors: "/login/contributors.webp",
  org: "/login/org-header.webp",
};

function Card({
  title,
  sub,
  children,
  className = "",
}: {
  title?: string;
  sub?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`di-card ${className}`.trim()}>
      {title !== undefined && <div className="di-title">{title}</div>}
      {sub !== undefined && <div className="di-sub">{sub}</div>}
      {children}
    </section>
  );
}

function ItemCard({
  icon,
  title,
  desc,
  trail,
}: {
  icon: ReactNode;
  title: string;
  desc: string;
  trail: ReactNode;
}) {
  return (
    <div className="di-item">
      <span className="di-item__icon" aria-hidden="true">
        {icon}
      </span>
      <div className="di-item__main">
        <div className="di-item__title">{title}</div>
        <div className="di-item__desc">{desc}</div>
      </div>
      <span className="di-item__trail">{trail}</span>
    </div>
  );
}

function MediaThumb({ src, alt }: { src: string; alt: string }) {
  const [broken, setBroken] = useState(false);
  if (broken) return <div className="di-broken">Image unavailable</div>;
  return <img src={src} alt={alt} loading="lazy" onError={() => setBroken(true)} />;
}

function EventCard({
  day,
  month,
  title,
  meta,
  actions = false,
}: {
  day: string;
  month: string;
  title: string;
  meta: string;
  actions?: boolean;
}) {
  const [choice, setChoice] = useState<"going" | "maybe" | null>(null);
  return (
    <Card>
      <div className="di-event">
        <div className="di-event__date">
          <strong>{day}</strong>
          <span>{month}</span>
        </div>
        <div style={{ minWidth: 0 }}>
          <div className="di-title">{title}</div>
          <div className="di-sub">{meta}</div>
          {actions && (
            <div className="di-row" style={{ marginTop: 12 }}>
              <Button
                size="sm"
                variant={choice === "going" ? "primary" : "secondary"}
                onPress={() => setChoice((prev) => (prev === "going" ? null : "going"))}
              >
                Going
              </Button>
              <Button
                size="sm"
                variant={choice === "maybe" ? "primary" : "secondary"}
                onPress={() => setChoice((prev) => (prev === "maybe" ? null : "maybe"))}
              >
                Maybe
              </Button>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

function FlightCard() {
  return (
    <div className="di-flight">
      <div className="di-flight__top">
        <span className="di-flight__logo">AA</span>
        <span>AA 900</span>
        <span className="di-flight__date">Fri, Apr 25</span>
      </div>
      <div className="di-flight__route">
        <span>Buenos Aires</span>
        <span>San Francisco</span>
      </div>
      <div className="di-flight__track">
        <div className="di-flight__fill" />
      </div>
      <div className="di-flight__times">
        <span>
          9:05 PM<small>On time</small>
        </span>
        <span style={{ textAlign: "right" }}>
          7:40 AM +1<small>On time</small>
        </span>
      </div>
    </div>
  );
}

function WeatherCard({ forecast = false }: { forecast?: boolean }) {
  return (
    <div className="di-weather">
      <div className="di-weather__main">
        <img className="di-weather__icon" src="/pro/mostly-sunny.png" width={58} height={58} alt="" />
        <span className="di-weather__temp">20°C</span>
      </div>
      <div className="di-weather__city">Buenos Aires</div>
      <div className="di-weather__desc">Clear skies with a mild breeze off the river into the evening.</div>
      <div className="di-weather__stats">
        <div>
          <span>Feels like</span>
          <strong>19°C</strong>
        </div>
        <div>
          <span>Humidity</span>
          <strong>62%</strong>
        </div>
      </div>
      {forecast && (
        <div className="di-forecast">
          {[
            ["Mon", "21°", "/pro/mixed-sun.png"],
            ["Tue", "23°", "/pro/mostly-sunny.png"],
            ["Wed", "19°", "/pro/rain.png"],
            ["Thu", "18°", "/pro/mixed-sun.png"],
            ["Fri", "22°", "/pro/windy.png"],
          ].map(([day, temp, icon]) => (
            <div key={String(day)}>
              <span>{day}</span>
              <img src={icon} width={24} height={24} alt="" />
              <span>{temp}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SourceList({
  count = 3,
  titled = false,
  mixed = false,
  expanded = false,
  long = false,
}: {
  count?: number;
  titled?: boolean;
  mixed?: boolean;
  expanded?: boolean;
  long?: boolean;
}) {
  const items = [
    { title: "HeroUI Pro — Agent UI components", host: "heroui.pro", icon: "H" },
    { title: "Designing resilient agent interfaces", host: "acme.design", icon: "A" },
    { title: "Generative UI patterns for streaming answers", host: "docs.example.com", icon: "D" },
    { title: "A practical guide to grounded citations", host: "research.example.org", icon: "R" },
    long
      ? {
          title:
            "A very long source title that should truncate gracefully without pushing the host label out of the card",
          host: "long-title.example.com",
          icon: "L",
        }
      : { title: "Message sources reference", host: "reference.example.com", icon: "M" },
  ];
  return (
    <Card>
      {titled && <div className="di-title">Sources</div>}
      {titled && <div className="di-sub">{count} sources cited in this answer.</div>}
      <div className="di-sources" style={{ marginTop: titled ? 10 : 0 }}>
        {items.slice(0, count).map((item, index) => (
          <div key={`${item.host}-${index}`} className="di-source">
            <span className="di-source__icon" aria-hidden="true">
              {mixed && index === 1 ? "PDF" : item.icon}
            </span>
            <span className="di-source__title">{item.title}</span>
            <span className="di-source__host">{item.host}</span>
          </div>
        ))}
        {expanded && (
          <div className="di-source-details">
            Sources are ranked by relevance; document citations include page anchors.
          </div>
        )}
      </div>
    </Card>
  );
}

function ToggleListDemo() {
  const [done, setDone] = useState<number[]>([0]);
  const items = ["Review enterprise renewals", "Share forecast with finance", "Schedule pipeline review"];
  return (
    <Card title="Next actions">
      <div className="di-list" style={{ marginTop: 8 }}>
        {items.map((text, index) => {
          const on = done.includes(index);
          return (
            <button
              key={text}
              type="button"
              className="di-list__row di-list__row--button"
              onClick={() =>
                setDone((prev) => (prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]))
              }
            >
              <span className="di-list__check" data-on={on}>
                {on && <Check size={11} strokeWidth={3} aria-hidden="true" />}
              </span>
              <span>{text}</span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

function SelectableTagsDemo() {
  const [selected, setSelected] = useState<string[]>(["Infrastructure"]);
  const tags = ["Infrastructure", "Frontend", "AI", "Internal tools", "Design system"];
  return (
    <Card>
      <div className="di-title">Tags</div>
      <div className="di-sub">Compact labels for categories and state.</div>
      <div className="di-tags">
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            className={`di-tag${selected.includes(tag) ? " is-selected" : ""}`}
            onClick={() =>
              setSelected((prev) => (prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]))
            }
          >
            {tag}
          </button>
        ))}
      </div>
    </Card>
  );
}

function EnableNotificationDemo() {
  const [enabled, setEnabled] = useState(false);
  return (
    <Card>
      <div className="di-notify">
        <span className="di-notify__icon"><Bell size={22} aria-hidden="true" /></span>
        <div className="di-title">Enable notifications</div>
        <div className="di-sub">Get a ping when a deploy finishes or a node goes down.</div>
        <Button
          size="sm"
          variant={enabled ? "secondary" : "primary"}
          style={{ marginTop: 8 }}
          onPress={() => setEnabled((value) => !value)}
        >
          {enabled ? "Enabled" : "Enable"}
        </Button>
      </div>
    </Card>
  );
}

function ProductCardDemo() {
  const [note, setNote] = useState("");
  return (
    <article className="di-product">
      <div className="di-title">Best match: Drift Runner</div>
      <div className="di-sub">Chosen for its roomy forefoot and explicit wide-foot fit guidance.</div>
      <div className="di-product__image">
        <img src="/pro/drift-runner.jpg" alt="Drift Runner sneaker in bone" />
        <span className="di-media__chip di-chip di-chip--success">US 8.5 in stock</span>
      </div>
      <div className="di-product__meta">
        <span>SHOES · BONE</span>
        <span className="di-product__price">$128.00</span>
      </div>
      <div className="di-product__name">Drift Runner</div>
      <div className="di-product__rating">
        <span className="di-stars" aria-label="4.8 分，共 5 分">
          {Array.from({ length: 5 }, (_, i) => <Star key={i} size={12} fill="currentColor" aria-hidden="true" />)}
        </span>
        4.8 (231)
      </div>
      <div className="di-product__desc">
        True to size with a roomy forefoot; a strong choice for wider feet. Everyday wear, walking, and travel.
      </div>
      <div className="di-product__actions">
        <Button size="sm" variant="primary" onPress={() => setNote("Store preview opened")}>
          View in store
        </Button>
        <Button size="sm" variant="secondary" onPress={() => setNote("Fit guide opened")}>
          Ask about fit
        </Button>
      </div>
      {note !== "" && <div className="di-product__note">{note}</div>}
    </article>
  );
}

function PurchaseCompleteDemo() {
  const [details, setDetails] = useState(false);
  return (
    <section className="di-purchase-complete">
      <div className="di-purchase-complete__head">
        <span className="di-purchase-complete__check" aria-hidden="true">
          <Check size={14} strokeWidth={2.6} />
        </span>
        <span>Purchase complete</span>
      </div>
      <hr className="di-purchase-complete__divider" />
      <div className="di-purchase-complete__item">
        <img src="/pro/drift-runner.jpg" alt="Drift Runner sneaker in bone" />
        <div>
          <div className="di-purchase-complete__name">Knitted sneakers</div>
          <div className="di-purchase-complete__caption">Free delivery · 14-day returns</div>
        </div>
      </div>
      <div className="di-purchase-complete__rows">
        <div><span>Estimated delivery</span><span>Thursday, Oct 8</span></div>
        <div><span>Sold by</span><span>HeroUI Pro Store</span></div>
        <div className="is-strong"><span>Paid</span><span>$1,350.00</span></div>
      </div>
      {details && <div className="di-purchase-complete__details">Order #A-1024 · 2 items · Standard shipping</div>}
      <Button fullWidth size="sm" variant="secondary" onPress={() => setDetails((value) => !value)}>
        {details ? "Hide details" : "View details"}
      </Button>
    </section>
  );
}

function PlayerCardDemo() {
  return (
    <section className="di-player-card">
      <img className="di-player-card__bg" src="/pro/fox-player.png" alt="Foxy on the pitch" />
      <div className="di-player-card__content">
        <span className="di-player-card__spacer" aria-hidden="true" />
        <div className="di-player-card__main">
          <h3>Foxy (#9)</h3>
          <div className="di-player-card__stats">
            {[
              ["18", "GLS"],
              ["11", "AST"],
              ["26", "TKL"],
              ["17", "NUTMEGS"],
            ].map(([value, label]) => (
              <div key={label}>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function AgentDisplayDemo({ slug }: { slug: string }) {
  switch (slug) {
    case "surface":
      return (
        <Card title="Surface card" sub="Elevated content on the primary surface.">
          <div className="di-body">Cards provide consistent hierarchy without coupling generated UI to a full component library.</div>
        </Card>
      );
    case "surface-secondary":
      return (
        <Card title="Secondary surface" sub="A quieter layer for grouped content." className="di-card--soft">
          <div className="di-body">Secondary surfaces group related rows without adding another border.</div>
        </Card>
      );
    case "surface-tertiary":
      return (
        <div className="di-surface-stack">
          <div className="di-surface-card" data-level="default">
            <div className="di-title">Primary</div>
            <div className="di-sub">Default surface for cards and panels.</div>
          </div>
          <div className="di-surface-card" data-level="secondary">
            <div className="di-title">Secondary</div>
            <div className="di-sub">Groups content inside a primary surface.</div>
          </div>
          <div className="di-surface-card" data-level="tertiary">
            <div className="di-title">Tertiary</div>
            <div className="di-sub">The quietest layer for nested blocks.</div>
          </div>
        </div>
      );
    case "widget":
      return (
        <Card title="Workspace" sub="A compact widget with two metrics.">
          <div className="di-grid-2" style={{ marginTop: 14 }}>
            <div>
              <div className="di-small">Projects</div>
              <div style={{ fontSize: 24, fontWeight: 650, letterSpacing: "-.03em" }}>24</div>
            </div>
            <div>
              <div className="di-small">Deployments</div>
              <div style={{ fontSize: 24, fontWeight: 650, letterSpacing: "-.03em" }}>1,284</div>
            </div>
          </div>
        </Card>
      );
    case "outline":
      return (
        <Card title="Outline card" sub="A border instead of a shadow." className="di-card--outline">
          <div className="di-body">Useful when the page already has elevation and another shadow would add noise.</div>
        </Card>
      );
    case "plain":
      return (
        <div style={{ maxWidth: 520 }}>
          <div className="di-title">Plain content</div>
          <div className="di-sub">No card, no border. The content carries the hierarchy.</div>
          <div className="di-body">
            A plain block works when the surrounding layout already provides enough structure. Text, spacing and
            weight do the grouping.
          </div>
        </div>
      );
    case "text-content":
      return (
        <Card>
          <div className="di-title">Streaming answers</div>
          <div className="di-body">
            Generated interfaces read best when the text keeps a calm rhythm: one idea per paragraph, short
            sentences, and enough space before the next control.
          </div>
          <div className="di-body">
            Keep labels literal. Let the data carry the emphasis, not the prose.
          </div>
        </Card>
      );
    case "callout":
      return (
        <Card>
          <div className="di-row" style={{ alignItems: "flex-start" }}>
            <span className="di-notify__icon" style={{ width: 34, height: 34, borderRadius: 10 }}>
              <TriangleAlert size={17} aria-hidden="true" />
            </span>
            <div>
              <div className="di-title">Maintenance window</div>
              <div className="di-sub">Deploys are paused until 18:00 UTC.</div>
            </div>
          </div>
        </Card>
      );
    case "images":
      return (
        <div className="di-card" style={{ padding: 0, overflow: "hidden" }}>
          <div className="di-media" style={{ height: 260, borderRadius: 0 }}>
            <MediaThumb src={IMG.banner} alt="Preview" />
            <span className="di-media__chip di-chip di-chip--success">Preview</span>
          </div>
          <div style={{ padding: "14px 16px" }}>
            <div className="di-title">Product preview</div>
            <div className="di-sub">A single image with a caption underneath.</div>
          </div>
        </div>
      );
    case "image-gallery":
      return (
        <Card className="di-card--wide">
          <div className="di-title">Gallery</div>
          <div className="di-sub">One lead image and two supporting shots.</div>
          <div className="di-gallery" style={{ marginTop: 14 }}>
            <div className="di-media">
              <MediaThumb src={IMG.banner} alt="Lead" />
            </div>
            <div className="di-gallery__side">
              <div className="di-media">
                <MediaThumb src={IMG.about} alt="Supporting one" />
              </div>
              <div className="di-media">
                <MediaThumb src={IMG.notify} alt="Supporting two" />
              </div>
            </div>
          </div>
        </Card>
      );
    case "horizontal-image-gallery":
      return (
        <Card className="di-card--wide">
          <div className="di-title">Recent shots</div>
          <div className="di-sub">Scrolls horizontally when the row overflows.</div>
          <div className="di-hgallery" style={{ marginTop: 14 }}>
            {[IMG.banner, IMG.about, IMG.notify, IMG.contributors].map((src) => (
              <div key={src} className="di-media">
                <MediaThumb src={src} alt="Gallery item" />
              </div>
            ))}
          </div>
        </Card>
      );
    case "image-gallery-unreliable-sources":
      return (
        <Card className="di-card--wide">
          <div className="di-title">Gallery with fallbacks</div>
          <div className="di-sub">Broken sources keep their slot instead of collapsing the layout.</div>
          <div className="di-grid-3" style={{ marginTop: 14 }}>
            <div className="di-media" style={{ height: 120 }}>
              <MediaThumb src={IMG.banner} alt="Valid" />
            </div>
            <div className="di-media" style={{ height: 120 }}>
              <MediaThumb src="/missing-image.webp" alt="Missing" />
            </div>
            <div className="di-media" style={{ height: 120 }}>
              <MediaThumb src={IMG.about} alt="Valid" />
            </div>
          </div>
        </Card>
      );
    case "tags":
      return <SelectableTagsDemo />;
    case "list":
      return <ToggleListDemo />;
    case "list-blocks":
      return (
        <Card title="Activity">
          <div className="di-list" style={{ marginTop: 8, gap: 6 }}>
            {["API monitor shipped", "NAS deploy completed", "Docs updated"].map((text) => (
              <div key={text} className="di-list__row" data-block="true">
                {text}
              </div>
            ))}
          </div>
        </Card>
      );
    case "list-blocks-narrow":
      return (
        <Card title="Activity" className="di-card--narrow">
          <div className="di-list" style={{ marginTop: 8, gap: 6 }}>
            {["API monitor shipped", "NAS deploy completed"].map((text) => (
              <div key={text} className="di-list__row" data-block="true">
                {text}
              </div>
            ))}
          </div>
        </Card>
      );
    case "accordion":
      return (
        <Card>
          <Accordion defaultExpandedKeys={["one"]}>
            <Accordion.Item id="one">
              <Accordion.Heading>
                <Accordion.Trigger>
                  What changed?
                  <Accordion.Indicator>
                    <ChevronDown />
                  </Accordion.Indicator>
                </Accordion.Trigger>
              </Accordion.Heading>
              <Accordion.Panel>
                <Accordion.Body>API monitor, balance events and the Base component gallery.</Accordion.Body>
              </Accordion.Panel>
            </Accordion.Item>
            <Accordion.Item id="two">
              <Accordion.Heading>
                <Accordion.Trigger>
                  How do I roll back?
                  <Accordion.Indicator>
                    <ChevronDown />
                  </Accordion.Indicator>
                </Accordion.Trigger>
              </Accordion.Heading>
              <Accordion.Panel>
                <Accordion.Body>The deploy script keeps the previous release and swaps it back on failure.</Accordion.Body>
              </Accordion.Panel>
            </Accordion.Item>
          </Accordion>
        </Card>
      );
    case "steps":
      return (
        <Card title="Deploy" sub="Three steps, one of them current.">
          <div className="di-steps">
            {[
              ["Build", "done"],
              ["Verify", "current"],
              ["Swap", "todo"],
            ].map(([label, state], index) => (
              <div key={label} className="di-step" data-state={state}>
                <span className="di-step__dot">{state === "done" ? <Check size={12} strokeWidth={3} aria-hidden="true" /> : index + 1}</span>
                <span className="di-step__label">{label}</span>
              </div>
            ))}
          </div>
        </Card>
      );
    case "timeline":
      return (
        <Card title="Timeline">
          <div className="di-timeline">
            {[
              ["Deployed v2.4.0", "Today · 14:20", false],
              ["Health check passed", "Today · 14:18", false],
              ["Build started", "Today · 14:12", true],
            ].map(([title, desc, muted]) => (
              <div key={String(title)} className="di-timeline__row">
                <span className="di-timeline__rail">
                  <span className="di-timeline__dot" data-muted={muted === true} />
                </span>
                <div className="di-timeline__body">
                  <div className="di-timeline__title">{title}</div>
                  <div className="di-timeline__desc">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      );
    case "itinerary-timeline":
      return (
        <Card title="Itinerary">
          <div className="di-timeline">
            {[
              ["09:05 · EZE", "Depart Buenos Aires"],
              ["18:40 · SFO", "Arrive San Francisco"],
              ["20:00 · Hotel", "Check in"],
            ].map(([title, desc]) => (
              <div key={String(title)} className="di-timeline__row">
                <span className="di-timeline__rail">
                  <span className="di-timeline__dot" />
                </span>
                <div className="di-timeline__body">
                  <div className="di-timeline__title">{title}</div>
                  <div className="di-timeline__desc">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      );
    case "image-itinerary-timeline":
      return (
        <Card title="Itinerary">
          <div className="di-timeline">
            {[
              [IMG.banner, "EZE · 09:05", "Depart Buenos Aires"],
              [IMG.about, "SFO · 18:40", "Arrive San Francisco"],
              [IMG.notify, "Hotel · 20:00", "Check in"],
            ].map(([src, title, desc]) => (
              <div key={String(title)} className="di-timeline__row">
                <span className="di-timeline__rail">
                  <span className="di-timeline__dot" />
                </span>
                <div className="di-timeline__body" style={{ display: "flex", gap: 10 }}>
                  <div className="di-media" style={{ width: 54, height: 54, flex: "none" }}>
                    <MediaThumb src={String(src)} alt="Stop" />
                  </div>
                  <div>
                    <div className="di-timeline__title">{title}</div>
                    <div className="di-timeline__desc">{desc}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      );
    case "code-block":
      return (
        <Card title="Response" sub="A JSON block with syntax color.">
          <pre className="di-code">
            <span className="k">"status"</span>: <span className="s">"ok"</span>,{"\n"}
            <span className="k">"latency_ms"</span>: <span className="n">12</span>,{"\n"}
            <span className="k">"services"</span>: [<span className="s">"dash"</span>, <span className="s">"api"</span>]
          </pre>
        </Card>
      );
    case "diagram":
      return (
        <Card title="Request path">
          <div className="di-diagram">
            <span className="di-diagram__node">Browser</span>
            <ArrowRight className="di-diagram__arrow" size={16} aria-hidden="true" />
            <span className="di-diagram__node">Tunnel</span>
            <ArrowRight className="di-diagram__arrow" size={16} aria-hidden="true" />
            <span className="di-diagram__node">Hono</span>
            <ArrowRight className="di-diagram__arrow" size={16} aria-hidden="true" />
            <span className="di-diagram__node">SQLite</span>
          </div>
        </Card>
      );
    case "diagram-sequence":
      return (
        <Card title="Deploy sequence">
          <div className="di-diagram di-diagram--sequence">
            <span className="di-diagram__node">Build image</span>
            <ArrowDown className="di-diagram__arrow" size={16} aria-hidden="true" />
            <span className="di-diagram__node">Health check</span>
            <ArrowDown className="di-diagram__arrow" size={16} aria-hidden="true" />
            <span className="di-diagram__node">Atomic swap</span>
          </div>
        </Card>
      );
    case "diagram-fallback":
      return (
        <Card title="Diagram">
          <div className="di-diagram__fallback">Diagram unavailable. The referenced nodes could not be resolved.</div>
        </Card>
      );
    case "tabs":
      return (
        <Card>
          <Tabs defaultSelectedKey="overview">
            <Tabs.ListContainer>
              <Tabs.List aria-label="Details">
                <Tabs.Tab id="overview">
                  Overview
                  <Tabs.Indicator />
                </Tabs.Tab>
                <Tabs.Tab id="services">
                  Services
                  <Tabs.Indicator />
                </Tabs.Tab>
                <Tabs.Tab id="activity">
                  Activity
                  <Tabs.Indicator />
                </Tabs.Tab>
              </Tabs.List>
            </Tabs.ListContainer>
            <Tabs.Panel id="overview">Project summary and ownership.</Tabs.Panel>
            <Tabs.Panel id="services">Services, nodes and health checks.</Tabs.Panel>
            <Tabs.Panel id="activity">Recent deploys and audit events.</Tabs.Panel>
          </Tabs>
        </Card>
      );
    case "composed-primitives":
      return (
        <Card title="Composed primitives">
          <div className="di-grid-2" style={{ marginTop: 12 }}>
            <div className="di-card di-card--soft" style={{ width: "auto", padding: 14 }}>
              <div className="di-small">Uptime</div>
              <div style={{ fontSize: 22, fontWeight: 650 }}>99.9%</div>
            </div>
            <div className="di-card di-card--soft" style={{ width: "auto", padding: 14 }}>
              <div className="di-small">Latency</div>
              <div style={{ fontSize: 22, fontWeight: 650 }}>26 ms</div>
            </div>
          </div>
          <div className="di-tags">
            <span className="di-tag">production</span>
            <span className="di-tag">healthy</span>
          </div>
        </Card>
      );
    case "item-card":
      return (
        <ItemCard
          icon={<HardDrive size={15} aria-hidden="true" />}
          title="Workspace storage"
          desc="72 GB of 100 GB used"
          trail={<span className="di-chip di-chip--warning">72%</span>}
        />
      );
    case "item-card-group":
      return (
        <div className="di-stack" style={{ width: 520, maxWidth: "100%" }}>
          <ItemCard icon={<HardDrive size={15} aria-hidden="true" />} title="Workspace storage" desc="72 GB of 100 GB used" trail={<span className="di-chip di-chip--warning">72%</span>} />
          <ItemCard icon={<RefreshCw size={15} aria-hidden="true" />} title="Automations" desc="58% of monthly allowance" trail={<span className="di-chip di-chip--accent">58%</span>} />
        </div>
      );
    case "product-card":
      return <ProductCardDemo />;
    case "product-grid":
      return (
        <div className="di-product__grid">
          {[
            ["Drift Runner", "$128", "0deg"],
            ["Trail 02", "$142", "18deg"],
            ["City Low", "$96", "-20deg"],
            ["Court Pro", "$118", "38deg"],
          ].map(([name, price, hue]) => (
            <div key={String(name)} className="di-product__tile">
              <div className="di-media di-product__tile-media">
                <img src="/pro/drift-runner.jpg" alt={String(name)} style={{ filter: `hue-rotate(${hue})` }} />
              </div>
              <div className="di-product__tile-body">
                <div className="di-product__tile-name">{name}</div>
                <div className="di-product__tile-price">{price}</div>
              </div>
            </div>
          ))}
        </div>
      );
    case "record-card":
    case "compact-record":
    case "media-record":
      return (
        <div className="di-media-card">
          <div className="di-media-card__top">
            <div className="di-media-card__thumb">
              <MediaThumb src={IMG.about} alt="Record" />
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="di-media-card__title">PEYT Chat</div>
              <div className="di-media-card__meta">Delta Chat · Tauri · updated 2 days ago</div>
            </div>
          </div>
          {slug !== "compact-record" && (
            <div className="di-body" style={{ fontSize: 13, marginTop: 12 }}>
              An end-to-end encrypted messenger built for the studio.
            </div>
          )}
        </div>
      );
    case "product-signals":
      return (
        <Card title="Product signals">
          <div className="di-grid-2" style={{ marginTop: 12 }}>
            <div>
              <div className="di-small">Demand</div>
              <div style={{ fontSize: 22, fontWeight: 650 }}>+18.4%</div>
            </div>
            <div>
              <div className="di-small">Returns</div>
              <div style={{ fontSize: 22, fontWeight: 650 }}>2.1%</div>
            </div>
          </div>
          <div className="di-tags">
            <span className="di-tag">high intent</span>
            <span className="di-tag">wide fit</span>
          </div>
        </Card>
      );
    case "rich-content-tabs":
      return (
        <Card className="di-card--wide">
          <Tabs defaultSelectedKey="details">
            <Tabs.ListContainer>
              <Tabs.List aria-label="Product">
                <Tabs.Tab id="details">
                  Details
                  <Tabs.Indicator />
                </Tabs.Tab>
                <Tabs.Tab id="reviews">
                  Reviews
                  <Tabs.Indicator />
                </Tabs.Tab>
              </Tabs.List>
            </Tabs.ListContainer>
            <Tabs.Panel id="details">
              <div className="di-body">Roomy forefoot, stable heel, and a breathable upper.</div>
              <div className="di-tags">
                <span className="di-tag">wide fit</span>
                <span className="di-tag">everyday</span>
              </div>
            </Tabs.Panel>
            <Tabs.Panel id="reviews">
              <div className="di-body">“True to size. Comfortable on the first walk.”</div>
            </Tabs.Panel>
          </Tabs>
        </Card>
      );
    case "flight-tracker":
      return <FlightCard />;
    case "create-event":
      return <EventCard day="25" month="Apr" title="Design review" meta="Fri · 10:00 · Studio" actions />;
    case "view-event":
      return <EventCard day="25" month="Apr" title="Design review" meta="Fri · 10:00 · Studio · 6 going" />;
    case "event-session":
      return <EventCard day="25" month="Apr" title="Agent UI deep dive" meta="10:00–10:45 · Room 2" />;
    case "playlist":
      return (
        <Card title="Focus playlist" sub="12 tracks · 48 min">
          <div className="di-playlist">
            {[
              ["01", "Aerial", "4:12"],
              ["02", "Night Drive", "3:48"],
              ["03", "Soft Focus", "5:02"],
              ["04", "Low Orbit", "4:26"],
            ].map(([n, name, time]) => (
              <div key={String(n)} className="di-playlist__row">
                <span>{n}</span>
                <strong>{name}</strong>
                <span className="di-playlist__time">{time}</span>
              </div>
            ))}
          </div>
        </Card>
      );
    case "ride-status":
      return (
        <Card title="Driver on the way" sub="A blue sedan · 3 min away">
          <div className="di-grid-2" style={{ marginTop: 12 }}>
            <div>
              <div className="di-small">Pickup</div>
              <div className="di-body" style={{ marginTop: 2 }}>Office</div>
            </div>
            <div>
              <div className="di-small">Drop-off</div>
              <div className="di-body" style={{ marginTop: 2 }}>Home</div>
            </div>
          </div>
        </Card>
      );
    case "purchase-items":
      return (
        <Card title="Order summary">
          <div className="di-purchase" style={{ marginTop: 12 }}>
            {[
              ["Drift Runner", "$128.00"],
              ["Express shipping", "$12.00"],
              ["Tax", "$9.80"],
            ].map(([name, price]) => (
              <div key={String(name)} className="di-purchase__row">
                <span>{name}</span>
                <span>{price}</span>
              </div>
            ))}
            <div className="di-purchase__total">
              <span>Total</span>
              <span>$149.80</span>
            </div>
          </div>
        </Card>
      );
    case "channel-message":
      return (
        <Card>
          <div className="di-channel">
            <span className="di-channel__avatar">N</span>
            <div style={{ minWidth: 0 }}>
              <div className="di-channel__meta">Alex Chen · 14:20</div>
              <div className="di-channel__bubble">The deploy is done. Health checks are green across all nodes.</div>
            </div>
          </div>
        </Card>
      );
    case "purchase-complete":
      return <PurchaseCompleteDemo />;
    case "player-card":
      return <PlayerCardDemo />;
    case "view-event":
      return <EventCard day="25" month="Apr" title="Design review" meta="Fri · 10:00 · Studio · 6 going" />;
    case "event-session":
      return <EventCard day="25" month="Apr" title="Agent UI deep dive" meta="10:00–10:45 · Room 2" />;
    case "enable-notification":
      return <EnableNotificationDemo />;
    case "weather-current":
      return <WeatherCard />;
    case "weather-forecast":
      return <WeatherCard forecast />;
    case "map-interactive-map":
      return (
        <div className="di-map">
          <ProMap height={420} markers={[{ id: "studio", lng: -122.392, lat: 37.771, label: "Studio", tone: "accent", pulse: true }]} />
        </div>
      );
    case "map-real-map":
      return (
        <div className="di-map">
          <ProMap height={420} center={[2.3522, 48.8566]} zoom={12} markers={[{ id: "paris", lng: 2.3522, lat: 48.8566, label: "Paris", tone: "accent" }]} />
        </div>
      );
    case "map-walking-route":
      return (
        <div className="di-map">
          <ProMap
            height={420}
            fit
            lines={[
              {
                id: "walk",
                coordinates: [
                  [-122.393, 37.77],
                  [-122.394, 37.773],
                  [-122.397, 37.776],
                  [-122.4, 37.78],
                ],
                tone: "accent",
              },
            ]}
            markers={[
              { id: "start", lng: -122.393, lat: 37.77, label: "Start", tone: "success" },
              { id: "end", lng: -122.4, lat: 37.78, label: "End", tone: "danger" },
            ]}
          />
        </div>
      );
    case "map-flight-arc":
      return (
        <div className="di-map">
          <ProMap
            height={420}
            fit
            lines={[
              {
                id: "flight",
                coordinates: [
                  [-58.3816, -34.6037],
                  [-40, -10],
                  [-122.4194, 37.7749],
                ],
                tone: "accent",
              },
            ]}
            markers={[
              { id: "eze", lng: -58.3816, lat: -34.6037, label: "EZE", tone: "success" },
              { id: "sfo", lng: -122.4194, lat: 37.7749, label: "SFO", tone: "danger" },
            ]}
          />
        </div>
      );
    case "message-sources-single-web-source":
      return <SourceList count={1} />;
    case "message-sources-collapsed-sources":
      return <SourceList count={2} titled />;
    case "message-sources-expanded-sources":
      return <SourceList count={4} titled expanded />;
    case "message-sources-mixed-web-and-documents":
      return <SourceList count={4} titled mixed />;
    case "message-sources-grounded-document-citations":
      return <SourceList count={3} titled expanded />;
    case "message-sources-long-titles-and-fallbacks":
      return <SourceList count={4} titled long />;
    default:
      return null;
  }
}