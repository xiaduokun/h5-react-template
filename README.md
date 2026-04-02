# H5 内嵌 App React 项目框架（Umi 风格约定）

面向“App 内嵌 WebView 的 H5 项目”的 React 工程化脚手架：约定式目录 + 配置式路由 + 基础运行时能力（request/bridge/storage），让团队按固定套路持续迭代。

## 技术栈

- 构建：Vite + React + TypeScript
- 路由：react-router（默认 Hash Router，适配 WebView/静态资源）
- 状态：zustand（轻量、可分模块）
- 规范：ESLint + Prettier + EditorConfig

## 目录约定

```
src/
  app/                应用级：路由、启动、运行时配置
  bridge/             与 App 通信的 JSBridge（协议可替换）
  layouts/            布局组件（类似 umi layouts）
  pages/              页面（按路由粒度拆分）
  services/           数据层：request + API 聚合
  store/              状态（按业务拆分多个 store）
  styles/             全局样式
  types/              全局类型声明（assets/global）
  utils/              工具（env/storage/flexible 等）
```

约定说明：
- `pages/**/index.tsx`：页面入口；不做跨页复用
- `components/`（如后续增加）：可复用 UI 组件，必须与业务解耦
- `services/api/*`（如后续增加）：按业务域聚合接口（不要在组件内拼 URL）

## 路由（配置式，靠近 umi）

路由集中在 [routes.tsx](file:///Users/xiaduokun/Documents/trae_projects/quick-react-cli/src/app/routes.tsx)：
- `layouts` 作为父级路由的 `element`
- 子路由以页面组件为单位
- 默认使用 `createHashRouter`（内嵌/静态部署更稳）。如你的宿主 App 已做 history 处理，可切换到 `createBrowserRouter`

## 环境变量

- `.env*` 使用 `VITE_` 前缀
- 示例：
  - `VITE_APP_ENV`：dev/test/pre/prod（或任意字符串）
  - `VITE_API_BASE`：API base（开发可用 `/api` 配合代理）

类型在 [vite-env.d.ts](file:///Users/xiaduokun/Documents/trae_projects/quick-react-cli/src/vite-env.d.ts) 中维护。

## 数据层（request + API）

基础请求封装在 [request.ts](file:///Users/xiaduokun/Documents/trae_projects/quick-react-cli/src/services/request.ts)：
- 默认 JSON
- 支持超时（AbortController）
- 自动携带 Token（可按你们的鉴权方案改造：Header/Query/签名等）

团队约定：
- 组件内只调用 `services/*` 暴露的方法，不直接 `fetch(url)`
- 接口响应/请求体定义 TypeScript 类型，避免 `any`

## JSBridge（与宿主 App 通信）

示例实现见 [bridge/index.ts](file:///Users/xiaduokun/Documents/trae_projects/quick-react-cli/src/bridge/index.ts)：
- 采用 `postMessage` 协议，并用 `id` 做请求-响应匹配
- 兼容 `ReactNativeWebView.postMessage` / `webkit.messageHandlers.native.postMessage` / `Android.postMessage` 三种常见入口

落地建议（团队规范）：
- Bridge 只提供 `callNative(method, params)`，业务不要直接触碰 `window.xxx`
- 和 iOS/Android 统一消息协议：`{type,id,method,params}` / `{type,id,ok,data,error}`

## H5 内嵌适配要点（建议标准化）

- 资源路径：Vite `base: "./"`，避免 WebView/子路径下资源 404
- 安全区：CSS 使用 `env(safe-area-inset-*)`
- 适配：默认提供 `setupFlexible()`（以 375 为基准设置根字体），团队统一用 `rem` 或按你们现有方案替换
- 路由：优先 Hash Router，避免宿主无法处理 history 回退/刷新
- 白屏与兜底：提供 `404` 页面，建议后续加入 ErrorBoundary + 监控上报

## 代码规范（建议作为团队约定）

- 命名：组件/页面 PascalCase；hooks `useXxx`；文件夹与文件名保持一致
- 分层：页面只做编排；业务逻辑下沉到 `services/store/utils`
- 样式：默认 CSS Modules；页面样式就近放置；禁止全局污染
- 提交：建议使用 `feat/fix/chore/refactor/docs/test` 前缀；每个 PR 必须过 lint + build

## 作为脚手架使用（放到 GitLab 后一条命令拉取）

把本仓库推到你们的 GitLab（例如：`git@gitlab.xxx.com:fe/h5-app-template.git`），后续创建新项目推荐两种方式：

方式 A：保留 git 历史（最简单）

```bash
git clone --depth 1 git@gitlab.xxx.com:fe/h5-app-template.git my-h5-app
```

方式 B：当作“模板”使用（拉取后清掉 .git，更像脚手架）

```bash
git clone --depth 1 git@gitlab.xxx.com:fe/h5-app-template.git my-h5-app && cd my-h5-app && rm -rf .git
```

然后安装依赖并启动：

```bash
cd my-h5-app
npm i
npm run dev
```

## 开发

```bash
npm i
npm run dev
```

```bash
npm run lint
npm run build
```
