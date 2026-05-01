# 新人上手指南

> 本文档面向初次接触本项目的开发者。阅读前只需要具备基础的 React 和 TypeScript 经验，不需要提前了解 Next.js 或 App Router。
>
> 建议按顺序通读一遍，再对照代码看第三部分的核心概念。

---

## 一、项目概览

### 这是什么项目

这是一个企业品牌官网，用来承载公司的品牌宣传、产品介绍、行业解决方案展示和博客内容运营。网站面向企业潜在客户，首要目标是 SEO 友好（能被搜索引擎收录）和首屏加载快。

网站支持 **中文（/zh）** 和 **英文（/en）** 双语，访问 `http://localhost:3000` 会自动跳转到对应语言版本。

### 包含哪些页面

| 路径 | 页面 |
|------|------|
| `/zh` 或 `/en` | 首页 |
| `/zh/products` | 产品列表 |
| `/zh/products/data-platform` | 产品详情（slug 对应具体产品） |
| `/zh/solutions` | 解决方案列表 |
| `/zh/solutions/manufacturing` | 解决方案详情 |
| `/zh/blog` | 博客列表 |
| `/zh/blog/some-post-slug` | 博客文章 |
| `/zh/about` | 关于我们 |
| `/zh/contact` | 联系我们 |

### 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Next.js | 16.x | 核心框架，负责路由、服务端渲染、构建 |
| React | 19.x | UI 组件库 |
| TypeScript | 5.x | 类型安全 |
| Tailwind CSS | 4.x | 样式，直接在 HTML 上写 class |
| next-intl | 3.x | 国际化（中英双语） |
| gray-matter | 4.x | 解析 MDX 文件顶部的配置信息（frontmatter） |
| next-mdx-remote | 5.x | 在服务端把 MDX 内容渲染成 HTML |

**不需要了解的内容**：你不需要事先学习 Next.js App Router 的所有概念，本文档会在第三部分把项目里用到的关键概念逐一解释清楚。

---

## 二、本地启动

### 前置要求

- Node.js 18 及以上版本（运行 `node -v` 确认）
- npm（随 Node.js 自带）

### 启动步骤

**第一步：进入项目目录**

```bash
cd ssr
```

**第二步：安装依赖**

首次克隆项目后执行一次，后续不需要重复执行。

```bash
npm install
```

**第三步：启动开发服务器**

```bash
npm run dev
```

启动成功后终端会显示：

```
▲ Next.js 16.x.x
- Local: http://localhost:3000
```

打开浏览器访问 `http://localhost:3000`，页面会自动跳转到 `http://localhost:3000/zh`，看到中文首页即为成功。

### 其他常用命令

```bash
npm run build   # 构建生产版本，用于检查有无编译错误
npm run start   # 启动生产服务器（需先 build）
```

> **小提示**：开发过程中只用 `npm run dev`。改完代码保存后页面会自动刷新，不需要重启服务器。在提交代码前建议跑一次 `npm run build`，确保没有 TypeScript 类型错误。

---

## 三、目录结构导览

打开项目根目录，你会看到以下结构。这里先给出完整的带注释目录树，之后逐层解释每个目录的职责。

