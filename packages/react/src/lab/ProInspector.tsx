// /pro 右侧参数面板（2026-12-05，用户要求「加一个右侧参数调节面板，调节圆角等可配置参数，使用 HeroUI」）。
// 只作用于实验室：改 --pro-* 变量与 data 属性，不改站点壳层。
import { ArrowRotateLeft, Sliders, Xmark } from "@gravity-ui/icons";
import { Button, Slider, Switch, Tooltip } from "@heroui/react";

export interface ProLabSettings {
  radius: number;
  /** false = 每个组件用自己的默认圆角；true = 用 radius 统一覆盖 */
  uniformRadius: boolean;
  hue: number;
  shadow: boolean;
  g3: boolean;
  motion: boolean;
}

export const PRO_SETTINGS_DEFAULT: ProLabSettings = {
  radius: 16,
  uniformRadius: false,
  hue: 254,
  shadow: true,
  g3: false,
  motion: true,
};

export const PRO_SETTINGS_KEY = "peyt-pro-lab-settings-v3";

/** 各组件官方默认圆角：参数面板默认按组件取值，不做全站统一。 */
const COMPONENT_DEFAULT_RADIUS: Record<string, number> = {
  "": 12,
  "cell-select": 12,
  "cell-switch": 12,
  "cell-slider": 12,
  "cell-color-picker": 12,
  "chat-tool": 12,
  "chat-attachment": 12,
  "chat-source": 24,
  "chat-message-actions": 24,
  "list-view": 20,
  "action-bar": 24,
  "approval-card": 24,
  "inline-select": 22,
  "native-select": 12,
  "chat-message": 16,
  "model-selector": 16,
  "chat-list-view": 16,
  "chat-conversation": 16,
  "prompt-input": 16,
  "markdown": 16,
  "hover-card": 16,
  "segment": 20,
  "reasoning": 10,
  "file-tree": 8,
  "data-grid": 12,
  "kanban": 12,
  "map": 8,
  "context-menu": 24,
  "holo-card": 28,
};

export function proDefaultRadius(slug: string): number {
  return COMPONENT_DEFAULT_RADIUS[slug] ?? 16;
}

