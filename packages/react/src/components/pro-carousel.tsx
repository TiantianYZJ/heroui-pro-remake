// HeroUI Pro 复刻 · Carousel（2026-12-05）
// 依据公开 Storybook 的真实 DOM 与计算样式独立重写，不复制 Pro 源码 / 样式表文本：
// - 结构：region（tabindex 0）→ viewport-wrapper（relative）→ viewport（overflow hidden）
//         → content（flex + translate3d 轨道）→ item（role=group / aria-roledescription=slide）
// - 左右钮：HeroUI Button（sm / tertiary / icon-only → 官方实测 32×32、radius 24、
//           悬停背景 100ms cubic-bezier(0,0,0.2,1)、按下 scale .98 250ms）
//           in-place 贴边 20px；modal 外置 −60px（官方实测 left/right −60px）
// - 圆点 tablist：8×8、gap 8、margin-top 16；选中 --pro-primary，未选中 --pro-soft，背景 0.2s
// - 缩略图条：ScrollShadow（horizontal / fade / size 40），padding 4、margin 16 −4 0、gap 12；
//             64×64、radius 16、选中 2px 描边、悬停 opacity .85、按下 scale .95（均 0.15s）
// - 切页：官方是逐帧 JS 弹簧（content 无 CSS transition），实测拟合
//         1−p = 1.675·e^(−t/132ms) − 0.675·e^(−2t/132ms)，起步速度 0.325·D/τ，约 1.5s 收敛
// - 循环：DOM 仍是 n 个 item 且平时线性排布；回绕时把落后超过一整圈的 item 前移一圈，
//         往回绕则先把当前位置无动画平移一圈再退到目标位（与官方 prev 回绕实测一致）
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { Button, ScrollShadow } from "@heroui/react";
import { ChevronLeft, ChevronRight } from "@gravity-ui/icons";
import { AppTooltip } from "./AppTooltip";
// 先引 pro.css 再引本组件样式：保证组件样式在通用样式之后加载，开发与构建的层叠顺序一致
import "../styles/pro.css";
import "./pro-carousel.css";
import {
  ProCarouselImageSlide,
  ProCarouselImageThumb,
  ProCarouselNumberSlide,
} from "./pro-carousel-demo";

export interface ProCarouselSlide {
  id: string;
  /** 幻灯片内容 */
  content: ReactNode;
  /** 缩略图内容；缺省时用 content */
  thumbnail?: ReactNode;
}

export interface ProCarouselProps {
  slides: ProCarouselSlide[];
  /** in-place：箭头叠在视口内；modal：箭头外置、纵向居中堆叠 */
  variant?: "in-place" | "modal";
  /** 每屏可见张数（官方 Multiple Slides = 3） */
  slidesPerView?: number;
  /** 首尾回绕（官方 Infinite Loop / Autoplay） */
  loop?: boolean;
  /**
   * 首尾禁用箭头。官方两个 story 实测不一致：
   * Default（in-place）首尾箭头仍可点（点了不动），Multiple Slides 首尾箭头 disabled。
   */
  disableEdgeArrows?: boolean;
  /** 自动播放间隔（ms）；官方 Autoplay 实测 2000ms */
  autoplayDelay?: number;
  showArrows?: boolean;
  showDots?: boolean;
  showThumbnails?: boolean;
  /** 官方 API Access：外部读当前页 */
  onIndexChange?: (index: number) => void;
  className?: string;
}

/** 弹簧时间常数（ms）与起步速度系数：官方逐帧轨迹拟合值 */
const SPRING_TAU = 132;
const SPRING_KICK = 0.325;
/**
 * 收敛阈值（单位：页）。官方在剩余约 0.01px 时停住（384px 页 → 2.6e-5 页，300px 页 → 3.3e-5 页），
 * 实测约 1.4–1.5s 收敛；取 3e-5 页，1.4s 左右落位。
 */
const SETTLE_DISTANCE = 3e-5;
const SETTLE_VELOCITY = 1e-6;

interface TrackAnimation {
  c1: number;
  c2: number;
  start: number;
  raf: number;
}

