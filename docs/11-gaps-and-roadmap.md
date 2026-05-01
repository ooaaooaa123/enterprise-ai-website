# 项目缺陷与迭代方向

---

## 一、当前缺陷

### 1.1 功能层面的 Mock 代码

#### 联系表单假提交

**文件**：`app/[locale]/contact/_components/ContactForm.tsx`（第 15–19 行）

```ts
async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault()
  setStatus('submitting')
  // 模拟提交（实际项目接入后端 API）
  await new Promise((r) => setTimeout(r, 1000))
  setStatus('success')
}
```

表单数据从未被读取，`new Promise(setTimeout)` 只是等待 1 秒后直接置为成功态。用户填写的姓名、邮箱、留言不会被发送到任何地方，线索全部丢失。

#### 表单缺乏实质验证

当前只依赖 HTML5 原生 `required` 属性，存在以下漏洞：

- 邮箱格式：`<input type="email">` 的原生校验极宽松，`a@b` 可通过
- 手机号：`<input type="tel">` 完全不做格式校验，任意字符串均可提交
- 无防重复提交：`status === 'submitting'` 期间 `disabled` 可被绕过
- 无字段长度限制：留言框无 `maxLength`，可输入任意长度文本

#### `next/image` 未实际落地

内容数据层在所有产品、解决方案、博客条目中统一预留了 `coverImage` 字段（如 `content/products/data-platform.json` 的 `"coverImage": "/images/products/data-platform.jpg"`），但全站没有任何组件实际渲染 `<Image>`。

```bash
# 验证：搜索全站 next/image 使用情况
$ grep -rn "next/image" app/ components/
# 无输出
```

`ProductCardGrid`、`BlogCardGrid`、`SolutionCardGrid` 等卡片组件均忽略了 `coverImage` 字段，导致所有卡片无封面图，视觉信息密度不足，且 T7 中设计的 srcset 优化完全未生效。

---

### 1.2 内容与代码耦合（硬编码）

#### Footer 产品列表硬编码

**文件**：`components/layout/Footer.tsx`（第 26–28 行）

```tsx
<li><Link href="/products/data-platform">智能数据平台</Link></li>
<li><Link href="/products/ai-assistant">AI 智能助手</Link></li>
<li><Link href="/products/cloud-security">云安全管家</Link></li>
```

产品名称和 slug 均硬编码在组件中。当 `content/products/` 新增一个产品时，`generateStaticParams` 会自动生成新页面，`ProductCardGrid` 会自动展示新卡片，但 **Footer 不会自动更新**，导致新产品在导航中不可达。

正确做法应与 `lib/products.ts` 的 `getAllProductMetas()` 对齐，由 Server Component 读取数据后动态渲染链接。

#### Footer 解决方案文案违反 `LocalizedString` 范式

**文件**：`components/layout/Footer.tsx`（第 35–37 行）

```tsx
{locale === 'zh' ? '制造业数字化' : 'Manufacturing'}
{locale === 'zh' ? '金融科技' : 'FinTech'}
{locale === 'zh' ? '零售业智能升级' : 'Retail Intelligence'}
```

这里的双语切换用三元表达式实现，与全站其他地方统一使用的 `LocalizedString` 范式不一致，且文案与 `content/solutions/index.json` 中的 `title` 字段重复维护，修改时需要同步两处。

#### 根 layout `description` 无英文版本

**文件**：`app/layout.tsx`（第 17 行）

```ts
description: 'TechCo 提供智能数据平台、AI 助手、云安全等企业级产品，帮助企业实现数字化转型。',
```

根 layout 的 `metadata` 是全局回退值，当某个页面的 `generateMetadata` 没有设置 `description` 时会使用此值。当前该字段为纯中文，英文用户访问 `/en/` 路径时，若元数据回退到此处，搜索引擎会获取到中文描述。

---

### 1.3 错误处理与降级缺失

#### 无 `loading.tsx` 加载态

App Router 支持在路由目录下放置 `loading.tsx`，在页面数据获取期间自动展示骨架屏。当前 `app/[locale]/` 下没有任何 `loading.tsx`：

