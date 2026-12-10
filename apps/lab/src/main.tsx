import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
// HeroUI v3 预编译样式（免 Tailwind）。路径与原站一致：包 exports 未暴露 dist 根文件。
import "../node_modules/@heroui/styles/dist/heroui.min.css";
import "@fontsource-variable/inter";
import "./lab.css";
import App from "./App";
import { getColorModePref, resolveColorMode, syncHtmlColorAttrs } from "@peyt/heroui-pro-remake/lib/theme";

// 首屏防闪：React 挂载前先写 html 的 data-theme / data-color-mode。
syncHtmlColorAttrs(resolveColorMode(getColorModePref()));

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("#root missing");

const basename = import.meta.env.BASE_URL.replace(/\/$/, "");

createRoot(rootEl).render(
  <StrictMode>
    <BrowserRouter basename={basename === "" ? undefined : basename}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