/** 解析解的瞬时速度（单位 / ms），用于连续点击时保持速度连续。 */
function velocityAt(anim: TrackAnimation, now: number): number {
  const t = Math.max(0, now - anim.start);
  const e1 = Math.exp(-t / SPRING_TAU);
  const e2 = e1 * e1;
  return (-anim.c1 * e1 - 2 * anim.c2 * e2) / SPRING_TAU;
}

const mod = (value: number, total: number) => ((value % total) + total) % total;

/** 跳页方向：next / prev 按用户意图走，jump（圆点、缩略图）取环形最短路 */
type ProCarouselDirection = "next" | "prev" | "jump";

export function ProCarousel({
  slides,
  variant = "in-place",
  slidesPerView = 1,
  loop = false,
  disableEdgeArrows = false,
  autoplayDelay,
  showArrows = true,
  showDots = false,
  showThumbnails = false,
  onIndexChange,
  className,
}: ProCarouselProps) {
  const count = slides.length;
  const perView = Math.max(1, Math.min(slidesPerView, Math.max(1, count)));
  const ring = loop && perView === 1 && count > 1;
  const maxIndex = ring ? count - 1 : Math.max(0, count - perView);
  const dotCount = perView === 1 ? count : maxIndex + 1;

  const [index, setIndex] = useState(0);
  const [pos, setPos] = useState(0);
  const posRef = useRef(0);
  const indexRef = useRef(0);
  const animRef = useRef<TrackAnimation | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const writePos = useCallback((next: number) => {
    posRef.current = next;
    setPos(next);
  }, []);

  const stop = useCallback(() => {
    const anim = animRef.current;
    if (anim !== null) {
      cancelAnimationFrame(anim.raf);
      animRef.current = null;
    }
  }, []);

  const reducedMotion = useCallback(() => {
    if (typeof window === "undefined") return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    const lab = rootRef.current?.closest("[data-pro-motion]");
    return lab?.getAttribute("data-pro-motion") === "off";
  }, []);

  /** 用解析弹簧从当前位移动到 target；连续触发时沿用当前速度。 */
  const runTo = useCallback(
    (target: number) => {
      const from = posRef.current;
      if (Math.abs(target - from) < 1e-6) {
        stop();
        writePos(target);
        return;
      }
      if (reducedMotion()) {
        stop();
        writePos(target);
        return;
      }
      const now = performance.now();
      const prev = animRef.current;
      const v0 =
        prev === null ? (SPRING_KICK * (target - from)) / SPRING_TAU : velocityAt(prev, now);
      const x0 = from - target;
      const c1 = 2 * x0 + v0 * SPRING_TAU;
      const c2 = -(x0 + v0 * SPRING_TAU);
      stop();
      const anim: TrackAnimation = { c1, c2, start: now, raf: 0 };
      const frame = () => {
        const t = performance.now() - anim.start;
        const e1 = Math.exp(-t / SPRING_TAU);
        const e2 = e1 * e1;
        const x = c1 * e1 + c2 * e2;
        const v = (-c1 * e1 - 2 * c2 * e2) / SPRING_TAU;
        if ((Math.abs(x) < SETTLE_DISTANCE && Math.abs(v) < SETTLE_VELOCITY) || t > 4000) {
          animRef.current = null;
          // 环形轨道收敛后把位置折回 [0, count)，画面不变
          writePos(ring ? mod(target, count) : target);
          return;
        }
        writePos(target + x);
        anim.raf = requestAnimationFrame(frame);
      };
      anim.raf = requestAnimationFrame(frame);
      animRef.current = anim;
    },
    [count, reducedMotion, ring, stop, writePos],
  );

  /**
   * 跳到真实页码。环形轨道上不越过 0：往回绕时先把当前位置无动画平移一圈（画面不变），
   * 再退到目标位——与官方实测一致（prev 回绕时 content 从 −n·step 退到 −(n−1)·step）。
   */
  const goTo = useCallback(
    (real: number, direction: ProCarouselDirection = "jump") => {
      const clamped = ring ? mod(real, count) : Math.max(0, Math.min(maxIndex, real));
      let from = posRef.current;
      let target = clamped;
      if (ring) {
        const forward = mod(clamped - from, count);
        if (forward !== 0) {
          const backward = count - forward;
          const goBackward =
            direction === "prev" || (direction === "jump" && backward < forward);
          target = from + (goBackward ? -backward : forward);
          if (target < 0) {
            from += count;
            target += count;
            writePos(from);
          }
        }
      }
      indexRef.current = clamped;
      setIndex(clamped);
      onIndexChange?.(clamped);
      runTo(target);
    },
    [count, maxIndex, onIndexChange, ring, runTo, writePos],
  );

  const next = useCallback(() => {
    const current = indexRef.current;
    if (current >= maxIndex) {
      if (ring) goTo(0, "next");
      return;
    }
    goTo(current + 1, "next");
  }, [goTo, maxIndex, ring]);

  const previous = useCallback(() => {
    const current = indexRef.current;
    if (current <= 0) {
      if (ring) goTo(count - 1, "prev");
      return;
    }
    goTo(current - 1, "prev");
  }, [count, goTo, ring]);

  // 自动播放（官方实测：悬停不暂停，间隔 2000ms，末页回绕到首页）
  useEffect(() => {
    if (autoplayDelay === undefined || autoplayDelay <= 0 || count < 2) return;
    const id = window.setInterval(next, autoplayDelay);
    return () => window.clearInterval(id);
  }, [autoplayDelay, count, next]);

  // 官方缩略图条不自动滚动（实测选中第 6 张时 scrollLeft 仍为 0），这里保持一致
  useEffect(() => stop, [stop]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      previous();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    }
  };

  const stepPercent = 100 / perView;
  /**
   * 环形轨道上第 i 项要前移的整圈数：平时保持线性排布（与官方一致），
   * 只有该项落后当前位超过一整圈时才前移一圈，让回绕时画面连续。
   */
  const itemTurns = (i: number) => (ring && i - pos < -(count - 1) ? count : 0);

  return (
    <div
      ref={rootRef}
      className={`pro-carousel pro-carousel--${variant}${className !== undefined ? ` ${className}` : ""}`}
      role="region"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={onKeyDown}
      style={{ "--pro-carousel-per-view": perView } as CSSProperties}
    >
      <div className="pro-carousel__viewport-wrapper">
        <div className="pro-carousel__viewport">
          <div
            className="pro-carousel__content"
            style={{ transform: `translate3d(${(-pos * stepPercent).toFixed(4)}%, 0, 0)` }}
          >
            {slides.map((slide, i) => {
              const turns = itemTurns(i);
              return (
                <div
                  key={slide.id}
                  className="pro-carousel__item"
                  role="group"
                  aria-roledescription="slide"
                  style={turns === 0 ? undefined : { transform: `translate3d(${turns * 100}%, 0, 0)` }}
                >
                  {slide.content}
                </div>
              );
            })}
          </div>
        </div>
        {showArrows && (
          <>
            <AppTooltip content="Previous slide" direct>
              <Button
                isIconOnly
                size="sm"
                variant="tertiary"
                className="pro-carousel__arrow pro-carousel__arrow--previous"
                aria-label="Previous slide"
                isDisabled={disableEdgeArrows && !ring && index <= 0}
                onPress={previous}
              >
                <ChevronLeft width={16} height={16} aria-hidden="true" />
              </Button>
            </AppTooltip>
            <AppTooltip content="Next slide" direct>
              <Button
                isIconOnly
                size="sm"
                variant="tertiary"
                className="pro-carousel__arrow pro-carousel__arrow--next"
                aria-label="Next slide"
                isDisabled={disableEdgeArrows && !ring && index >= maxIndex}
                onPress={next}
              >
                <ChevronRight width={16} height={16} aria-hidden="true" />
              </Button>
            </AppTooltip>
          </>
        )}
      </div>
      {showDots && dotCount > 1 && (
        <div className="pro-carousel__dots" role="tablist" aria-label="Slide indicators">
          {Array.from({ length: dotCount }, (_, i) => (
            <AppTooltip key={i} content={`Go to slide ${i + 1}`} triggerStyle={{ flex: "none" }}>
              <button
                type="button"
                className="pro-carousel__dot"
                data-selected={i === index ? "true" : undefined}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => goTo(i)}
              />
            </AppTooltip>
          ))}
        </div>
      )}
      {showThumbnails && (
        <ScrollShadow
          orientation="horizontal"
          hideScrollBar
          size={40}
          className="pro-carousel__thumbnails"
          role="tablist"
          aria-label="Slide thumbnails"
        >
          {slides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              className="pro-carousel__thumbnail"
              data-selected={i === index ? "true" : undefined}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => goTo(i)}
            >
              {slide.thumbnail ?? slide.content}
            </button>
          ))}
        </ScrollShadow>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- 实验室页