```
app/[locale]/
├── layout.tsx
├── page.tsx
├── blog/
│   ├── page.tsx        ← ISR 页面，revalidate 后重新生成期间无加载态
│   └── [slug]/
│       └── page.tsx
└── ...                 ← 所有路由均缺少 loading.tsx
```

ISR 页面在后台重新生成期间会短暂出现空白或旧内容闪烁，`loading.tsx` 可提供过渡状态。

#### 无 `error.tsx` 错误边界

当前没有 `error.tsx` 或 `global-error.tsx`。`lib/` 数据层的 `JSON.parse` 和 `fs.readFileSync` 均无 try/catch，内容文件格式损坏时异常会向上冒泡，Next.js 回退到默认错误页面（开发环境显示堆栈，生产环境显示空白 500 页）。

**文件**：`lib/products.ts`（第 8–9 行）

```ts
const raw = fs.readFileSync(path.join(PRODUCTS_DIR, 'index.json'), 'utf-8')
return JSON.parse(raw)  // JSON 格式错误 → 未捕获异常 → 页面崩溃
```

---

### 1.4 国际化不完整

#### 无 `middleware.ts`，语言检测缺失

当前 `app/page.tsx` 无条件重定向到 `/zh`：

```ts
// app/page.tsx
export default function RootPage() {
  redirect('/zh')   // 始终跳中文，忽略浏览器语言偏好
}
```

用户浏览器语言设置为英文（`Accept-Language: en`）时，仍会进入 `/zh` 路径，体验割裂。`next-intl` 提供了标准的 `middleware.ts` 模板，可读取 `Accept-Language` 请求头实现首次访问自动匹配语言。

#### `<html>` 标签缺少 `lang` 属性动态设置

**文件**：`app/layout.tsx`（第 25 行）

```tsx
<html className={inter.variable}>   // 无 lang 属性
```

根 layout 中 `<html>` 没有 `lang` 属性。虽然 `app/[locale]/layout.tsx` 在 `<div>` 上设置了 `lang={locale}`，但屏幕阅读器和搜索引擎优先读取 `<html lang>`，当前实现不符合 WCAG 无障碍规范。

---

### 1.5 SEO 残缺

#### 所有页面缺少 OG 封面图

当前 `generateMetadata` 中的 `openGraph` 均未设置 `images` 字段：

```ts
// app/[locale]/blog/[slug]/page.tsx
openGraph: {
  title: post.title[loc],
  description: post.description[loc],
  type: 'article',
  // images: 缺失 → 社交平台分享时无封面图，只显示文字卡片
},
```

Twitter/X、微信、LinkedIn 等平台在预览链接时会抓取 `og:image`，缺失时展示效果大幅下降。

#### 产品详情页缺少 JSON-LD

仅博客文章页有 `Article` 类型的 JSON-LD，产品详情页（`app/[locale]/products/[slug]/page.tsx`）没有对应的 `Product` 类型结构化数据。Google 搜索支持 `Product` 类型展示价格、评分等富摘要，对企业产品页的搜索曝光有直接价值。

---

### 1.6 性能设计未落地

#### `lib/` 数据函数无缓存，存在重复 I/O

`getAllBlogPostMetas()`、`getAllProductMetas()` 等函数每次调用都同步读取磁盘。首页同时调用了多个数据函数：

**文件**：`app/[locale]/page.tsx`（第 40–43 行）

```ts
const products = getAllProductMetas()    // → 读取 content/products/index.json
const solutions = getAllSolutionMetas()  // → 读取 content/solutions/index.json
const posts = getRecentBlogPosts(3)     // → readdirSync + 3 次 readFileSync
const about = getAboutData()            // → 读取 content/about.json
```

同一个请求内，若多个组件或函数调用了相同的数据函数，会触发重复的文件读取。Next.js 提供 `React.cache()` / `unstable_cache()` 用于在同一渲染周期内去重和缓存数据调用，当前未使用。

#### 图片无 blur 占位符

