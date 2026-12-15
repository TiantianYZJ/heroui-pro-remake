// HeroUI Pro 复刻 · Map（2026-12-05）
// 官方实测（Storybook）：420 高的圆角描边容器；maplibre 画布 + 加载圈（20px spinner）+ 16×16 标记点；
// 右下角三组竖排按钮（缩放 32×64、定位 32×32、全屏 32×32）；弹出层 153×88；左上一张 230 宽覆盖卡（标题 14·600 / 描述 12·16 muted / 三列指标）；
// 右下角 OpenFreeMap 版权信息。官方用 maplibre-gl + https://tiles.openfreemap.org/styles/positron（免密钥），这里同款开源库。
// 地图库按需动态 import（独立 chunk）；瓦片 / WebGL 失败时显示静态兜底，不往控制台报错。
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode, type Ref } from "react";
import type * as maplibregl from "maplibre-gl";
// 地图库的 worker 地址是运行时算出来的，Vite 无法静态分析；用 ?url 让它作为独立资源发出，再显式指给地图库
import mapWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { Tooltip } from "@heroui/react";
import { LocateFixed, Maximize2, Minus, Plus } from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";
import "../styles/pro.css";
import "./pro-map.css";

export type ProMapTone = "accent" | "success" | "warning" | "danger";

export interface ProMapMarker {
  id: string;
  lng: number;
  lat: number;
  /** 显示成胶囊标签（房源价格等）；不传则是 16px 圆点 */
  label?: string;
  tone?: ProMapTone;
  popup?: { title: string; description?: string; meta?: string };
  /** 默认打开弹层 */
  open?: boolean;
  pulse?: boolean;
}

export interface ProMapProps {
  center?: [number, number];
  zoom?: number;
  /** 自动缩放到所有要素 */
  fit?: boolean;
  markers?: ProMapMarker[];
  lines?: { id: string; coordinates: [number, number][]; tone?: ProMapTone; dashed?: boolean }[];
  zones?: { id: string; coordinates: [number, number][][]; tone?: ProMapTone }[];
  heat?: { lng: number; lat: number; weight: number }[];
  /** 沿路线移动的追踪点 */
  track?: { coordinates: [number, number][]; seconds?: number };
  style?: "light" | "dark";
  height?: number;
  controls?: boolean;
  overlay?: ReactNode;
  ariaLabel?: string;
}

const STYLE_URL = { light: "https://tiles.openfreemap.org/styles/positron", dark: "https://tiles.openfreemap.org/styles/fiord" } as const;
const TONE_COLOR: Record<ProMapTone, string> = { accent: "#3b82f6", success: "#22c55e", warning: "#f59e0b", danger: "#ef4444" };

function popupNode(popup: NonNullable<ProMapMarker["popup"]>): HTMLElement {
  const root = document.createElement("div");
  root.className = "pro-map__popup";
  const title = document.createElement("strong");
  title.textContent = popup.title;
  root.append(title);
  if (popup.description) {
    const desc = document.createElement("span");
    desc.textContent = popup.description;
    root.append(desc);
  }
  if (popup.meta) {
    const meta = document.createElement("em");
    meta.textContent = popup.meta;
    root.append(meta);
  }
  return root;
}

