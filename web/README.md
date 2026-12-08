# BabyCare Agent · B 端门店智能导购 Web（M0）

React + TypeScript 的可运行前端骨架，基于 Artideck 上的 Design System、7 张页面画板与 PRD。

## 当前范围（M0）

- 今日 / 接待工作台 / 资源库 / 顾客档案 / 订单 五个一级路由
- 开单确认 Modal（mock 金额、库存、促销、支付）
- mock 数据 + 交互演示：队列进入接待、加入/移除方案、开单、订单筛选、顾客切换、回访任务
- Design System CSS variables；1280 / 1440 / 1920 响应式基础

## 启动

```bash
cd web
npm install --ignore-scripts
node node_modules/typescript/bin/tsc -p tsconfig.build.json
node node_modules/rollup/dist/bin/rollup -c
node server.mjs
```

打开 <http://127.0.0.1:5173>。

> 当前 Windows 沙箱禁止 esbuild 启动子进程（`spawn EPERM`），所以没有用 Vite dev server；改用 `tsc + Rollup + 静态 Node 服务`。在正常开发机上仍可切换到 Vite。

## 修改样式

CSS 在 `src/styles/`。修改后复制到静态目录：

```powershell
Copy-Item src/styles/tokens.css,src/styles/app.css,src/styles/pages.css public/styles -Force
```

## 目录

```
web/
  src/
    components/   AppShell / Modal / ProductCard / CheckoutModal / Toast
    pages/        Today / Reception / Library / Customer / Orders
    data/         mock 数据
    styles/       tokens + app + pages
  public/         静态入口、app.js、styles
  server.mjs      无子进程的静态服务
```

## 说明

- 这是 M0 前端，不连接真实后端；数据来自 `src/data/mock.ts`。
- 后端按技术方案为 Spring Boot 4.2 / Java 21；本机 JDK21 在 `F:\ayd\jdk-21`，后续接入时使用。
- 视觉与交互基线：Artideck 页面设计 `a-page-design`；产品范围：PRD v1.0。