即使后续补全 `<Image>` 组件，当前内容数据中也没有预计算的 `blurDataURL` 字段。图片未加载时会出现空白区域跳变，影响 CLS 指标和视觉稳定性。

---

### 1.7 工程化缺失

#### 无测试

```bash
$ find . -name "*.test.*" -o -name "*.spec.*" | grep -v node_modules
# 无输出
```

全站没有任何测试文件。当前缺失的测试层次：

| 测试类型 | 缺失内容 |
|--------|---------|
| 单元测试 | `lib/` 数据函数的边界条件（slug 不存在、文件损坏） |
| 组件测试 | Props 契约验证、双语渲染正确性 |
| E2E 测试 | 语言切换路径、表单提交流程、404 处理 |

#### 无 CI/CD 配置

根目录没有 `.github/workflows/` 目录，无 GitHub Actions 配置。当前依赖人工在本地运行 `tsc --noEmit` 和 `eslint`，PR 合并前没有自动化门禁，类型错误和 lint 问题可能进入主分支。

#### 无代码格式化工具

`package.json` 的 `devDependencies` 中没有 Prettier，也没有 `husky` / `lint-staged` 等 pre-commit hook 工具。团队协作时代码风格完全依赖编辑器配置，无法强制统一。

---

## 二、短期迭代（低成本，可立即修）

本章涉及的改动均在现有架构内完成，不引入新的外部依赖，单项改动量在 10–50 行以内。

### 2.1 修复 Footer 硬编码

**改动目标**：Footer 的产品列表和解决方案列表从 `lib/` 数据层动态读取，新增内容自动出现在导航中。

Footer 是 Server Component，可以直接调用 `getAllProductMetas()` 和 `getAllSolutionMetas()`，无需额外改造。

```tsx
// components/layout/Footer.tsx（改造后）
import { getAllProductMetas } from '@/lib/products'
import { getAllSolutionMetas } from '@/lib/solutions'
import type { Locale } from '@/types/common'

export default async function Footer({ locale }: FooterProps) {
  const t = await getTranslations({ locale, namespace: 'footer' })
  const loc = locale as Locale

  const products = getAllProductMetas()    // 从 content/products/index.json 读取
  const solutions = getAllSolutionMetas()  // 从 content/solutions/index.json 读取

  return (
    <footer>
      {/* 产品列表：动态渲染，新增产品自动出现 */}
      <ul>
        {products.map((p) => (
          <li key={p.slug}>
            <Link href={`/products/${p.slug}`}>{p.name[loc]}</Link>
          </li>
        ))}
      </ul>

      {/* 解决方案列表：使用 LocalizedString 范式，统一双语取值 */}
      <ul>
        {solutions.map((s) => (
          <li key={s.slug}>
            <Link href={`/solutions/${s.slug}`}>{s.title[loc]}</Link>
          </li>
        ))}
      </ul>
    </footer>
  )
}
```

同时删除 `locale === 'zh' ? '...' : '...'` 三元表达式，统一使用 `s.title[loc]`，与全站 `LocalizedString` 范式对齐。

---

### 2.2 补全 `<Image>` 组件应用

**改动目标**：`ProductCardGrid`、`BlogCardGrid` 等卡片组件实际渲染 `coverImage`，启用 srcset 优化。

以 `BlogCardGrid` 为例，在卡片顶部添加封面图区域：

```tsx
// components/sections/BlogCardGrid.tsx（改造后）
import Image from 'next/image'

// 卡片内部：
<div className="relative aspect-[16/9] overflow-hidden rounded-t-2xl bg-slate-100">
  <Image
    src={post.coverImage}
    alt={post.title[locale]}
    fill                      // 填满父容器，配合 aspect-ratio 控制高度
    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
    className="object-cover group-hover:scale-105 transition-transform duration-300"
  />
</div>
```

`ProductCardGrid` 和 `SolutionCardGrid` 同理。`HeroSection` 若有背景图则加 `priority` 属性。

改动后 `next/image` 自动处理：WebP/AVIF 格式转换、srcset 生成、懒加载、占位尺寸预留（消除 CLS）。

---

### 2.3 添加 `middleware.ts` 语言自动检测