```
ssr/
├── app/                        # 【核心】所有页面和路由都在这里
│   ├── [locale]/               # 带语言前缀的路由，覆盖 /zh 和 /en 下所有页面
│   │   ├── layout.tsx          # 公共布局：套上导航栏和页脚
│   │   ├── page.tsx            # 首页
│   │   ├── products/
│   │   │   ├── page.tsx        # 产品列表页
│   │   │   └── [slug]/
│   │   │       └── page.tsx    # 产品详情页（slug 是产品标识符，如 data-platform）
│   │   ├── solutions/
│   │   │   ├── page.tsx        # 解决方案列表页
│   │   │   └── [slug]/
│   │   │       └── page.tsx    # 解决方案详情页
│   │   ├── blog/
│   │   │   ├── page.tsx        # 博客列表页
│   │   │   └── [slug]/
│   │   │       └── page.tsx    # 博客文章页
│   │   ├── about/
│   │   │   └── page.tsx        # 关于我们
│   │   └── contact/
│   │       ├── page.tsx        # 联系我们
│   │       └── _components/    # 该页面专属组件（下划线开头不参与路由）
│   │           └── ContactForm.tsx
│   ├── layout.tsx              # 根布局：注入字体、设置全局 metadata
│   ├── page.tsx                # 根路径 / 的处理：直接重定向到 /zh
│   ├── not-found.tsx           # 全局 404 页面
│   ├── sitemap.ts              # 自动生成 sitemap.xml
│   └── robots.ts               # 自动生成 robots.txt
│
├── components/                 # 【可复用组件】按职责分三层
│   ├── ui/                     # 原子组件：无业务含义的基础 UI（按钮、标签等）
│   │   ├── Badge.tsx
│   │   └── Button.tsx
│   ├── layout/                 # 布局组件：导航栏、页脚、语言切换
│   │   ├── Navbar.tsx
│   │   ├── NavbarMobileMenu.tsx
│   │   ├── LocaleSwitcher.tsx
│   │   └── Footer.tsx
│   └── sections/               # 页面区块：可在多个页面复用的内容模块
│       ├── HeroSection.tsx     # 首屏大标题区块
│       ├── SectionHeader.tsx   # 区块标题（标题 + 副标题）
│       ├── ProductCardGrid.tsx # 产品卡片列表
│       ├── SolutionCardGrid.tsx
│       ├── BlogCardGrid.tsx
│       ├── StatsSection.tsx    # 数字展示区块（如"服务客户 500+"）
│       └── CtaBanner.tsx       # 底部行动号召横幅
│
├── content/                    # 【内容数据】网站的实际文字内容，改内容只改这里
│   ├── products/
│   │   ├── index.json          # 产品列表（所有产品的摘要，用于列表页）
│   │   ├── data-platform.json  # 单个产品的完整数据（用于详情页）
│   │   ├── ai-assistant.json
│   │   └── cloud-security.json
│   ├── solutions/
│   │   ├── index.json          # 解决方案列表摘要
│   │   ├── manufacturing.mdx   # 解决方案详情（MDX 格式，支持富文本）
│   │   ├── finance.mdx
│   │   └── retail.mdx
│   ├── blog/                   # 博客文章，每篇一个 .mdx 文件
│   │   ├── nextjs-server-components-guide.mdx
│   │   ├── enterprise-data-governance.mdx
│   │   └── ai-assistant-enterprise.mdx
│   └── about.json              # 关于我们页的数据（团队、历程等）
│
├── lib/                        # 【工具函数】读取 content/ 数据的函数，页面通过它拿数据
│   ├── products.ts             # 读产品数据的函数
│   ├── solutions.ts            # 读解决方案数据的函数
│   ├── blog.ts                 # 读博客数据的函数
│   ├── about.ts                # 读公司信息的函数
│   ├── mdx.ts                  # 把 MDX 内容编译成可渲染的 React 组件
│   └── i18n/
│       ├── routing.ts          # 国际化路由配置（支持哪些语言、默认语言）
│       └── navigation.ts       # 带语言感知的 Link、useRouter 等导航工具
│
├── types/                      # 【TypeScript 类型】数据结构的类型定义
│   ├── common.ts               # 通用类型（Locale、LocalizedString）
│   ├── product.ts              # 产品相关类型
│   ├── solution.ts             # 解决方案相关类型
│   ├── blog.ts                 # 博客相关类型
│   └── about.ts                # 公司信息相关类型
│
├── messages/                   # 【UI 翻译文件】按钮、标签、表单提示等界面文字
│   ├── zh.json                 # 中文翻译
│   └── en.json                 # 英文翻译
│
├── i18n/
│   └── request.ts              # next-intl 配置文件，告诉框架去哪加载翻译
│
├── proxy.ts                    # 路由代理：拦截请求，处理语言检测和重定向
├── next.config.ts              # Next.js 配置文件
└── tsconfig.json               # TypeScript 配置
```

### 日常开发会碰到的目录

作为新人，**90% 的开发工作只涉及以下三个目录**：

**`content/`** — 修改或新增网站内容（产品、博客、解决方案文案）时在这里操作。不需要改任何代码，只改数据文件。

**`app/[locale]/`** — 新增页面、修改页面结构时在这里操作。每个 `page.tsx` 对应一个 URL 路径。

**`components/`** — 需要新增或修改 UI 组件时在这里操作。`sections/` 里的区块组件最常被页面引用。

### 不要随意改动的目录

**`lib/`** — 数据读取逻辑，改动后所有引用该函数的页面都会受影响，改之前先搞清楚影响范围。

**`proxy.ts`** — 语言路由配置，轻易不需要改动。

**`i18n/`、`next.config.ts`** — 框架配置，不熟悉 next-intl 前不要改。

---

## 四、核心概念速通

### 概念一：Server Component 和 Client Component

这是理解本项目代码的最重要概念。如果这个概念没搞清楚，看代码会非常困惑。

#### 先从问题出发

传统的 React 项目，所有组件都在**浏览器里运行**。用户打开网页，浏览器下载 JavaScript 文件，然后执行这些 JS 把页面渲染出来。

这个方式有两个问题：
1. **JS 文件越来越大**：用户需要等待大量 JS 下载完才能看到内容
2. **不利于 SEO**：搜索引擎爬虫拿到的是空 HTML，等 JS 执行完才有内容，爬虫不一定会等

Next.js 的解决方案是把组件分成两类：

- **Server Component（服务端组件）**：在服务器上运行，直接生成 HTML 返回给浏览器。浏览器收到的是现成的内容，**不需要等待 JS 执行**。
- **Client Component（客户端组件）**：还是在浏览器里运行，和传统 React 组件一样，用来处理用户交互。

#### 怎么区分这两种组件

**判断规则只有一条**：组件是否需要响应用户操作？

| 需要以下任意一项 | 就是 Client Component |
|-----------------|----------------------|
| 点击、输入等事件处理（`onClick`、`onChange`） | ✅ |
| 状态管理（`useState`、`useReducer`） | ✅ |
| 副作用（`useEffect`） | ✅ |
| 浏览器专有 API（`window`、`localStorage`） | ✅ |

