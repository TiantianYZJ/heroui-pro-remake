// HeroUI Pro 复刻 · Carousel 示例内容（只服务 /pro/carousel 实验室页，不属于组件本体）
// - 数字卡片：官方示例 = p-1 外框 + HeroUI Card（radius 24）+ aspect-square 居中数字（2xl / 4xl）
// - 图片幻灯片：官方示例 = overflow hidden + 24px 圆角包一层 + object-cover 的图；
//   官方图来自外链 CDN，这里改用自绘的扁平球鞋插画，保证页面零外链、离线可看。
import type { ReactNode } from "react";
import { Card } from "@heroui/react";

/** 数字卡片幻灯片（官方 Multiple Slides / Infinite Loop / Autoplay / API Access 用的就是它）。 */
export function ProCarouselNumberSlide({
  value,
  size = "lg",
}: {
  value: number;
  size?: "lg" | "md";
}) {
  return (
    <div className="pro-carousel__pad">
      <Card className="pro-carousel__card">
        <Card.Content className="pro-carousel__card-content">
          <span
            className={`pro-carousel__number pro-carousel__number--${size}`}
          >
            {value}
          </span>
        </Card.Content>
      </Card>
    </div>
  );
}

const SHOE_BODY = "#b9bdc5";
const SHOE_DARK = "#6d7179";
const SOLE = "#ffffff";
const SOLE_SHADE = "#eceef1";
const BACKDROP = "#f4f5f6";

/** 侧视球鞋（鞋跟在左、鞋尖在右），画在 320×180 的局部坐标里。 */
function SideShoe({ shade = 0 }: { shade?: number }) {
  return (
    <g>
      <ellipse cx="160" cy="166" rx="148" ry="8" fill="rgba(15, 23, 42, 0.10)" />
      <path
        d="M16 146h288a16 16 0 0 1 0 32H40a24 24 0 0 1-24-24z"
        fill={SOLE}
      />
      <path d="M16 146h288a16 16 0 0 1 16 16H16a16 16 0 0 1 0-16z" fill={SOLE_SHADE} />
      <path
        d="M18 146C10 108 22 72 46 50c20 6 40 14 60 10 12-16 26-32 42-36 18 10 34 32 58 52 34 28 72 44 100 54 12 4 16 12 14 16z"
        fill={SHOE_BODY}
      />
      <path
        d="M46 50c20 6 40 14 60 10 12-16 26-32 42-36-6 16-16 32-28 44-22 8-54 2-74-18z"
        fill={SHOE_DARK}
      />
      <g stroke="#f6f7f8" strokeWidth="5" strokeLinecap="round">
        <path d="M134 72l30-10" />
        <path d="M152 90l32-10" />
        <path d="M172 106l32-10" />
        <path d="M194 120l30-8" />
      </g>
      <path d="M198 94c36 12 66 26 90 36-20 2-50-4-80-18z" fill="#f3f4f6" />
      {shade > 0 && (
        <path
          d="M18 146C10 108 22 72 46 50c20 6 40 14 60 10 12-16 26-32 42-36 18 10 34 32 58 52 34 28 72 44 100 54 12 4 16 12 14 16z"
          fill={`rgba(15, 23, 42, ${shade})`}
        />
      )}
    </g>
  );
}

/** 俯视球鞋（鞋尖朝上）。 */
function TopShoe() {
  return (
    <g>
      <path
        d="M40 60c0-34 26-52 60-52s60 18 60 52v96c0 34-26 58-60 58s-60-24-60-58z"
        fill={SHOE_BODY}
      />
      <path
        d="M56 60c0-26 20-40 44-40s44 14 44 40v20c0 22-18 34-44 34s-44-12-44-34z"
        fill={SHOE_DARK}
      />
      <g stroke="#f6f7f8" strokeWidth="6" strokeLinecap="round">
        <path d="M84 96h72" />
        <path d="M84 122h72" />
        <path d="M84 148h72" />
        <path d="M84 174h72" />
      </g>
      <path d="M56 214c0-14 20-22 44-22s44 8 44 22v8c0 18-18 28-44 28s-44-10-44-28z" fill={SOLE} />
    </g>
  );
}