**改动目标**：首次访问 `/` 时根据浏览器 `Accept-Language` 请求头重定向到匹配语言，而非始终跳 `/zh`。

next-intl 提供了标准的 middleware 集成方式，只需新建 `middleware.ts` 并将 `app/page.tsx` 的硬重定向替换掉：

```ts
// middleware.ts（新建于项目根目录）
import createMiddleware from 'next-intl/middleware'
import { routing } from '@/lib/i18n/routing'

export default createMiddleware(routing)
// routing 已配置 locales: ['zh', 'en']、defaultLocale: 'zh'
// middleware 自动：
//   1. 读取 Accept-Language 请求头，匹配最优语言
//   2. 对无语言前缀的路径（如 /products）注入重定向
//   3. defaultLocale 作为兜底

export const config = {
  matcher: ['/((?!_next|.*\\..*).*)'],  // 仅拦截页面请求，忽略静态资源
}
```

```ts
// app/page.tsx（改造后）
// 删除硬编码的 redirect('/zh')
// middleware 在请求到达页面前已完成重定向，此文件可删除或保留为空导出
export default function RootPage() {}
```

---

### 2.4 添加 `loading.tsx` 与 `error.tsx`

**改动目标**：ISR 页面重新生成期间显示骨架屏，数据异常时展示友好错误页而非白屏。

在 `app/[locale]/` 目录下分别添加：

```tsx
// app/[locale]/loading.tsx（新建）
export default function Loading() {
  return (
    <div className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3 mb-4" />
        <div className="h-4 bg-slate-100 rounded w-2/3 mb-12" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-slate-100 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  )
}
```

```tsx
// app/[locale]/error.tsx（新建）
'use client'  // error.tsx 必须是 Client Component

interface ErrorProps {
  error: Error
  reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
  return (
    <div className="py-32 text-center">
      <h2 className="text-2xl font-bold text-slate-900 mb-4">页面加载失败</h2>
      <p className="text-slate-500 mb-8">{error.message}</p>
      <button
        onClick={reset}
        className="px-6 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
      >
        重试
      </button>
    </div>
  )
}
```

同时在 `lib/` 数据函数中补充 try/catch，将原始异常包装为业务语义清晰的错误信息：

```ts
// lib/products.ts（改造后）
export function getProductBySlug(slug: string): Product | null {
  const filePath = path.join(PRODUCTS_DIR, `${slug}.json`)
  if (!fs.existsSync(filePath)) return null
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
  } catch {
    throw new Error(`产品数据文件损坏：content/products/${slug}.json`)
  }
}
```

---

### 2.5 数据函数加 `React.cache()` 去重

**改动目标**：同一渲染周期内相同参数的数据函数调用只执行一次磁盘 I/O。

首页 `page.tsx` 在一次请求中调用了 4 个数据函数，若未来 Server Component 树中有多个节点都调用 `getAllProductMetas()`，会产生重复读取。`React.cache()` 以函数参数为 key 在请求级别缓存结果：

```ts
// lib/products.ts（改造后）
import { cache } from 'react'

export const getAllProductMetas = cache((): ProductMeta[] => {
  const raw = fs.readFileSync(path.join(PRODUCTS_DIR, 'index.json'), 'utf-8')
  return JSON.parse(raw)
  // 同一次 SSG/SSR 渲染中，无论被调用多少次，fs.readFileSync 只执行一次
})

export const getProductBySlug = cache((slug: string): Product | null => {
  // ...
})
```

`React.cache()` 的作用域是单次渲染请求，不跨请求持久化，因此不会引入数据过期问题，可以对所有 `lib/` 函数无损应用。

---

### 2.6 修复 `<html lang>` 属性

**改动目标**：根 layout 的 `<html>` 标签动态注入 `lang` 属性，符合 WCAG 无障碍规范。

当前根 layout 处理的是全局框架（字体变量、全局 CSS），不感知具体语言。`lang` 属性应在感知 locale 的 `app/[locale]/layout.tsx` 中设置：