function interpolate(line: [number, number][], t: number): [number, number] {
  if (line.length === 0) return [0, 0];
  if (line.length === 1) return line[0] ?? [0, 0];
  const scaled = Math.min(line.length - 1, Math.max(0, t * (line.length - 1)));
  const index = Math.floor(scaled);
  const a = line[index] ?? [0, 0];
  const b = line[Math.min(line.length - 1, index + 1)] ?? a;
  const f = scaled - index;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

export function ProMap({ center = [-122.392, 37.771], zoom = 13, fit = false, markers = [], lines = [], zones = [], heat = [], track, style = "light", height = 420, controls = true, overlay, ariaLabel = "Map" }: ProMapProps) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const lib = useRef<typeof maplibregl | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [inView, setInView] = useState(false);

  // 只在接近视口时创建地图（12 个 story 同时开 WebGL 上下文太重），离开视口就销毁
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "300px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 初始化地图
  useEffect(() => {
    if (!inView) {
      setLoading(true);
      return;
    }
    let cancelled = false;
    let instance: maplibregl.Map | null = null;
    void (async () => {
      try {
        const mod = await import("maplibre-gl");
        if (cancelled || !canvas.current) return;
        const gl: typeof maplibregl = mod;
        gl.setWorkerUrl(mapWorkerUrl);
        lib.current = gl;
        instance = new gl.Map({
          container: canvas.current,
          style: STYLE_URL[style],
          center,
          zoom,
          attributionControl: { compact: true },
        });
        // 吞掉瓦片 / 字体等网络错误，避免往控制台报错
        instance.on("error", (event: unknown) => {
          const message = (event as { error?: { message?: string } })?.error?.message ?? "";
          if (message.includes("style")) setFailed(true);
        });
        instance.on("load", () => {
          if (!cancelled) setLoading(false);
        });
        map.current = instance;
      } catch {
        if (!cancelled) {
          setFailed(true);
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
      map.current = null;
      instance?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [style, inView]);

  // 要素：线 / 区域 / 热力 / 标记 / 追踪
  useEffect(() => {
    const m = map.current;
    const gl = lib.current;
    if (!m || !gl || loading) return;
    const added: string[] = [];
    const features: GeoJSON.Feature[] = [];
    for (const line of lines) {
      features.push({ type: "Feature", properties: { color: TONE_COLOR[line.tone ?? "accent"], dashed: line.dashed ? 1 : 0 }, geometry: { type: "LineString", coordinates: line.coordinates } });
    }
    for (const zone of zones) {
      features.push({ type: "Feature", properties: { color: TONE_COLOR[zone.tone ?? "accent"] }, geometry: { type: "Polygon", coordinates: zone.coordinates } });
    }
    if (features.length > 0) {
      m.addSource("pro-map-features", { type: "geojson", data: { type: "FeatureCollection", features } });
      added.push("pro-map-features");
      m.addLayer({ id: "pro-map-zones", type: "fill", source: "pro-map-features", filter: ["==", ["geometry-type"], "Polygon"], paint: { "fill-color": ["get", "color"], "fill-opacity": 0.16 } });
      m.addLayer({ id: "pro-map-zone-lines", type: "line", source: "pro-map-features", filter: ["==", ["geometry-type"], "Polygon"], paint: { "line-color": ["get", "color"], "line-width": 2 } });
      m.addLayer({ id: "pro-map-lines", type: "line", source: "pro-map-features", filter: ["all", ["==", ["geometry-type"], "LineString"], ["==", ["get", "dashed"], 0]], paint: { "line-color": ["get", "color"], "line-width": 3 } });
      m.addLayer({ id: "pro-map-lines-dashed", type: "line", source: "pro-map-features", filter: ["all", ["==", ["geometry-type"], "LineString"], ["==", ["get", "dashed"], 1]], paint: { "line-color": ["get", "color"], "line-width": 3, "line-dasharray": [2, 2] } });
    }
    if (heat.length > 0) {
      m.addSource("pro-map-heat", {
        type: "geojson",
        data: { type: "FeatureCollection", features: heat.map((point) => ({ type: "Feature", properties: { weight: point.weight }, geometry: { type: "Point", coordinates: [point.lng, point.lat] } })) },
      });
      added.push("pro-map-heat");
      m.addLayer({ id: "pro-map-heat-layer", type: "circle", source: "pro-map-heat", paint: { "circle-radius": ["interpolate", ["linear"], ["get", "weight"], 0, 10, 1, 34], "circle-color": TONE_COLOR.accent, "circle-opacity": 0.28, "circle-blur": 0.9 } });
    }

    const created: maplibregl.Marker[] = [];
    for (const marker of markers) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "pro-map__marker";
      el.dataset.tone = marker.tone ?? "accent";
      el.dataset.pulse = marker.pulse ? "true" : undefined;
      el.setAttribute("aria-label", marker.popup?.title ?? marker.label ?? "标记");
      if (marker.label) el.textContent = marker.label;
      const instance = new gl.Marker({ element: el }).setLngLat([marker.lng, marker.lat]).addTo(m);
      if (marker.popup) {
        const popup = new gl.Popup({ closeButton: true, closeOnClick: false, offset: 12, className: "pro-map__popup-wrap" })
          .setLngLat([marker.lng, marker.lat])
          .setDOMContent(popupNode(marker.popup));
        instance.setPopup(popup);
        if (marker.open) instance.togglePopup();
      }
      created.push(instance);
    }

    let frame = 0;
    let tracker: maplibregl.Marker | null = null;
    if (track && track.coordinates.length > 1) {
      const el = document.createElement("span");
      el.className = "pro-map__marker";
      el.dataset.tone = "danger";
      el.dataset.pulse = "true";
      tracker = new gl.Marker({ element: el }).setLngLat(track.coordinates[0] ?? [0, 0]).addTo(m);
      const seconds = track.seconds ?? 18;
      const start = performance.now();
      const step = (now: number) => {
        const t = ((now - start) / 1000 / seconds) % 1;
        tracker?.setLngLat(interpolate(track.coordinates, t));
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }

    if (fit) {
      const bounds = new gl.LngLatBounds();
      markers.forEach((marker) => bounds.extend([marker.lng, marker.lat]));
      lines.forEach((line) => line.coordinates.forEach((point) => bounds.extend(point)));
      zones.forEach((zone) => zone.coordinates.forEach((ring) => ring.forEach((point) => bounds.extend(point))));
      heat.forEach((point) => bounds.extend([point.lng, point.lat]));
      if (!bounds.isEmpty()) m.fitBounds(bounds, { padding: 48, maxZoom: 14, duration: 0 });
    }

    return () => {
      cancelAnimationFrame(frame);
      tracker?.remove();
      created.forEach((marker) => marker.remove());
      for (const id of ["pro-map-zones", "pro-map-zone-lines", "pro-map-lines", "pro-map-lines-dashed", "pro-map-heat-layer"]) if (m.getLayer(id)) m.removeLayer(id);
      for (const id of added) if (m.getSource(id)) m.removeSource(id);
    };
  }, [markers, lines, zones, heat, track, fit, loading]);

  const control = (label: string, icon: ReactNode, onClick: () => void, first = false, last = false) => (
    <Tooltip delay={0} closeDelay={0}>
      <Tooltip.Trigger
        render={(props) => {
          const { ref, ...rest } = props;
          return (
            <button
              {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
              ref={ref as Ref<HTMLButtonElement>}
              type="button"
              className="pro-map__control"
              aria-label={label}
              data-first={first ? "true" : undefined}
              data-last={last ? "true" : undefined}
              onClick={onClick}
            >
              {icon}
            </button>
          );
        }}
      />
      <Tooltip.Content placement="left" offset={8} className="pro-tooltip">
        {label}
      </Tooltip.Content>
    </Tooltip>
  );

  return (
    <div ref={box} className="pro-map" style={{ height }} data-loading={loading ? "true" : undefined} data-failed={failed ? "true" : undefined}>
      <div ref={canvas} className="pro-map__canvas" role="region" aria-label={ariaLabel} />
      {loading ? (
        <div className="pro-map__loader" data-slot="map-loader">
          <span className="pro-map__spinner" role="status" aria-label="Loading" />
        </div>
      ) : null}
      {failed ? <div className="pro-map__fallback">地图瓦片暂时无法加载，显示静态底图。</div> : null}
      {controls ? (
        <div className="pro-map__controls" data-position="bottom-right" data-slot="map-controls">
          <div className="pro-map__control-group" role="group" aria-label="缩放">
            {control("放大", <Plus size={16} />, () => map.current?.zoomIn(), true)}
            {control("缩小", <Minus size={16} />, () => map.current?.zoomOut(), false, true)}
          </div>
          <div className="pro-map__control-group" role="group" aria-label="定位">
            {control("回到中心", <LocateFixed size={16} />, () => map.current?.flyTo({ center, zoom, duration: 600 }), true, true)}
          </div>
          <div className="pro-map__control-group" role="group" aria-label="全屏">
            {control("全屏", <Maximize2 size={16} />, () => {
              if (document.fullscreenElement) void document.exitFullscreen();
              else void box.current?.requestFullscreen?.();
            }, true, true)}
          </div>
        </div>
      ) : null}
      {overlay ? <div className="pro-map__overlay">{overlay}</div> : null}
    </div>
  );
}

export function ProMapCard({ title, description, metrics }: { title: string; description?: string; metrics: { value: string; label: string }[] }) {
  return (
    <div className="pro-map__card">
      <div className="pro-map__card-head">
        <strong className="pro-map__card-title">{title}</strong>
        {description ? <span className="pro-map__card-desc">{description}</span> : null}
      </div>
      <div className="pro-map__card-metrics">
        {metrics.map((metric) => (
          <span key={metric.label} className="pro-map__metric">
            <strong>{metric.value}</strong>
            <em>{metric.label}</em>
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- 示例数据（旧金山 Mission Bay 一带）
const SF: [number, number] = [-122.392, 37.771];
const STORES: ProMapMarker[] = [
  { id: "s1", lng: -122.3965, lat: 37.7745, tone: "accent", popup: { title: "Mission Bay", description: "450 Berry St", meta: "0.4 km · Open" }, open: true },
  { id: "s2", lng: -122.389, lat: 37.7765, tone: "success", popup: { title: "SoMa", description: "820 Townsend St", meta: "1.1 km · Open" } },
  { id: "s3", lng: -122.401, lat: 37.768, tone: "warning", popup: { title: "Potrero Hill", description: "1200 18th St", meta: "1.8 km · Closing" } },
  { id: "s4", lng: -122.385, lat: 37.766, tone: "accent", popup: { title: "Dogpatch", description: "2300 3rd St", meta: "2.3 km · Open" } },
];
const FLEET: ProMapMarker[] = [
  { id: "v1", lng: -122.395, lat: 37.772, tone: "success", label: "V-12", popup: { title: "V-12", description: "En route · 32 km/h" } },
  { id: "v2", lng: -122.388, lat: 37.769, tone: "warning", label: "V-07", popup: { title: "V-07", description: "Idle · 4 min" } },
  { id: "v3", lng: -122.399, lat: 37.776, tone: "danger", label: "V-21", popup: { title: "V-21", description: "Stopped · check engine" } },
];
const ROUTE: [number, number][] = [
  [-122.399, 37.776],
  [-122.396, 37.774],
  [-122.392, 37.771],
  [-122.388, 37.769],
  [-122.385, 37.766],
];
const ZONE_A: [number, number][] = [
  [-122.4, 37.767],
  [-122.39, 37.767],
  [-122.39, 37.775],
  [-122.4, 37.775],
  [-122.4, 37.767],
];
const ZONE_B: [number, number][] = [
  [-122.389, 37.765],
  [-122.38, 37.765],
  [-122.38, 37.772],
  [-122.389, 37.772],
  [-122.389, 37.765],
];
const AIRPORTS: ProMapMarker[] = [
  { id: "sfo", lng: -122.379, lat: 37.621, tone: "accent", label: "SFO" },
  { id: "oak", lng: -122.271, lat: 37.712, tone: "accent", label: "OAK" },
  { id: "sjc", lng: -121.929, lat: 37.363, tone: "accent", label: "SJC" },
];
const WORLD: ProMapMarker[] = [
  { id: "w1", lng: 139.69, lat: 35.69, tone: "accent", popup: { title: "Tokyo", description: "3 reporters" } },
  { id: "w2", lng: -0.12, lat: 51.5, tone: "success", popup: { title: "London", description: "5 reporters" } },
  { id: "w3", lng: -74.0, lat: 40.7, tone: "warning", popup: { title: "New York", description: "8 reporters" } },
  { id: "w4", lng: 116.4, lat: 39.9, tone: "accent", popup: { title: "Beijing", description: "4 reporters" } },
  { id: "w5", lng: 151.2, lat: -33.87, tone: "danger", popup: { title: "Sydney", description: "1 reporter" } },
];
const INCIDENTS: ProMapMarker[] = [
  { id: "i1", lng: -122.394, lat: 37.773, tone: "danger", pulse: true, popup: { title: "Signal outage", description: "Reported 4 min ago", meta: "Severity 2" }, open: true },
  { id: "i2", lng: -122.387, lat: 37.77, tone: "warning", pulse: true, popup: { title: "Slow traffic", description: "Reported 12 min ago", meta: "Severity 4" } },
  { id: "i3", lng: -122.398, lat: 37.768, tone: "success", popup: { title: "Resolved", description: "Closed 1 h ago" } },
];
const LISTINGS: ProMapMarker[] = [
  { id: "p1", lng: -122.395, lat: 37.774, tone: "accent", label: "$1.2M", popup: { title: "450 Berry St", description: "2 bd · 2 ba · 98 m²" }, open: true },
  { id: "p2", lng: -122.389, lat: 37.771, tone: "accent", label: "$890K", popup: { title: "820 Townsend St", description: "1 bd · 1 ba · 62 m²" } },
  { id: "p3", lng: -122.398, lat: 37.767, tone: "accent", label: "$1.6M", popup: { title: "1200 18th St", description: "3 bd · 2 ba · 132 m²" } },
  { id: "p4", lng: -122.386, lat: 37.775, tone: "accent", label: "$740K", popup: { title: "2300 3rd St", description: "Studio · 41 m²" } },
];
const HEAT = Array.from({ length: 40 }, (_, i) => ({ lng: -122.4 + ((i * 37) % 100) / 100 * 0.02, lat: 37.765 + ((i * 53) % 100) / 100 * 0.012, weight: ((i * 7) % 10) / 10 }));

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

/** /pro/map 页面。 */
export function ProMapPage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">数据展示</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>Map</h1>
        <p>基于 maplibre-gl 的地图：标记与弹层、路线、覆盖区域、热力、实时追踪，右下角缩放 / 定位 / 全屏控件，左上角可叠加信息卡。</p>
      </header>

      <Section title="默认" note="官方 Default · 标记 + 弹层 + 覆盖卡 + 控件">
        <ProMap
          center={SF}
          markers={[
            { id: "m1", lng: -122.396, lat: 37.774, tone: "success", popup: { title: "Pickup", description: "450 Berry St", meta: "ETA 3 min" }, open: true },
            { id: "m2", lng: -122.39, lat: 37.77, tone: "accent", popup: { title: "Stop 2", description: "820 Townsend St" } },
            { id: "m3", lng: -122.386, lat: 37.767, tone: "warning", popup: { title: "Dropoff", description: "2300 3rd St" } },
          ]}
          lines={[{ id: "route", coordinates: ROUTE }]}
          overlay={<ProMapCard title="Route planner" description="Mission Bay dispatch" metrics={[{ value: "7m", label: "ETA" }, { value: "3", label: "Stops" }, { value: "3.7", label: "Km" }]} />}
        />
      </Section>
      <Section title="门店定位" note="官方 Store Locator">
        <ProMap center={SF} markers={STORES} fit overlay={<ProMapCard title="4 stores" description="Within 3 km" metrics={[{ value: "3", label: "Open" }, { value: "1", label: "Closing" }, { value: "0.4", label: "Nearest km" }]} />} />
      </Section>
      <Section title="车队调度" note="官方 Fleet Dispatch · 车辆 + 路线">
        <ProMap center={SF} markers={FLEET} lines={[{ id: "r", coordinates: ROUTE, tone: "accent", dashed: true }]} overlay={<ProMapCard title="Fleet" description="3 vehicles" metrics={[{ value: "1", label: "En route" }, { value: "1", label: "Idle" }, { value: "1", label: "Alert" }]} />} />
      </Section>
      <Section title="活动运营" note="官方 Event Operations · 场地 + 区域">
        <ProMap center={SF} zones={[{ id: "z", coordinates: [ZONE_A], tone: "accent" }]} markers={[{ id: "e1", lng: -122.395, lat: 37.771, tone: "accent", label: "Stage A", popup: { title: "Stage A", description: "Main stage · 2,400 cap" }, open: true }]} overlay={<ProMapCard title="Event" description="Mission Bay Park" metrics={[{ value: "2.4k", label: "Capacity" }, { value: "1", label: "Stage" }, { value: "18", label: "Crew" }]} />} />
      </Section>
      <Section title="覆盖区域" note="官方 Coverage Zones · 多边形">
        <ProMap center={SF} zones={[{ id: "a", coordinates: [ZONE_A], tone: "accent" }, { id: "b", coordinates: [ZONE_B], tone: "success" }]} overlay={<ProMapCard title="Coverage" description="2 zones" metrics={[{ value: "94%", label: "Zone A" }, { value: "88%", label: "Zone B" }, { value: "2", label: "Zones" }]} />} />
      </Section>
      <Section title="航线" note="官方 Flight Paths · 机场 + 航线">
        <ProMap center={[-122.1, 37.55]} zoom={9} fit markers={AIRPORTS} lines={[{ id: "f1", coordinates: [[-122.379, 37.621], [-122.271, 37.712]], tone: "accent" }, { id: "f2", coordinates: [[-122.379, 37.621], [-121.929, 37.363]], tone: "warning", dashed: true }]} overlay={<ProMapCard title="Flights" description="Bay Area" metrics={[{ value: "3", label: "Airports" }, { value: "2", label: "Routes" }, { value: "0", label: "Delayed" }]} />} />
      </Section>
      <Section title="全球新闻室" note="官方 Global Newsroom · 自动适配全球视野">
        <ProMap center={[20, 25]} zoom={1.4} fit markers={WORLD} />
      </Section>
      <Section title="事件监控" note="官方 Incident Monitor · 脉冲标记">
        <ProMap center={SF} markers={INCIDENTS} overlay={<ProMapCard title="Incidents" description="Live" metrics={[{ value: "1", label: "Critical" }, { value: "1", label: "Warning" }, { value: "1", label: "Resolved" }]} />} />
      </Section>
      <Section title="实时访客" note="官方 Live Visitors · 大量圆点">
        <ProMap center={SF} heat={HEAT.slice(0, 24)} overlay={<ProMapCard title="Visitors" description="Last 30 min" metrics={[{ value: "1,284", label: "Active" }, { value: "3m", label: "Avg stay" }, { value: "24", label: "Hotspots" }]} />} />
      </Section>
      <Section title="房源" note="官方 Property Listings · 价格胶囊">
        <ProMap center={SF} markers={LISTINGS} overlay={<ProMapCard title="Listings" description="Mission Bay" metrics={[{ value: "4", label: "Homes" }, { value: "$1.1M", label: "Median" }, { value: "2", label: "Beds avg" }]} />} />
      </Section>
      <Section title="实时追踪" note="官方 Live Tracking · 沿路线移动">
        <ProMap center={SF} track={{ coordinates: ROUTE, seconds: 16 }} lines={[{ id: "t", coordinates: ROUTE, tone: "danger", dashed: true }]} overlay={<ProMapCard title="Courier" description="En route" metrics={[{ value: "2.1", label: "Km left" }, { value: "6m", label: "ETA" }, { value: "28", label: "km/h" }]} />} />
      </Section>
      <Section title="热力图" note="官方 Heatmap · 权重圆">
        <ProMap center={SF} heat={HEAT} overlay={<ProMapCard title="Density" description="Requests" metrics={[{ value: "40", label: "Points" }, { value: "0.9", label: "Peak" }, { value: "1.2", label: "Km²" }]} />} />
      </Section>
    </div>
  );
}