以上都不需要 → **Server Component**，什么都不用写，默认就是。

需要以上任意一项 → **Client Component**，文件第一行加上：

```tsx
'use client'
```

#### 在本项目里看具体例子

**Navbar.tsx 是 Server Component**（`components/layout/Navbar.tsx`）

```tsx
// 没有 'use client'，默认就是 Server Component
import { getTranslations } from 'next-intl/server'

export default async function Navbar({ locale }: NavbarProps) {
  // 可以直接 await，在服务器上读取翻译文字
  const t = await getTranslations({ locale, namespace: 'nav' })
  // 只是展示导航链接，没有任何用户交互
  return <header>...</header>
}
```

注意：Server Component 可以是 `async` 函数，可以直接 `await` 数据，这在浏览器里的普通 React 组件中是做不到的。

**NavbarMobileMenu.tsx 是 Client Component**（`components/layout/NavbarMobileMenu.tsx`）

```tsx
'use client'  // ← 第一行声明，告诉 Next.js 这个组件在浏览器里运行

import { useState } from 'react'

export default function NavbarMobileMenu({ navLinks }) {
  const [open, setOpen] = useState(false)  // ← 需要 useState，所以必须是 Client Component

  return (
    <button onClick={() => setOpen(!open)}>  {/* ← 需要响应点击事件 */}
      ...
    </button>
  )
}
```

#### 两者如何配合使用

Navbar 是 Server Component，但它在内部使用了 NavbarMobileMenu（Client Component）。这完全合法。

规则是：**Server Component 可以包含 Client Component，但 Client Component 不能直接包含 Server Component**。

实际开发中的做法是：**把需要交互的最小部分单独抽成 Client Component，父组件保持 Server Component**。这样大部分代码都在服务端运行，只有真正需要交互的小块才放到浏览器里，JS 包体积最小。

#### 新人最容易犯的错误

在 Client Component 里读文件。`fs`（文件系统模块）只能在 Node.js 服务端用，浏览器里没有这个东西。`lib/` 目录下的数据读取函数全都用了 `fs`，所以**只能在 Server Component 里调用**。

```tsx
// ❌ 错误：在 Client Component 里调用 lib/ 的函数
'use client'
import { getAllProductMetas } from '@/lib/products'  // 这会报错

// ✅ 正确：在 Server Component 里拿到数据，通过 props 传给 Client Component
// page.tsx（Server Component）
const products = getAllProductMetas()
return <ProductFilter products={products} />  // ProductFilter 是 Client Component
```

---

### 概念二：国际化怎么用

本项目支持中英双语。理解国际化需要先搞清楚一件事：**项目里有两种文字，它们存放在不同的地方，读取方式也不同**。

#### 两种文字，两个位置

**第一种：UI 文案**

指按钮文字、导航标签、表单提示、页面标题等界面上固定出现的短文字。这类文字存放在：

```
messages/
├── zh.json   ← 中文版本
└── en.json   ← 英文版本
```

打开 `messages/zh.json`，你会看到这样的结构：

```json
{
  "nav": {
    "home": "首页",
    "products": "产品",
    "blog": "博客"
  },
  "blog": {
    "title": "博客",
    "subtitle": "行业洞察 · 技术分享 · 产品动态",
    "readingTime": "{minutes} 分钟阅读"
  }
}
```

这是一个嵌套的 JSON 对象。第一层的 `"nav"`、`"blog"` 叫做 **namespace（命名空间）**，用来分组，避免不同页面的 key 冲突。

**第二种：内容数据**

指产品名称、解决方案描述、博客文章正文等实际业务内容。这类文字存放在 `content/` 目录下，JSON 文件中用 `{ "zh": "...", "en": "..." }` 结构同时存两个语言版本：

```json
{
  "name": { "zh": "智能数据平台", "en": "Smart Data Platform" },
  "tagline": { "zh": "企业级数据治理", "en": "Enterprise data governance" }
}
```

两种文字**不混用**：界面上固定出现的短文字去 `messages/`，实际业务内容去 `content/`。

#### 在代码里怎么读取翻译

根据组件类型，用两个不同的函数：

**在 Server Component 里**，用 `getTranslations`（来自 `next-intl/server`）：

```tsx
// app/[locale]/blog/page.tsx
import { getTranslations } from 'next-intl/server'

export default async function BlogPage({ params }) {
  const { locale } = await params

  // 指定读哪个 namespace，这里读 'blog' 命名空间下的所有 key
  const t = await getTranslations({ locale, namespace: 'blog' })

  return (
    <div>
      <h1>{t('title')}</h1>        {/* 对应 messages/zh.json 里的 blog.title */}
      <p>{t('subtitle')}</p>       {/* 对应 blog.subtitle */}
    </div>
  )
}
```

**在 Client Component 里**，用 `useTranslations`（Hook 写法，来自 `next-intl`）：