/** 后视鞋跟（带提带）。 */
function HeelShoe() {
  return (
    <g>
      <ellipse cx="60" cy="196" rx="56" ry="7" fill="rgba(15, 23, 42, 0.10)" />
      <path d="M12 156h96v26a14 14 0 0 1-14 14H26a14 14 0 0 1-14-14z" fill={SOLE} />
      <path d="M12 156h96v12H12z" fill={SOLE_SHADE} />
      <path d="M16 156C14 110 22 74 34 58h52c12 16 20 52 18 98z" fill={SHOE_BODY} />
      <path d="M34 58c8-10 44-10 52 0-6 8-46 8-52 0z" fill={SHOE_DARK} />
      <path d="M54 62h12v44H54z" fill={SHOE_DARK} />
      <path d="M52 96h16v14H52z" fill="#f3f4f6" />
    </g>
  );
}

/** 鞋底（人字纹）。 */
function SoleShoe() {
  return (
    <g>
      <path
        d="M40 30c0-18 22-28 50-28s50 10 50 28v70c0 22 6 40 6 62 0 26-22 44-56 44s-56-18-56-44c0-22 6-40 6-62z"
        fill={SOLE}
        stroke="#dcdfe4"
        strokeWidth="3"
      />
      <g stroke="#c9cdd4" strokeWidth="4" strokeLinecap="round">
        <path d="M56 44l34 14 34-14" />
        <path d="M56 70l34 14 34-14" />
        <path d="M56 96l34 14 34-14" />
        <path d="M56 122l34 14 34-14" />
        <path d="M52 148l38 14 38-14" />
        <path d="M50 174l40 14 40-14" />
      </g>
    </g>
  );
}

const VIEWS: { alt: string; draw: () => ReactNode }[] = [
  {
    alt: "Sneakers front view",
    draw: () => (
      <>
        <g transform="translate(8 96) scale(0.94)">
          <SideShoe shade={0.12} />
        </g>
        <g transform="translate(88 150) scale(0.9)">
          <SideShoe />
        </g>
      </>
    ),
  },
  {
    alt: "Sneakers side view",
    draw: () => (
      <g transform="translate(40 120)">
        <SideShoe />
      </g>
    ),
  },
  {
    alt: "Sneakers back view",
    draw: () => (
      <>
        <g transform="translate(52 104) scale(1.1)">
          <HeelShoe />
        </g>
        <g transform="translate(220 120) scale(1.1)">
          <HeelShoe />
        </g>
      </>
    ),
  },
  {
    alt: "Sneakers top view",
    draw: () => (
      <>
        <g transform="translate(46 70) scale(1.02)">
          <TopShoe />
        </g>
        <g transform="translate(196 70) scale(1.02)">
          <TopShoe />
        </g>
      </>
    ),
  },
  {
    alt: "Sneakers detail view",
    draw: () => (
      <g transform="translate(-150 -150) scale(2)">
        <SideShoe />
      </g>
    ),
  },
  {
    alt: "Sneakers sole view",
    draw: () => (
      <g transform="translate(100 78) scale(1.02)">
        <SoleShoe />
      </g>
    ),
  },
];

export const PRO_CAROUSEL_SHOE_VIEWS = VIEWS.length;

/** 图片幻灯片：24px 圆角包一层，里面是 1:1（或 4:3）的插画。 */
export function ProCarouselImageSlide({
  view,
  wide = false,
}: {
  view: number;
  wide?: boolean;
}) {
  const item = VIEWS[Math.max(0, Math.min(VIEWS.length - 1, view - 1))];
  return (
    <div className={`pro-carousel__media${wide ? " pro-carousel__media--wide" : ""}`}>
      <svg
        viewBox="0 0 400 400"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={item.alt}
        className="pro-carousel__art"
      >
        <rect width="400" height="400" fill={BACKDROP} />
        {item.draw()}
      </svg>
    </div>
  );
}

/** 缩略图里的同款插画（64×64，object-cover）。 */
export function ProCarouselImageThumb({ view }: { view: number }) {
  const item = VIEWS[Math.max(0, Math.min(VIEWS.length - 1, view - 1))];
  return (
    <svg
      viewBox="0 0 400 400"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="pro-carousel__art"
    >
      <rect width="400" height="400" fill={BACKDROP} />
      {item.draw()}
    </svg>
  );
}
