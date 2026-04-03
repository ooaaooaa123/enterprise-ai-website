# 技术架构文档

## 技术栈选型

| 技术 | 版本 | 说明 |
|------|------|------|
| Next.js | 15.x | App Router、Server Components、内置缓存 |
| React | 19.x | 与 Next.js 15 配套 |
| TypeScript | 5.x | strict 模式 |
| Tailwind CSS | 4.x | 原子化 CSS，与 Next.js 官方推荐对齐 |
| next-intl | 3.x | 国际化路由与翻译（中英双语） |
| next-mdx-remote | 5.x | 服务端 MDX 解析与渲染 |
| gray-matter | 4.x | MDX frontmatter 解析 |

> 不引入额外状态管理库（Zustand/Redux）。页面级状态用 Server Components 解决，局部交互状态用 React `useState` / `useReducer`，全局轻量状态（如语言切换）通过 URL 参数传递。

---

## 项目目录结构

```
ssr/                            ← 项目根目录
├── app/                        ← Next.js App Router 核心目录
│   ├── [locale]/               ← 国际化动态路由段
│   │   ├── layout.tsx          ← 带导航、页脚的 locale layout
│   │   ├── page.tsx            ← 首页
│   │   ├── products/
│   │   │   ├── page.tsx
│   │   │   └── [slug]/page.tsx
│   │   ├── solutions/
│   │   │   ├── page.tsx
│   │   │   └── [slug]/page.tsx
│   │   ├── blog/
│   │   │   ├── page.tsx
│   │   │   └── [slug]/page.tsx
│   │   ├── about/page.tsx
│   │   └── contact/page.tsx
│   ├── layout.tsx              ← 根 layout（html/body/字体）
│   ├── not-found.tsx
│   ├── sitemap.ts              ← 动态生成 sitemap.xml
│   └── robots.ts               ← 生成 robots.txt
│
├── components/                 ← 可复用组件
│   ├── ui/                     ← 原子 UI 组件（Button、Badge、Card 等）
│   ├── layout/                 ← 布局组件（Navbar、Footer、PageHeader 等）
│   ├── sections/               ← 页面区块组件（HeroSection、FeatureGrid 等）
│   └── mdx/                    ← MDX 自定义组件（CodeBlock、Callout 等）
│
├── content/                    ← 本地静态内容数据
│   ├── products/               ← 产品数据
│   │   ├── index.json          ← 产品列表 meta
│   │   ├── product-a.json
│   │   └── product-b.json
│   ├── solutions/              ← 解决方案数据
│   │   ├── index.json
│   │   └── solution-a.mdx
│   ├── blog/                   ← 博客文章
│   │   ├── post-1.mdx
│   │   └── post-2.mdx
│   └── about.json
│
├── lib/                        ← 工具函数、数据读取层
│   ├── content.ts              ← 通用内容读取工具
│   ├── products.ts             ← 产品数据读取函数
│   ├── solutions.ts            ← 解决方案数据读取函数
│   ├── blog.ts                 ← 博客数据读取函数
│   └── mdx.ts                  ← MDX 编译工具
│
├── types/                      ← TypeScript 类型定义
│   ├── product.ts
│   ├── solution.ts
│   ├── blog.ts
│   └── common.ts
│
├── messages/                   ← 国际化翻译文件
│   ├── zh.json
│   └── en.json
│
├── public/                     ← 静态资源
│   ├── images/
│   └── fonts/（如有自定义字体文件）
│
├── middleware.ts               ← Edge Middleware（语言检测与重定向）
├── i18n.ts                     ← next-intl 配置
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## App Router 核心约定

### Layout 层级

```
app/layout.tsx                  ← 第 1 层：根 layout
  └── app/[locale]/layout.tsx   ← 第 2 层：locale layout（含 Navbar、Footer）
        └── page.tsx            ← 页面内容
```

- **根 layout** 只处理 `<html>`、`<body>`、全局字体注入，不包含任何导航或页脚
- **locale layout** 包含 `<Navbar>`、`<Footer>`、全局 Toast/通知层

### loading.tsx 与 error.tsx

- 每个需要异步数据的路由目录放置 `loading.tsx`（骨架屏）
- 顶层放置 `error.tsx` 捕获运行时错误，避免白屏

```
app/[locale]/blog/
├── page.tsx
├── loading.tsx     ← 列表页骨架屏
└── [slug]/
    ├── page.tsx
    └── loading.tsx ← 文章页骨架屏
```

### 路由命名规范

- 目录名全部小写 kebab-case，如 `about-us/`
- 动态路由使用 `[slug]` 语义化命名
- 路由组（不参与 URL）使用 `(group)` 括号语法（视需要使用）

---

## 关键依赖说明

### next-intl
用于 App Router 的国际化，支持服务端和客户端组件共用翻译函数。配置见 `07-i18n-spec.md`。

### next-mdx-remote/rsc
在 Server Components 中编译并渲染 MDX 内容，支持自定义 components 映射（如代码高亮、图片等）。

### Tailwind CSS 4.x
使用 CSS-first 配置（无需 `tailwind.config.js`，通过 `@theme` 指令在 CSS 中定义设计 token）。