```tsx
// app/[locale]/contact/_components/ContactForm.tsx
'use client'
import { useTranslations } from 'next-intl'

export default function ContactForm() {
  // 不需要传 locale，框架自动感知当前语言
  const t = useTranslations('contact.form')

  return <button>{t('submit')}</button>  // 对应 contact.form.submit
}
```

注意区别：Server Component 用 `getTranslations`（async，需要 await），Client Component 用 `useTranslations`（Hook，不需要 await）。

#### 带变量的翻译

有些翻译文字里包含动态值，比如"3 分钟阅读"里的数字是动态的。`messages/zh.json` 里这样写：

```json
{
  "blog": {
    "readingTime": "{minutes} 分钟阅读"
  }
}
```

代码里这样传入变量：

```tsx
t('readingTime', { minutes: 3 })  // 输出："3 分钟阅读"
```

#### 读取内容数据里的双语字段

对于 `content/` 里 `{ "zh": "...", "en": "..." }` 结构的字段，直接用 `locale` 作为 key 取值：

```tsx
// locale 是 'zh' 或 'en'，直接当 key 用
const loc = locale as Locale   // Locale 类型定义在 types/common.ts
<h1>{product.name[loc]}</h1>   // 中文时输出"智能数据平台"，英文时输出"Smart Data Platform"
```

#### 如果新增了一段 UI 文案

1. 在 `messages/zh.json` 的合适 namespace 下加一个 key
2. 在 `messages/en.json` 的相同位置加对应的英文翻译
3. 在组件里用 `t('你的key')` 读取

两个文件都要同步修改，漏掉任何一个会导致对应语言的页面报错。

---

### 概念三：内容数据怎么改

网站上所有的产品介绍、解决方案、博客文章，都存放在 `content/` 目录下的文件里。**改内容不需要动任何组件代码**，只需要编辑对应的数据文件。

#### 数据文件有两种格式

**JSON 文件**：用于结构化数据，比如产品列表、产品详情、公司信息。格式固定，字段明确。

**MDX 文件**：用于需要富文本排版的内容，比如博客文章、解决方案详情。MDX 是 Markdown 的扩展，可以写标题、列表、加粗、表格等。文件分两部分：顶部用 `---` 包起来的配置区（叫 **frontmatter**），和下面的正文区。

#### 理解数据是怎么流向页面的

以产品列表页为例，数据的完整流转路径是：

```
content/products/index.json        ← 数据存在这里
       ↓
lib/products.ts                    ← getAllProductMetas() 函数读取文件
       ↓
app/[locale]/products/page.tsx     ← 页面调用函数拿到数据，传给组件
       ↓
components/sections/ProductCardGrid.tsx  ← 组件渲染成 HTML
```

`lib/` 目录是数据和页面之间的桥梁。日常改内容只需要动 `content/`，不需要关心 `lib/` 和组件层。

#### 修改现有内容：以博客文章为例

打开任意一篇博客文章，比如 `content/blog/enterprise-data-governance.mdx`：

```
---
slug: enterprise-data-governance
title:
  zh: 企业数据治理的五大误区
  en: 5 Common Misconceptions About Enterprise Data Governance
description:
  zh: 许多企业在推进数据治理时走了弯路...
  en: Many enterprises go astray...
coverImage: /images/blog/data-governance.jpg
publishedAt: "2024-02-28"
category: industry
tags:
  - 数据治理
  - 企业数字化
author: 李华
featured: false
---

数据是企业的核心资产，但数据治理往往被误解...（正文内容）
```

- `---` 和 `---` 之间是 frontmatter，存放文章的配置信息（标题、日期、作者等）
- frontmatter 结束后的内容是文章正文，用普通 Markdown 语法写

想修改文章标题，直接改 `title.zh` 或 `title.en` 的值。想修改正文，直接编辑 `---` 下方的内容。**保存文件后，开发服务器会自动更新，刷新页面即可看到效果**。

> **注意**：frontmatter 里凡是含有冒号 `:` 的文字，必须用引号包起来，否则 YAML 会解析报错。
> 例如：`title: "企业级 AI 助手：从 PoC 到规模化"` ← 标题里有冒号，需要加引号。

#### 新增一篇博客文章

在 `content/blog/` 下新建一个 `.mdx` 文件，文件名即为 URL 中的 slug（只用英文、数字和连字符）。

以新建 `content/blog/my-new-post.mdx` 为例，复制以下 frontmatter 模板填写：

```
---
slug: my-new-post
title:
  zh: 文章中文标题
  en: Article English Title
description:
  zh: 中文摘要，100字以内，显示在列表页
  en: English summary, max 160 chars, shown in listing
coverImage: /images/blog/my-new-post.jpg
publishedAt: "2024-04-01"
category: tech
tags:
  - 标签一
  - 标签二
author: 你的名字
featured: false
---

正文从这里开始，用 Markdown 语法写...

## 一级子标题

段落内容...
```

frontmatter 填好、正文写完，保存文件。开发服务器运行中的话，直接访问 `/zh/blog/my-new-post` 就能看到新文章，博客列表页也会自动出现这篇文章（因为列表页是读取整个 `content/blog/` 目录的所有文件）。

