# 渲染策略文档

## 策略选择原则

| 渲染策略 | 适用场景 | 关键特征 |
|---------|---------|---------|
| **SSG** | 内容完全静态，构建时已知所有数据 | 性能最好，SEO 友好，无实时性需求 |
| **ISR** | 内容定期更新，但无需毫秒级实时性 | 兼顾性能与内容新鲜度，按时间段重新验证 |
| **SSR** | 请求时才能确定内容（如用户个性化） | 本项目暂不使用，官网无用户个性化需求 |

> 本项目数据来源为本地静态文件，**优先使用 SSG**；博客类内容未来可能频繁更新，使用 **ISR** 保留灵活性。

---

## 各页面渲染策略配置

### 首页 `/[locale]/`

```typescript
// app/[locale]/page.tsx
// 无需显式声明 revalidate，默认构建时静态生成
export default async function HomePage() { ... }
```

**策略**：SSG
**原因**：首页内容完全静态（Hero 文案、价值主张、精选产品），构建时确定，无需运行时重新生成。

---

### 产品列表页 `/[locale]/products`

```typescript
// app/[locale]/products/page.tsx
// 默认 SSG，无需额外配置
```

**策略**：SSG
**原因**：产品信息来自 `content/products/index.json`，构建时全部已知。

---

### 产品详情页 `/[locale]/products/[slug]`

```typescript
// app/[locale]/products/[slug]/page.tsx
export async function generateStaticParams() {
  const products = await getAllProducts()
  const locales = ['zh', 'en']
  return locales.flatMap((locale) =>
    products.map((p) => ({ locale, slug: p.slug }))
  )
}
```

**策略**：SSG + `generateStaticParams`
**原因**：slug 列表在构建时已知（本地文件），所有详情页提前静态生成。访问不存在的 slug 返回 404。

---

### 解决方案列表页 `/[locale]/solutions`

**策略**：SSG（同产品列表页）

---

### 解决方案详情页 `/[locale]/solutions/[slug]`

**策略**：SSG + `generateStaticParams`（同产品详情页）

---

### 博客列表页 `/[locale]/blog`

```typescript
// app/[locale]/blog/page.tsx
export const revalidate = 3600 // 1 小时重新验证
```

**策略**：ISR（`revalidate: 3600`）
**原因**：博客内容会定期新增，ISR 允许在不重新部署的情况下自动更新缓存，兼顾性能与内容新鲜度。

> 若文章更新非常不频繁，可改为纯 SSG；若需要发布后立即生效，可配合 On-Demand Revalidation（触发 revalidatePath）。

---

### 博客文章页 `/[locale]/blog/[slug]`

```typescript
// app/[locale]/blog/[slug]/page.tsx
export const revalidate = 3600

export async function generateStaticParams() {
  const posts = await getAllBlogPosts()
  const locales = ['zh', 'en']
  return locales.flatMap((locale) =>
    posts.map((p) => ({ locale, slug: p.slug }))
  )
}
```

**策略**：ISR + `generateStaticParams`
**原因**：构建时预生成已知文章页，`revalidate` 保证内容更新后缓存自动刷新。

---

### 关于我们 `/[locale]/about`

**策略**：SSG
**原因**：公司信息极少变动。

---

### 联系我们 `/[locale]/contact`

**策略**：SSG
**原因**：页面完全静态，表单逻辑为客户端行为。

---

## revalidate 时间配置汇总

| 页面 | revalidate | 说明 |
|------|-----------|------|
| 首页 | 默认（∞） | 构建时确定，不自动刷新 |
| 产品系列 | 默认（∞） | 同上 |
| 解决方案系列 | 默认（∞） | 同上 |
| 博客列表 | 3600s（1h） | 新文章发布后最多 1 小时生效 |
| 博客文章 | 3600s（1h） | 文章内容更新后最多 1 小时生效 |
| 关于我们 | 默认（∞） | 极少变动 |
| 联系我们 | 默认（∞） | 纯静态 |

---

## 静态数据读取约定

本项目数据来自本地文件系统，**不使用 fetch 缓存**（`fetch` 缓存针对 HTTP 请求），而是直接使用 Node.js `fs` 模块读取文件。

```typescript
// lib/products.ts 示例
import fs from 'fs'
import path from 'path'

export async function getAllProducts(): Promise<Product[]> {
  const filePath = path.join(process.cwd(), 'content/products/index.json')
  const raw = fs.readFileSync(filePath, 'utf-8')
  return JSON.parse(raw)
}
```

- 读取操作在 Server Components 或 `generateStaticParams` 中调用
- 无需 `cache()` 包裹（SSG 时构建期只执行一次）
- ISR 场景下每次重新验证会重新执行读取函数

---

## 强制静态/动态的显式声明

当 Next.js 无法自动判断时，使用以下导出强制声明：

```typescript
// 强制静态（即使使用了动态 API 也不降级为动态渲染）
export const dynamic = 'force-static'

// 强制动态（每次请求都重新渲染，本项目不使用）
export const dynamic = 'force-dynamic'
```

> 本项目所有页面均不使用 cookies()、headers() 等动态 API，理论上无需显式声明 `force-static`，但关键页面可加上以防止意外降级。