```tsx
// app/[locale]/layout.tsx（改造后）
// Next.js App Router 支持从嵌套 layout 向上覆盖 <html> 属性
// 通过导出 generateMetadata 中的 alternates 或直接返回带 lang 的根元素

// 方案：在根 layout 接受 params，透传 locale
// app/layout.tsx
export default function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: { locale?: string }
}) {
  return (
    <html lang={params.locale ?? 'zh'} className={inter.variable}>
      <body>{children}</body>
    </html>
  )
}
```

改动后，`/zh/` 路径下 `<html lang="zh">`，`/en/` 路径下 `<html lang="en">`，屏幕阅读器和搜索引擎均可正确识别页面语言。

---

## 三、中期迭代（需要一定改造）

本章涉及的改动需要引入新依赖或对现有模块做结构性调整，单项工作量在 1–3 天。

### 3.1 联系表单接入真实后端

**改动目标**：替换 `ContactForm` 的假提交逻辑，将表单数据实际发送并持久化，同时补全字段验证。

**方案：Next.js Server Action + 服务端验证**

Server Action 是 Next.js 15 推荐的表单处理方式，在 Server Component 中定义，Client Component 调用，无需单独建立 API Route：

```ts
// app/[locale]/contact/actions.ts（新建）
'use server'

import { z } from 'zod'  // 新增依赖：zod 用于服务端 schema 验证

const ContactSchema = z.object({
  name:    z.string().min(1).max(50),
  company: z.string().min(1).max(100),
  email:   z.string().email(),
  phone:   z.string().regex(/^[\d\s\-+()]{7,20}$/).optional(),
  message: z.string().min(10).max(2000),
})

export async function submitContact(formData: FormData) {
  const result = ContactSchema.safeParse(Object.fromEntries(formData))
  if (!result.success) {
    return { ok: false, errors: result.error.flatten().fieldErrors }
  }

  // 接入真实渠道（根据部署环境选择其一）：
  // 方案 A：发送邮件（nodemailer / Resend API）
  // 方案 B：写入数据库（Supabase / PlanetScale）
  // 方案 C：推送到企业微信/飞书 Webhook
  await sendEmail(result.data)

  return { ok: true }
}
```

```tsx
// app/[locale]/contact/_components/ContactForm.tsx（改造后）
'use client'

import { useActionState } from 'react'   // React 19 新 Hook，管理 Server Action 状态
import { submitContact } from '../actions'

export default function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, null)

  return (
    <form action={action}>
      {/* 字段省略，同现有结构 */}
      {state?.errors?.email && (
        <p className="text-sm text-red-600">{state.errors.email[0]}</p>
      )}
      <button type="submit" disabled={pending}>
        {pending ? '提交中…' : '提交'}
      </button>
    </form>
  )
}
```

Server Action 的优势：验证逻辑在服务端执行，客户端 bundle 不增加 zod 体积；表单即使 JS 未加载也可通过原生 `<form action>` 提交（渐进增强）。

---

### 3.2 补充 OG 封面图（动态 `og:image`）

**改动目标**：每类页面生成专属 OG 图片，在社交平台分享时展示品牌化卡片。

Next.js 提供 `ImageResponse` API，可在路由目录下放置 `opengraph-image.tsx` 文件，在构建期（SSG 页面）或请求时（ISR 页面）用 JSX 渲染并输出为 PNG：

```tsx
// app/[locale]/blog/[slug]/opengraph-image.tsx（新建）
import { ImageResponse } from 'next/og'
import { getBlogPostBySlug } from '@/lib/blog'
import type { Locale } from '@/types/common'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

interface Props {
  params: { locale: string; slug: string }
}

export default async function OgImage({ params }: Props) {
  const post = getBlogPostBySlug(params.slug)
  const title = post?.title[params.locale as Locale] ?? 'TechCo Blog'

  return new ImageResponse(
    (
      <div style={{ display: 'flex', flexDirection: 'column',
                    width: '100%', height: '100%',
                    background: 'linear-gradient(135deg, #0f172a, #1e3a5f)',
                    padding: '80px', justifyContent: 'flex-end' }}>
        <div style={{ fontSize: 56, fontWeight: 700,
                      color: 'white', lineHeight: 1.2 }}>
          {title}
        </div>
        <div style={{ marginTop: 24, fontSize: 28, color: '#94a3b8' }}>
          TechCo · {post?.author}
        </div>
      </div>
    ),
    { ...size }
  )
}
```