> **category 只能填三个值之一**：`tech`、`industry`、`product`，填其他值不会报错但分类筛选会异常。

#### 新增一个产品

产品数据分两个文件：

**第一步**：在 `content/products/index.json` 末尾追加一条新产品的摘要信息（用于列表页展示）：

```json
{
  "slug": "new-product",
  "name": { "zh": "新产品名称", "en": "New Product Name" },
  "tagline": { "zh": "一句话描述", "en": "One-line description" },
  "tags": ["标签"],
  "coverImage": "/images/products/new-product.jpg",
  "featured": false
}
```

**第二步**：新建 `content/products/new-product.json`，填写产品完整信息（用于详情页），参考 `content/products/data-platform.json` 的格式。

两个文件都存好后，产品列表页和详情页（`/zh/products/new-product`）都会自动生效，无需改任何代码。

---

### 概念四：渲染策略

这个概念决定了**页面的 HTML 是什么时候生成的**。日常开发中你不需要深入理解它的底层原理，只需要知道本项目用了哪几种策略、各自对应哪些页面、以及新增页面时应该选哪种。

#### 三种策略，一句话区分

| 策略 | 何时生成 HTML | 特点 |
|------|-------------|------|
| **SSG**（静态生成） | 项目构建时（`npm run build`） | 最快，内容不会自动更新 |
| **ISR**（增量静态再生） | 构建时生成，之后每隔一段时间自动刷新 | 兼顾性能与内容新鲜度 |
| **SSR**（服务端渲染） | 每次有用户请求时实时生成 | 内容最新，但每次请求都要计算 |

本项目**不使用 SSR**。所有页面要么是 SSG，要么是 ISR。原因是：网站内容是静态数据文件，没有需要实时获取的用户个性化内容，没必要每次请求都重新计算。

#### 本项目各页面的策略

| 页面 | 策略 | 理由 |
|------|------|------|
| 首页、产品、解决方案、关于、联系 | SSG | 内容来自本地文件，极少变动 |
| 博客列表、博客文章 | ISR（每小时刷新） | 博客会定期新增，ISR 保证发文后最多 1 小时生效 |

#### 代码里长什么样

**SSG** 是默认行为，什么都不写就是 SSG。但有一个关键要求：带动态路由参数（`[slug]`）的页面，必须导出 `generateStaticParams` 函数，告诉 Next.js 有哪些 slug 需要预先生成。

```tsx
// app/[locale]/products/[slug]/page.tsx

// 必须导出这个函数，列出所有需要生成的路径组合
export function generateStaticParams() {
  const slugs = getAllProductSlugs()  // 从 content/ 读取所有产品的 slug
  return routing.locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug }))
  )
  // 返回的是一个数组，比如：
  // [{ locale: 'zh', slug: 'data-platform' }, { locale: 'en', slug: 'data-platform' }, ...]
  // Next.js 会为每一个组合预先生成一个 HTML 文件
}
```

这个函数的作用可以理解为：**提前告诉框架，这个动态路由一共有多少个真实页面**，框架会逐一生成。如果你新增了一个产品，`generateStaticParams` 会自动从 `content/products/index.json` 里读到新产品，下次构建时自动生成新的详情页。

**ISR** 只需要在文件顶部加一行 `export const revalidate`：

```tsx
// app/[locale]/blog/[slug]/page.tsx

export const revalidate = 3600  // ← 单位是秒，3600 = 1 小时

// 这一行的意思是：页面构建时先生成一次，之后每隔 1 小时，
// 下次有用户访问时在后台重新生成，用新内容替换旧缓存。
// 用户访问期间不会感受到延迟。
```

#### 新增页面时选哪种策略

遵循以下决策顺序：

1. **页面内容来自本地静态文件，且内容很少变动** → 用 SSG（什么都不写，默认就是）
2. **页面内容来自本地静态文件，但会定期更新**（如博客）→ 用 ISR，加 `export const revalidate = 3600`
3. **页面有动态路由参数 `[slug]`** → 无论 SSG 还是 ISR，都必须同时导出 `generateStaticParams`

#### generateStaticParams 和 generateMetadata 的区别

新人常把这两个函数搞混，它们完全是两件事：

- **`generateStaticParams`**：告诉框架这个动态路由有哪些路径需要预生成，只在有 `[slug]` 这类动态路由参数时才需要
- **`generateMetadata`**：生成页面的 `<title>`、`<meta description>`、OG 标签等 SEO 信息，**每个页面都必须有**

两者经常同时出现在一个文件里，但职责完全不同。

---

> 第一轮文档到此结束。你现在已经了解了启动项目的方法、代码的整体结构，以及开发中最核心的四个概念。第二轮文档将提供两个完整的动手示例，以及常见问题的解决方法。

---

## 五、动手示例

### 示例一：新增一个完整页面

下面以新增一个"合作伙伴"页（路径 `/zh/partners`）为例，完整走一遍新增页面的全部步骤。