export function ProInspector({
  settings,
  onChange,
  onClose,
  defaultRadius = 16,
}: {
  settings: ProLabSettings;
  onChange: (next: ProLabSettings) => void;
  onClose: () => void;
  defaultRadius?: number;
}) {
  function set<K extends keyof ProLabSettings>(key: K, value: ProLabSettings[K]) {
    onChange({ ...settings, [key]: value });
  }

  return (
    <aside className="pro-inspector" aria-label="实验室参数调节">
      <div className="pro-inspector__head">
        <div className="pro-inspector__title">
          <span className="pro-inspector__title-mark" aria-hidden="true">
            <Sliders width={14} height={14} />
          </span>
          <span>
            <strong>参数调节</strong>
            <em>实时作用到当前实验室</em>
          </span>
        </div>
        <div className="pro-inspector__head-actions">
          <Tooltip delay={0} closeDelay={0}>
            <Tooltip.Trigger>
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label="恢复默认参数"
                className="pro-inspector__icon-btn"
                onPress={() => onChange({ ...PRO_SETTINGS_DEFAULT, radius: defaultRadius })}
              >
                <ArrowRotateLeft width={14} height={14} />
              </Button>
            </Tooltip.Trigger>
            <Tooltip.Content>恢复默认参数</Tooltip.Content>
          </Tooltip>
          <Tooltip delay={0} closeDelay={0}>
            <Tooltip.Trigger>
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label="收起参数面板"
                className="pro-inspector__icon-btn"
                onPress={onClose}
              >
                <Xmark width={14} height={14} />
              </Button>
            </Tooltip.Trigger>
            <Tooltip.Content>收起参数面板</Tooltip.Content>
          </Tooltip>
        </div>
      </div>

      <div className="pro-inspector__body">
        <div className="pro-inspector__field">
          <div className="pro-inspector__field-head">
            <span>卡片圆角</span>
            <span className="pro-inspector__value">{settings.uniformRadius ? `${Math.round(settings.radius)}px` : `默认 ${defaultRadius}px`}</span>
          </div>
          <Slider
            aria-label="卡片圆角"
            value={settings.uniformRadius ? settings.radius : defaultRadius}
            minValue={0}
            maxValue={24}
            step={1}
            onChange={(value) => {
              if (typeof value === "number") {
                onChange({ ...settings, uniformRadius: true, radius: value });
              }
            }}
            className="pro-inspector__slider"
          >
            <Slider.Track>
              <Slider.Fill />
              <Slider.Thumb />
            </Slider.Track>
          </Slider>
          <div className="pro-inspector__range"><span>0</span><span>12</span><span>24</span></div>
        </div>

        <div className="pro-inspector__field">
          <div className="pro-inspector__field-head">
            <span className="pro-inspector__field-label">
              主色
              <i
                className="pro-inspector__swatch"
                style={{ background: `oklch(0.6204 0.195 ${settings.hue})` }}
                aria-hidden="true"
              />
            </span>
            <span className="pro-inspector__value">{Math.round(settings.hue)}°</span>
          </div>
          <Slider
            aria-label="主色色相"
            value={settings.hue}
            minValue={0}
            maxValue={360}
            step={1}
            onChange={(value) => {
              if (typeof value === "number") set("hue", value);
            }}
            className="pro-inspector__slider pro-inspector__slider--hue"
          >
            <Slider.Track>
              <Slider.Fill />
              <Slider.Thumb />
            </Slider.Track>
          </Slider>
          <div className="pro-inspector__range"><span>0°</span><span>180°</span><span>360°</span></div>
        </div>

        <div className="pro-inspector__section-label">显示效果</div>
        <div className="pro-inspector__toggles">
          <div className="pro-inspector__toggle-row">
            <button
              type="button"
              className="pro-inspector__toggle-label"
              onClick={() => set("uniformRadius", !settings.uniformRadius)}
            >
              <span>
                统一圆角
                <em>关闭时用各组件默认圆角</em>
              </span>
            </button>
            <Switch
              aria-label="统一圆角"
              isSelected={settings.uniformRadius}
              onChange={(selected) => onChange({ ...settings, uniformRadius: selected, radius: selected ? defaultRadius : settings.radius })}
              className="pro-inspector__switch"
            >
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
              </Switch.Content>
            </Switch>
          </div>
          <div className="pro-inspector__toggle-row">
            <button
              type="button"
              className="pro-inspector__toggle-label"
              onClick={() => set("shadow", !settings.shadow)}
            >
              <span>
                投影
                <em>卡片与浮层的软阴影</em>
              </span>
            </button>
            <Switch
              aria-label="投影"
              isSelected={settings.shadow}
              onChange={(selected) => set("shadow", selected)}
              className="pro-inspector__switch"
            >
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
              </Switch.Content>
            </Switch>
          </div>
          <div className="pro-inspector__toggle-row">
            <button
              type="button"
              className="pro-inspector__toggle-label"
              onClick={() => set("g3", !settings.g3)}
            >
              <span>
                G3 曲率
                <em>superellipse 连续圆角</em>
              </span>
            </button>
            <Switch
              aria-label="G3 曲率"
              isSelected={settings.g3}
              onChange={(selected) => set("g3", selected)}
              className="pro-inspector__switch"
            >
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
              </Switch.Content>
            </Switch>
          </div>
          <div className="pro-inspector__toggle-row">
            <button
              type="button"
              className="pro-inspector__toggle-label"
              onClick={() => set("motion", !settings.motion)}
            >
              <span>
                动效
                <em>扫光、展开与滑块动画</em>
              </span>
            </button>
            <Switch
              aria-label="动效"
              isSelected={settings.motion}
              onChange={(selected) => set("motion", selected)}
              className="pro-inspector__switch"
            >
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
              </Switch.Content>
            </Switch>
          </div>
        </div>
      </div>

      <div className="pro-inspector__summary">
        <i
          className="pro-inspector__summary-dot"
          style={{ background: `oklch(0.6204 0.195 ${settings.hue})` }}
          aria-hidden="true"
        />
        <div className="pro-inspector__summary-text">
          <strong>当前预览</strong>
          <span>
            {settings.uniformRadius ? `${Math.round(settings.radius)}px 统一圆角` : `组件默认 ${defaultRadius}px`}
            {" · "}
            主色 {Math.round(settings.hue)}°
          </span>
          <span>
            投影{settings.shadow ? "开" : "关"} · G3 {settings.g3 ? "开" : "关"} · 动效{settings.motion ? "开" : "关"}
          </span>
        </div>
      </div>
    </aside>
  );
}