Next.js 会自动将此文件的输出 URL 注入到对应页面的 `<meta property="og:image">` 标签，无需在 `generateMetadata` 中手动设置。产品详情页同理，新建 `app/[locale]/products/[slug]/opengraph-image.tsx`。

---

### 3.3 产品详情页补充 JSON-LD

**改动目标**：为产品页添加 `Product` 类型结构化数据，使 Google 可在搜索结果中展示产品富摘要。

**文件**：`app/[locale]/products/[slug]/page.tsx`（在 `return` 语句中补充）

```tsx
// app/[locale]/products/[slug]/page.tsx（改造后）
const productJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: product.name[loc],
  description: product.description[loc],
  brand: {
    '@type': 'Brand',
    name: 'TechCo',
  },
  offers: {
    '@type': 'Offer',
    url: `https://techco.com/${locale}/products/${slug}`,
    priceCurrency: 'CNY',
    availability: 'https://schema.org/InStock',
  },
}

return (
  <div>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
    />
    {/* 原有页面内容不变 */}
  </div>
)
```

与博客页已有的 `Article` JSON-LD 保持一致的注入方式（`app/[locale]/blog/[slug]/page.tsx` 第 74–76 行）。

---

### 3.4 引入 Vitest 单元测试

**改动目标**：覆盖 `lib/` 数据层的核心路径和边界条件，建立最小可信测试基线。

Vitest 与 Next.js 的 TypeScript 配置兼容，无需额外 babel 配置：

```bash
npm install -D vitest @vitest/coverage-v8
```

优先测试最易出错的两类场景——slug 不存在和文件格式损坏：

```ts
// lib/products.test.ts（新建）
import { describe, it, expect } from 'vitest'
import { getProductBySlug, getAllProductMetas } from './products'

describe('getProductBySlug', () => {
  it('返回已有产品数据', () => {
    const product = getProductBySlug('data-platform')
    expect(product).not.toBeNull()
    expect(product?.slug).toBe('data-platform')
    expect(product?.name.zh).toBeTruthy()
    expect(product?.name.en).toBeTruthy()   // 验证双语字段均存在
  })

  it('slug 不存在时返回 null，不抛出异常', () => {
    expect(() => getProductBySlug('non-existent')).not.toThrow()
    expect(getProductBySlug('non-existent')).toBeNull()
  })
})

describe('getAllProductMetas', () => {
  it('返回数组且每项包含必要字段', () => {
    const metas = getAllProductMetas()
    expect(metas.length).toBeGreaterThan(0)
    metas.forEach((p) => {
      expect(p.slug).toBeTruthy()
      expect(p.name.zh).toBeTruthy()
      expect(p.name.en).toBeTruthy()
    })
  })
})
```

同类测试应覆盖 `lib/blog.ts`、`lib/solutions.ts`、`lib/about.ts`，共约 20–30 个用例。

---

### 3.5 配置 GitHub Actions CI

**改动目标**：每次 PR 自动执行类型检查、lint、测试、构建，形成合并门禁。

```yaml
# .github/workflows/ci.yml（新建）
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - run: npm ci

      - name: Type check
        run: npx tsc --noEmit
        # 对应本地 0 error 验证，任何新引入的类型错误会在此暴露

      - name: Lint
        run: npx eslint . --max-warnings 0
        # --max-warnings 0：warning 也视为失败，防止 lint 问题积累

      - name: Test
        run: npx vitest run --coverage
        # 引入 3.4 的 Vitest 后启用

      - name: Build
        run: npm run build
        # 全量构建验证 SSG 页面生成无误