这个示例涵盖：创建路由文件、编写 page.tsx、配置 SEO metadata、添加翻译文案。跟着做完，你就掌握了本项目新增任意页面的完整流程。

---

#### 第一步：创建路由文件

在 `app/[locale]/` 下新建目录 `partners`，并在其中新建 `page.tsx`：

```
app/[locale]/partners/page.tsx   ← 新建这个文件
```

文件路径和 URL 是直接对应的：`app/[locale]/partners/page.tsx` → `/zh/partners`。

---

#### 第二步：添加翻译文案

在写页面代码之前，先把页面用到的文字加进翻译文件，否则写代码时 `t('...')` 会找不到对应的 key。

打开 `messages/zh.json`，在合适的位置新增一个 namespace：

```json
{
  "partners": {
    "meta": {
      "title": "合作伙伴",
      "description": "TechCo 的战略合作伙伴网络，覆盖云计算、安全、咨询等领域。"
    },
    "title": "合作伙伴",
    "subtitle": "携手生态伙伴，共建数字化未来"
  }
}
```

然后打开 `messages/en.json`，在相同位置加英文版本（结构必须和中文完全一致）：

```json
{
  "partners": {
    "meta": {
      "title": "Partners",
      "description": "TechCo's strategic partner network covering cloud, security, consulting and more."
    },
    "title": "Partners",
    "subtitle": "Building a digital future together with our ecosystem partners"
  }
}
```

**两个文件都加完再继续**，只改其中一个会导致另一个语言的页面报错。

---

#### 第三步：编写 page.tsx

回到刚才新建的 `app/[locale]/partners/page.tsx`，写入以下内容：

```tsx
import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import SectionHeader from '@/components/sections/SectionHeader'

// 页面接收 params，里面有当前语言（locale）
interface PageProps {
  params: Promise<{ locale: string }>
}

// 第一个导出：SEO 信息
// 每个页面都必须有这个函数，告诉搜索引擎页面标题和描述
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'partners.meta' })
  return {
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: `/${locale}/partners`,
      // 声明这个页面有中英文两个版本，搜索引擎据此理解语言关系
      languages: { zh: '/zh/partners', en: '/en/partners' },
    },
  }
}

// 第二个导出：页面组件本体
// 注意是 async function，因为要 await 翻译数据
export default async function PartnersPage({ params }: PageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'partners' })

  return (
    <div className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* SectionHeader 是现成的区块标题组件，传 title 和 subtitle 即可 */}
        <SectionHeader title={t('title')} subtitle={t('subtitle')} />

        {/* 页面主体内容写在这里 */}
        <div className="mt-12">
          <p className="text-slate-500">合作伙伴内容占位</p>
        </div>
      </div>
    </div>
  )
}
```

保存文件后，在浏览器访问 `http://localhost:3000/zh/partners`，应该能看到带标题的页面。

---

#### 第四步：在导航栏加入链接（可选）

如果这个页面需要出现在导航栏，打开 `components/layout/Navbar.tsx`，在 `navLinks` 数组里加一项：

```tsx
const navLinks = [
  { href: '/products', label: t('products') },
  { href: '/solutions', label: t('solutions') },
  { href: '/blog', label: t('blog') },
  { href: '/about', label: t('about') },
  { href: '/partners', label: t('partners') },  // ← 新增这一行
]
```

同时在 `messages/zh.json` 和 `messages/en.json` 的 `"nav"` namespace 下加上对应的 key：

```json
"nav": {
  "partners": "合作伙伴"
}
```

---

#### 回顾：新增页面的固定步骤

每次新增页面，都按这个顺序来：

1. `app/[locale]/页面名/page.tsx` — 建文件
2. `messages/zh.json` 和 `messages/en.json` — 加翻译（两个都加）
3. `page.tsx` 里写 `generateMetadata`（SEO）和页面组件
4. 如需导航入口，更新 `Navbar.tsx` 和翻译文件

> **这个顺序的逻辑是**：先加翻译，再写代码，避免写代码时因找不到 key 而报错，调试起来更顺畅。

---

### 示例二：新增一个区块组件并在页面中使用

页面是由一个个"区块"拼起来的。`components/sections/` 里存放的就是这些区块组件，比如 `StatsSection`（数字展示区块）、`CtaBanner`（底部行动号召横幅）。

下面以新增一个"客户评价"区块为例，演示如何从零写一个区块组件，并把它放进首页。

---

#### 第一步：判断用 Server 还是 Client Component

问自己一个问题：**这个组件需要响应用户操作吗？**

客户评价区块只是展示一组文字和头像，没有点击、没有状态变化 → **Server Component**，不需要加 `'use client'`。

如果这个区块需要左右滑动切换（轮播），那滑动交互就需要 `useState` → 那部分需要是 Client Component。一般的做法是：外层容器保持 Server Component，把轮播控制逻辑单独抽成一个小的 Client Component。

本示例做静态展示，直接是 Server Component。

---

#### 第二步：定义 Props 类型

在 `types/` 里不一定要专门建文件，如果类型只在这一个组件用，直接在组件文件里定义即可：