const SHOE_SLIDES: ProCarouselSlide[] = Array.from({ length: 6 }, (_, i) => ({
  id: `shoe-${i + 1}`,
  content: <ProCarouselImageSlide view={i + 1} />,
  thumbnail: <ProCarouselImageThumb view={i + 1} />,
}));

const SHOE_SLIDES_WIDE: ProCarouselSlide[] = Array.from({ length: 6 }, (_, i) => ({
  id: `shoe-wide-${i + 1}`,
  content: <ProCarouselImageSlide view={i + 1} wide />,
  thumbnail: <ProCarouselImageThumb view={i + 1} />,
}));

const numberSlides = (total: number, size: "lg" | "md"): ProCarouselSlide[] =>
  Array.from({ length: total }, (_, i) => ({
    id: `number-${size}-${i + 1}`,
    content: <ProCarouselNumberSlide value={i + 1} size={size} />,
  }));

const MULTI_SLIDES = numberSlides(8, "md");
const LOOP_SLIDES = numberSlides(5, "lg");
const AUTOPLAY_SLIDES = numberSlides(5, "lg");
const API_SLIDES = numberSlides(5, "lg");

/** /pro/carousel 页面。 */
export function ProCarouselPage() {
  const [apiIndex, setApiIndex] = useState(0);
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">数据展示</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>轮播 Carousel</h1>
        <p>
          轮播：视口 + 轨道（translate3d）+ 左右钮（32×32 tertiary）+ 圆点 tablist（8px）+ 横向
          ScrollShadow 缩略图条（64×64，选中 2px 描边）。in-place 与 modal 两种类型，支持多张同屏、
          首尾回绕、自动播放与外部读页码；切页为逐帧弹簧（τ≈132ms，约 1.5s 收敛）。
        </p>
      </header>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>Default</h2>
          <span>in-place · 6 张 · 圆点 + 缩略图条</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <div className="pro-carousel-demo">
            <ProCarousel slides={SHOE_SLIDES} showDots showThumbnails />
          </div>
        </div>
      </section>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>Type: Modal</h2>
          <span>modal · 箭头外置 −60px · 缩略图条居中溢出</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <div className="pro-carousel-demo pro-carousel-demo--modal">
            <ProCarousel slides={SHOE_SLIDES_WIDE} variant="modal" showThumbnails />
          </div>
        </div>
      </section>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>Multiple Slides</h2>
          <span>每屏 3 张 · 8 张卡片 · 首尾禁用</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <div className="pro-carousel-demo">
            <ProCarousel slides={MULTI_SLIDES} slidesPerView={3} disableEdgeArrows />
          </div>
        </div>
      </section>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>Infinite Loop</h2>
          <span>环形轨道 · 首尾回绕</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <div className="pro-carousel-demo pro-carousel-demo--xs">
            <ProCarousel slides={LOOP_SLIDES} loop />
          </div>
        </div>
      </section>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>Autoplay</h2>
          <span>每 2000ms 自动切页 · 圆点 · 悬停不暂停</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <div className="pro-carousel-demo pro-carousel-demo--xs">
            <ProCarousel
              slides={AUTOPLAY_SLIDES}
              loop
              autoplayDelay={2000}
              showArrows={false}
              showDots
            />
          </div>
        </div>
      </section>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>API Access</h2>
          <span>onIndexChange 外部读页码</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <div className="pro-carousel-stack">
            <ProCarousel slides={API_SLIDES} onIndexChange={setApiIndex} />
            <p className="pro-carousel__caption">{`Slide ${apiIndex + 1} of ${API_SLIDES.length}`}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