```

四个步骤串行执行，任一失败则 PR 无法合并。构建步骤同时验证了所有 `generateStaticParams` 路径可正常生成，是比单元测试更全面的集成验证。

---

### 3.6 引入 Prettier 与 pre-commit hooks

**改动目标**：统一代码格式，提交前自动修复可自动修复的问题。

```bash
npm install -D prettier husky lint-staged
npx husky init
```

```json
// .prettierrc（新建）
{
  "semi": false,
  "singleQuote": true,
  "trailingComma": "es5",
  "printWidth": 100,
  "plugins": ["prettier-plugin-tailwindcss"]
  // prettier-plugin-tailwindcss：自动按推荐顺序排列 Tailwind 类名
}
```

```json
// package.json（追加）
{
  "lint-staged": {
    "*.{ts,tsx}": ["prettier --write", "eslint --fix --max-warnings 0"],
    "*.{json,md}": ["prettier --write"]
  }
}
```

```bash
# .husky/pre-commit（自动生成后修改）
npx lint-staged
```

`lint-staged` 只对本次 `git add` 的文件执行检查，不扫描整个项目，提交速度不受影响。

---

## 四、长期迭代（架构演进）

本章涉及对现有架构的根本性替换或扩展，每项工作量在 1–2 周，需要在业务需求驱动下评估优先级。

### 4.1 内容层接入 Headless CMS

**现状问题**

当前内容存储在本地 `content/` 目录，每次新增或修改内容都需要：提交代码 → 触发构建 → 等待部署。非技术角色（运营、产品、市场）无法独立更新内容，内容发布完全依赖开发介入。

**演进方向**

引入 Headless CMS 将内容编辑与代码部署解耦。推荐两种选型：

| 方案 | 适合场景 | 接入复杂度 |
|------|---------|-----------|
| **Sanity** | 内容结构复杂、需要实时预览、团队有内容编辑角色 | 中 |
| **Notion API** | 团队已在用 Notion、内容结构较简单、快速启动 | 低 |

以 Sanity 为例，迁移后 `lib/` 数据层的接口保持不变，仅替换数据源：

```ts
// lib/products.ts（迁移后）
import { sanityClient } from '@/lib/sanity/client'

// 接口签名不变，调用方（page.tsx、generateStaticParams）零改动
export async function getAllProductMetas(): Promise<ProductMeta[]> {
  return sanityClient.fetch(`*[_type == "product"]{ slug, name, tagline, tags, featured }`)
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const result = await sanityClient.fetch(
    `*[_type == "product" && slug.current == $slug][0]`,
    { slug }
  )
  return result ?? null
}
```

`lib/` 的函数签名不变，所有 `page.tsx` 和 `generateStaticParams` 无需修改，改造范围隔离在数据层内部。

**ISR 联动**：CMS 内容发布时通过 Webhook 调用 Next.js 的 `revalidatePath` 或 `revalidateTag` API，触发对应页面的按需重新生成，无需全量重新部署。

```ts
// app/api/revalidate/route.ts（新建）
import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-revalidate-secret')
  if (secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { type, slug } = await req.json()
  // CMS 发布产品时推送 { type: 'product', slug: 'data-platform' }
  revalidatePath(`/zh/products/${slug}`)
  revalidatePath(`/en/products/${slug}`)
  return NextResponse.json({ revalidated: true })
}
```

---

### 4.2 博客/产品全文搜索

**现状问题**

全站没有搜索入口。用户需要逐页浏览才能找到目标内容，博客文章数量增多后可发现性急剧下降。

**演进方向**

推荐 **Pagefind**，这是专为静态站点设计的本地搜索方案，在构建产物上直接建立索引，零运行时服务依赖：

```bash
# package.json scripts（追加）
"postbuild": "npx pagefind --site .next/server/app --output-path public/pagefind"
# 构建完成后自动扫描 HTML，生成搜索索引到 public/pagefind/
```

```tsx
// components/layout/SearchDialog.tsx（新建，Client Component）
'use client'

import { useEffect, useRef } from 'react'