```tsx
// components/sections/TestimonialSection.tsx

interface Testimonial {
  name: string
  role: string        // 职位，如"某公司 CTO"
  content: string     // 评价正文
}

interface TestimonialSectionProps {
  testimonials: Testimonial[]
  title: string
}
```

Props 类型的命名约定是**组件名 + Props**。

---

#### 第三步：写组件

```tsx
// components/sections/TestimonialSection.tsx

interface Testimonial {
  name: string
  role: string
  content: string
}

interface TestimonialSectionProps {
  testimonials: Testimonial[]
  title: string
}

export default function TestimonialSection({ testimonials, title }: TestimonialSectionProps) {
  return (
    <section className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-slate-900 text-center mb-12">{title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <div key={item.name} className="p-6 bg-white rounded-2xl border border-slate-200">
              <p className="text-slate-600 leading-relaxed">"{item.content}"</p>
              <div className="mt-4">
                <div className="font-semibold text-slate-900">{item.name}</div>
                <div className="text-sm text-slate-500">{item.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

几点说明：
- 组件只负责"怎么显示"，不负责"数据从哪来"，数据由调用方通过 props 传进来
- 样式全部用 Tailwind class，不需要单独写 CSS 文件
- `key` 属性用能唯一标识每项的字段（这里用 `name`）

---

#### 第四步：在页面里引用

打开 `app/[locale]/page.tsx`（首页），找到合适的位置插入：

```tsx
// 第一处：文件顶部的 import 区域，加上新组件的引用
import TestimonialSection from '@/components/sections/TestimonialSection'

// 第二处：在页面 JSX 里插入组件，并传入数据
export default async function HomePage({ params }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'home' })

  // 客户评价数据（简单情况直接写在这里；
  // 如果内容多，可以放到 content/testimonials.json 再用 lib/ 函数读取）
  const testimonials = [
    { name: '张总', role: '某制造集团 CIO', content: '帮我们彻底打通了数据孤岛，决策效率提升了 40%。' },
    { name: '李总', role: '某城商行数字化负责人', content: '合规检查从 3 天缩短到 2 小时，省了我们大量人力。' },
    { name: '王总', role: '某零售品牌 CTO', content: '库存周转率提升 35%，ROI 超出预期。' },
  ]

  return (
    <>
      <HeroSection ... />
      <StatsSection ... />

      {/* 把新组件插在这里 */}
      <TestimonialSection
        title="客户怎么说"
        testimonials={testimonials}
      />

      <CtaBanner ... />
    </>
  )
}
```

保存后刷新首页，新区块就会出现。

---

#### 回顾：新增区块组件的固定步骤

1. **判断类型**：有交互 → Client Component（加 `'use client'`）；纯展示 → Server Component（默认）
2. **建文件**：`components/sections/组件名.tsx`，PascalCase 命名
3. **定义 Props**：写 `interface 组件名Props`，明确需要哪些数据
4. **写组件**：只管展示逻辑，数据从 props 来
5. **在页面引用**：import 组件，准备数据，传入 props

> **何时该把数据放进 `content/`？**
> 如果评价内容将来需要频繁修改，或者条数会增加，那就新建 `content/testimonials.json`，写一个 `lib/testimonials.ts` 读取函数，然后在 page.tsx 里调用函数拿数据。这样改内容只改 JSON 文件，不用碰代码。条数少且基本不变的数据，直接写在 page.tsx 里是完全合理的，不必过度设计。

---

## 六、常见问题 & 避坑

### 报错：翻译 key 找不到

**现象**：页面显示异常，控制台报类似 `Missing message: xxx` 的警告，或者页面直接显示 key 字符串而不是翻译文字。

**原因**：代码里用了 `t('some.key')`，但 `messages/zh.json` 或 `messages/en.json` 里没有这个 key，或者只改了一个文件忘了改另一个。

**解决方法**：打开两个翻译文件，搜索对应的 key，确认两个文件里都存在且路径一致。

---

### 报错：YAML 解析失败

**现象**：运行 `npm run dev` 或 `npm run build` 时报 `YAMLException`，错误信息指向某个 `.mdx` 文件。

**原因**：MDX 文件的 frontmatter 里某个字段的值包含冒号 `:`，但没有用引号包起来。YAML 格式把冒号视为 key-value 的分隔符，裸露的冒号会让解析器困惑。

**解决方法**：找到报错指向的文件，检查 frontmatter 里所有包含冒号的文字，加上引号：

```yaml
# ❌ 报错
title:
  zh: 企业级 AI：从零到一

# ✅ 正确
title:
  zh: "企业级 AI：从零到一"
```

---

### 报错：不能在 Client Component 里使用 fs

**现象**：页面报错，提示类似 `Module not found: Can't resolve 'fs'`。

**原因**：在标记了 `'use client'` 的组件里，直接或间接调用了 `lib/` 下的数据读取函数。这些函数用了 Node.js 的 `fs` 模块（文件系统），而 `fs` 只存在于服务端，浏览器里根本没有这个东西。

**解决方法**：把数据读取逻辑移到父级的 Server Component 里，通过 props 把数据传给 Client Component。

