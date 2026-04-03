# 项目开发指南

## 项目概况

企业品牌官网，Next.js 15 + React 19 + TypeScript 5，App Router 架构，中英双语，本地静态数据驱动。

完整规范见 `docs/` 目录，本文件是高频约束的快速索引。

---

## 技术栈

- **框架**：Next.js 15，App Router
- **样式**：Tailwind CSS 4（CSS-first 配置，无 `tailwind.config.js`）
- **国际化**：next-intl 3，URL 前缀方案（`/zh/`、`/en/`）
- **内容**：本地 JSON + MDX，gray-matter 解析 frontmatter
- **类型**：TypeScript strict 模式

---

## 目录结构（速查）

```
app/[locale]/       路由页面
components/ui/      原子 UI 组件
components/layout/  Navbar、Footer
components/sections/ 页面区块
lib/                数据读取函数（fs 读文件）
types/              TypeScript 类型
content/            静态内容数据（JSON/MDX）
messages/           翻译文件（zh.json、en.json）
middleware.ts       语言检测与重定向
```

---

## 核心约束

### 组件
- **默认 Server Component**，只在需要事件/Hooks/浏览器 API 时才加 `'use client'`
- Client Component 要尽量小，把交互部分从父组件中剥离
- 3 个页面以上复用才抽到 `components/`，单页专属组件放在路由目录的 `_components/`

### 渲染策略
- 产品、解决方案、首页、关于、联系 → **SSG**（无 revalidate）
- 博客列表、博客文章 → **ISR**（`export const revalidate = 3600`）
- 动态路由必须导出 `generateStaticParams`，`notFound()` 处理不存在的 slug
- 不使用 SSR（本项目无用户个性化需求）

### 数据读取
- 用 Node.js `fs` 同步读取 `content/` 目录，不用 HTTP fetch
- 读取函数统一放 `lib/`，按领域分文件（`lib/products.ts`、`lib/blog.ts`）
- 不在 Client Component 内读文件，数据由 Server Component 通过 props 传入

### 国际化
- UI 文案 → `messages/zh.json`、`messages/en.json`（next-intl）
- 内容数据文本 → JSON 中 `{ "zh": "...", "en": "..." }` 结构，组件层按 locale 取值
- 两者不混用

### 图片
- 全部用 `next/image`，禁用 `<img>` 标签
- 首屏可见图片加 `priority`，其余不加
- 所有 `<Image>` 必须设置 `sizes` 属性

### SEO
- 每个 `page.tsx` 必须导出 `generateMetadata`
- 必须设置 `alternates.languages`（声明 zh/en 双语版本）
- OG 图片尺寸 1200×630px

### TypeScript
- 不用 `any`，不用非空断言 `!`，不用 `as` 类型断言绕过检查
- 用 `@/` 别名代替相对路径
- 组件 Props 必须定义显式 interface

---

## 文件命名

| 类型 | 规范 |
|------|------|
| 组件 | PascalCase（`ProductCard.tsx`） |
| 工具函数 | camelCase（`formatDate.ts`） |
| 路由目录 | kebab-case（`about-us/`） |
| 内容文件 | kebab-case（`product-name.json`） |

---

## 详细规范索引

| 主题 | 文档 |
|------|------|
| 页面清单与路由结构 | `docs/02-pages-spec.md` |
| 目录结构与技术栈 | `docs/03-tech-architecture.md` |
| SSG/ISR 配置细节 | `docs/04-rendering-strategy.md` |
| Server/Client 组件划分 | `docs/05-component-spec.md` |
| JSON/MDX 格式与类型定义 | `docs/06-content-data-spec.md` |
| next-intl 配置与翻译文件结构 | `docs/07-i18n-spec.md` |
| generateMetadata、JSON-LD、sitemap | `docs/08-seo-spec.md` |
| next/image、next/font、代码分割 | `docs/09-performance-spec.md` |
| Git 规范、ESLint、Prettier | `docs/10-dev-conventions.md` |
