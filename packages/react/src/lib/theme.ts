// 主题偏好：跟随系统 / 浅色 / 深色。
//
// 与原站 lib/theme.ts 同源、按独立仓库收口：
// - 只保留浅/深两档解析，供复刻组件与实验室读取；
// - localStorage 键改成独立命名，避免与宿主站点的主题偏好串台；
// - 不依赖站点 favicon 资源。
import { useEffect, useState } from "react";

export type ColorModePref = "auto" | "light" | "dark";

const KEY = "peyt.heroui-replica.colorMode";
const mq = typeof window === "undefined" ? undefined : window.matchMedia?.("(prefers-color-scheme: dark)");

const PREFS: readonly ColorModePref[] = ["auto", "light", "dark"];

export const COLOR_MODE_OPTIONS: { value: ColorModePref; label: string; hint: string }[] = [
  { value: "auto", label: "跟随系统", hint: "跟随电脑的浅色 / 深色设置自动切换" },
  { value: "light", label: "浅色", hint: "始终使用浅色" },
  { value: "dark", label: "深色", hint: "始终使用深色" },
];

export function getColorModePref(): ColorModePref {
  if (typeof localStorage === "undefined") return "auto";
  const v = localStorage.getItem(KEY);
  return PREFS.find((p) => p === v) ?? "auto";
}

export function setColorModePref(p: ColorModePref): void {
  if (typeof localStorage !== "undefined") localStorage.setItem(KEY, p);
}

/** 偏好 → 实际配色（跟随系统时看 prefers-color-scheme）。 */
export function resolveColorMode(p: ColorModePref): "light" | "dark" {
  if (p === "light") return "light";
  if (p === "dark") return "dark";
  return mq?.matches ? "dark" : "light";
}

const sysListeners = new Set<() => void>();
mq?.addEventListener?.("change", () => sysListeners.forEach((l) => l()));

const prefListeners = new Set<() => void>();

export function subscribeColorModePref(listener: () => void): () => void {
  sysListeners.add(listener);
  prefListeners.add(listener);
  return () => {
    sysListeners.delete(listener);
    prefListeners.delete(listener);
  };
}

/** [当前偏好, 设置偏好, 解析后的实际模式（auto 跟随系统并响应系统切换）] */
export function useColorModePref(): [ColorModePref, (p: ColorModePref) => void, "light" | "dark"] {
  const [pref, setPrefState] = useState<ColorModePref>(getColorModePref);
  const [resolved, setResolved] = useState<"light" | "dark">(resolveColorMode(pref));

  useEffect(
    () =>
      subscribeColorModePref(() => {
        const latest = getColorModePref();
        setPrefState((cur) => (cur === latest ? cur : latest));
      }),
    [],
  );

  useEffect(() => {
    const onSys = () => setResolved(resolveColorMode(pref));
    setResolved(resolveColorMode(pref));
    mq?.addEventListener?.("change", onSys);
    return () => mq?.removeEventListener?.("change", onSys);
  }, [pref]);

  const setPref = (next: ColorModePref) => {
    setColorModePref(next);
    setPrefState(next);
    prefListeners.forEach((l) => l());
  };

  return [pref, setPref, resolved];
}

/** 同步 html 属性：HeroUI 主题块与复刻令牌都以此为锚点。 */
export function syncHtmlColorAttrs(mode: "light" | "dark"): void {
  const html = document.documentElement;
  html.setAttribute("data-color-mode", mode);
  html.setAttribute("data-theme", mode);
  html.classList.toggle("dark", mode === "dark");
  html.classList.toggle("light", mode === "light");
}