export default function SearchDialog() {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Pagefind UI 懒加载，不影响首屏 bundle 体积
    import('/pagefind/pagefind-ui.js').then(({ PagefindUI }) => {
      new PagefindUI({ element: '#search', showImages: false })
    })
  }, [])

  return (
    <dialog>
      <div id="search" />   {/* Pagefind UI 挂载点 */}
    </dialog>
  )
}
```

Pagefind 的核心优势：索引在构建期生成，搜索在浏览器本地执行，无需后端搜索服务；支持中文分词；索引文件按需懒加载，用户打开搜索框时才下载。

若未来搜索需求升级（模糊搜索、搜索分析、个性化排序），可平滑迁移至 **Algolia**，接口层兼容。

---

### 4.3 Web Vitals 真实用户监控

**现状问题**

当前 LCP < 2.5s、CLS < 0.1 是基于代码分析的理论值，没有来自真实用户设备和网络条件的实测数据。不同地区、不同网络、不同设备的实际表现可能与理论值有较大偏差。

**演进方向**

接入 **Vercel Analytics**（若部署在 Vercel）或 **Google CrUX**（Chrome 用户体验报告）：

```tsx
// app/layout.tsx（接入 Vercel Analytics）
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />       {/* 页面访问统计 */}
        <SpeedInsights />   {/* Core Web Vitals 真实用户数据采集 */}
      </body>
    </html>
  )
}
```

若部署平台不是 Vercel，可使用 Next.js 内置的 `reportWebVitals` 钩子，将数据上报到自托管的分析服务（如 Plausible、Umami）：

```ts
// app/layout.tsx 或独立文件
export function reportWebVitals(metric: NextWebVitalsMetric) {
  // metric.name: 'FCP' | 'LCP' | 'CLS' | 'FID' | 'TTFB' | 'INP'
  if (metric.name === 'LCP' || metric.name === 'CLS') {
    fetch('/api/vitals', {
      method: 'POST',
      body: JSON.stringify(metric),
    })
  }
}
```

监控数据建立后，可对照 PageSpeed Insights 的分位数数据（P75）定向优化，而非依赖理论分析。

---

### 4.4 支持第三种语言的扩展路径

**现状问题**

当前 `Locale = 'zh' | 'en'` 是一个联合类型，全站所有 `LocalizedString` 字段只有两个 key。若未来需要支持第三种语言（如日语 `ja`），改动会扩散到以下位置：

```
types/common.ts          → Locale 类型追加 'ja'
types/*.ts               → LocalizedString 追加 ja 字段
content/**/*.json        → 所有内容文件补充 ja 字段
content/**/*.mdx         → 博客/解决方案正文翻译
messages/ja.json         → UI 文案翻译文件（新建）
lib/i18n/routing.ts      → locales 数组追加 'ja'
i18n/request.ts          → messageLoaders 追加 ja 加载器
```

**演进建议**

在引入第三语言之前，先做两项架构加固：

**① 将 `LocalizedString` 改为索引签名**，使语言扩展不需要修改类型定义：

```ts
// types/common.ts（演进后）
export type Locale = 'zh' | 'en'   // 仍保留联合类型用于编译期约束

export type LocalizedString = Record<Locale, string>
// 等价于 { zh: string; en: string }
// 当 Locale 扩展为 'zh' | 'en' | 'ja' 时，LocalizedString 自动要求三个 key
// 所有未补充 ja 字段的内容文件会在 tsc --noEmit 时报错，实现强制完整性检查
```

**② 内容层建立语言完整性校验脚本**，在 CI 中验证所有内容文件的双语/多语字段均已填写：

```ts
// scripts/check-i18n-completeness.ts（新建）
import { getAllProductMetas } from '@/lib/products'
import { routing } from '@/lib/i18n/routing'

const products = getAllProductMetas()
const missing: string[] = []

for (const product of products) {
  for (const locale of routing.locales) {
    if (!product.name[locale as Locale]) {
      missing.push(`products/${product.slug}: name.${locale} 缺失`)
    }
  }
}

if (missing.length > 0) {
  console.error('多语言字段不完整：\n' + missing.join('\n'))
  process.exit(1)
}
```

加固后，每次新增语言或新增内容条目时，CI 会精确报告哪些字段缺少翻译，而不是等到运行时才出现空白。