```tsx
// ❌ 错误：Client Component 里读文件
'use client'
import { getAllProductMetas } from '@/lib/products'

export default function ProductFilter() {
  const products = getAllProductMetas()  // 报错！fs 在浏览器里不存在
}

// ✅ 正确：在 Server Component 里读，通过 props 往下传
// products/page.tsx（Server Component）
const products = getAllProductMetas()
return <ProductFilter products={products} />
```

---

### 新增页面后访问 404

**现象**：创建了 `app/[locale]/new-page/page.tsx`，但访问 `/zh/new-page` 显示 404。

**原因**：最常见的原因有两个：
1. 文件保存后开发服务器还没识别到新文件，刷新 `/zh/new-page` 之前需要等一两秒，或者重启一次 `npm run dev`
2. 文件路径写错了，比如放在了 `app/new-page/` 而不是 `app/[locale]/new-page/`，导致路径不带语言前缀

---

### 切换语言后页面样式/内容没变

**现象**：点了语言切换按钮，URL 从 `/zh/...` 变成了 `/en/...`，但页面内容还是中文。

**原因**：内容数据（来自 `content/` 目录的 JSON/MDX）在读取时没有传入 `locale` 参数，或者传入了但取值时用了固定的 `'zh'` 而不是动态的 `locale`。

**解决方法**：检查页面里读取多语言字段的地方，确保用的是从 `params` 取出的 `locale` 变量：

```tsx
// ❌ 硬编码语言
<h1>{product.name['zh']}</h1>

// ✅ 使用动态 locale
const { locale } = await params
const loc = locale as Locale
<h1>{product.name[loc]}</h1>
```

---

### 构建报错：generateStaticParams 返回值不完整

**现象**：`npm run build` 时某个动态路由页面构建失败，提示找不到某个路径。

**原因**：带 `[slug]` 的页面必须导出 `generateStaticParams`，且返回的数组必须包含所有语言和 slug 的组合。如果只返回了 `[{ slug: 'xxx' }]` 而没有 `locale`，Next.js 不知道要为哪些语言生成。

**解决方法**：确保 `generateStaticParams` 同时枚举了所有 locale 和所有 slug：

```tsx
export function generateStaticParams() {
  const slugs = getAllProductSlugs()
  return routing.locales.flatMap((locale) =>   // ← 必须包含 locale
    slugs.map((slug) => ({ locale, slug }))
  )
}
```

---

## 七、开发规范速查

日常开发中的约定，遇到不确定的情况来这里对照。

### 文件命名

| 类型 | 规范 | 例子 |
|------|------|------|
| React 组件 | PascalCase | `ProductCard.tsx` |
| 工具函数 | camelCase | `formatDate.ts` |
| Next.js 约定文件 | 全小写 | `page.tsx`、`layout.tsx` |
| 路由目录 | kebab-case | `about-us/`、`blog/` |
| 内容数据文件 | kebab-case | `data-platform.json`、`my-post.mdx` |
| 翻译文件 | locale 代码 | `zh.json`、`en.json` |

### 导入路径

统一用 `@/` 别名，不用相对路径：

```tsx
// ✅ 正确
import { getAllProducts } from '@/lib/products'
import Badge from '@/components/ui/Badge'

// ❌ 避免
import { getAllProducts } from '../../../lib/products'
```

### Commit Message 格式

```
类型(范围): 简短描述

类型：feat | fix | content | style | refactor | docs | chore
```

示例：

```
feat(blog): 新增博客列表分页功能
fix(products): 修复产品详情页移动端图片溢出
content(blog): 新增 Q2 技术分享文章
docs: 更新新人上手指南
```

### 禁止事项

| 禁止 | 原因 | 替代方案 |
|------|------|---------|
| 使用 `any` 类型 | 丢失类型安全，掩盖潜在 bug | 用具体类型或 `unknown` |
| 使用非空断言 `!` | 强行绕过 null 检查，运行时可能崩溃 | 用 `if` 判断或可选链 `?.` |
| 使用 `<img>` 标签 | 无法自动优化，影响性能和 LCP | 用 `next/image` 的 `<Image>` |
| 在 Client Component 里调用 `lib/` 函数 | `fs` 模块在浏览器不可用，直接报错 | 在 Server Component 取数据再通过 props 传入 |
| 翻译文件只改一个 | 另一语言的页面会报错 | `zh.json` 和 `en.json` 同步修改 |

### Props 类型命名

```tsx
// 组件名 + Props
interface ProductCardProps { ... }
interface BlogCardGridProps { ... }
```

### 页面专属组件的存放位置

只被一个页面使用的组件，放在该页面路由目录下的 `_components/` 子目录，以下划线开头的目录不参与 URL 路由：

```
app/[locale]/contact/
├── page.tsx
└── _components/
    └── ContactForm.tsx   ← 只有 contact 页面用的组件放这里
```

需要被多个页面复用的组件，才移到 `components/sections/` 或 `components/ui/`。

---

> 文档完。如有疑问，可查阅 `docs/` 目录下对应主题的详细规范文档，或直接找团队成员。
