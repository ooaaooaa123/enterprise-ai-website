# 性能优化规范

## Core Web Vitals 目标

| 指标 | 全名 | 目标值（Good） | 说明 |
|------|------|-------------|------|
| **LCP** | Largest Contentful Paint | < 2.5s | 最大内容元素渲染时间，通常是首屏 Hero 图或标题 |
| **CLS** | Cumulative Layout Shift | < 0.1 | 布局稳定性，图片/字体加载时不应引起页面抖动 |
| **INP** | Interaction to Next Paint | < 200ms | 交互响应时间（替代 FID） |

---

## 图片优化（next/image）

### 基本规范

```typescript
import Image from 'next/image'

// 正确用法
<Image
  src="/images/products/cover.jpg"
  alt="产品封面图"
  width={800}
  height={450}
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
/>
```

### 必须设置 `sizes` 属性

`sizes` 告诉浏览器在不同视口宽度下图片的显示尺寸，Next.js 据此生成合适的 srcset。

| 场景 | sizes 示例 |
|------|-----------|
| 全宽横幅（Hero） | `100vw` |
| 三列网格卡片封面 | `(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw` |
| 两列布局 | `(max-width: 768px) 100vw, 50vw` |
| 固定尺寸缩略图 | `200px` |

### priority 属性

首屏可见的图片（Hero 图、首屏产品封面）必须设置 `priority`，避免 LCP 被 lazy loading 延迟：

```typescript
// 首屏 Hero 图
<Image src="..." alt="..." priority />
```

非首屏图片不设置 `priority`（默认 lazy loading）。

### fill 模式（响应式容器）

```typescript
// 当容器尺寸由 CSS 控制时使用 fill 模式
<div className="relative aspect-video">
  <Image
    src="/images/cover.jpg"
    alt="封面"
    fill
    sizes="(max-width: 768px) 100vw, 50vw"
    className="object-cover"
  />
</div>
```

### 图片格式

- 所有图片存放在 `public/images/` 下，使用 `.jpg` 或 `.png`
- Next.js 自动转换为 WebP/AVIF 格式输出
- 不在代码中手动引用 `.webp` 格式（交给 Next.js 自动处理）
- 原始图片最大宽度：2400px（超出无意义）

### 禁止的用法

```typescript
// ❌ 不指定 sizes（会生成不合适的 srcset）
<Image src="..." alt="..." width={800} height={450} />

// ❌ 对非首屏图片设置 priority（增加不必要的预加载）
<Image src="..." alt="..." priority />  // 在列表底部的卡片图

// ❌ 使用 <img> 标签代替 next/image
<img src="/images/cover.jpg" alt="..." />
```

---

## 字体优化（next/font）

### 使用规范

在根 `app/layout.tsx` 中统一加载字体：

```typescript
import { Inter, Noto_Sans_SC } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

const notoSansSC = Noto_Sans_SC({
  subsets: ['chinese-simplified'],
  weight: ['400', '500', '700'],
  display: 'swap',
  variable: '--font-noto-sans-sc',
})

export default function RootLayout({ children }) {
  return (
    <html className={`${inter.variable} ${notoSansSC.variable}`}>
      <body>{children}</body>
    </html>
  )
}
```

### display: 'swap' 的作用

- 避免 **FOIT**（Flash of Invisible Text）：字体加载期间先显示系统字体，而非不显示文字
- 避免 **FOUT**（Flash of Unstyled Text）幅度最小化：字体加载完成后切换，CLS 影响可控
- `next/font` 自动内联字体 CSS，消除额外的网络请求

### 不要使用 @import 引入 Google Fonts

```typescript
// ❌ 在 CSS 中直接 @import Google Fonts（额外网络请求，无优化）
@import url('https://fonts.googleapis.com/css2?family=Inter');

// ✅ 使用 next/font/google
```

---

## 代码分割与懒加载

### 自动代码分割

Next.js App Router 默认按路由自动分割代码，无需手动配置。每个 `page.tsx` 是独立 chunk。

### 手动懒加载（dynamic import）

仅在以下场景使用 `dynamic()`：

1. **大型 Client Component**，仅在特定用户交互后才显示（如弹窗、复杂图表）
2. **第三方重型库**（如地图组件、视频播放器）

```typescript
import dynamic from 'next/dynamic'

// 懒加载地图组件（约 200KB+）
const MapEmbed = dynamic(() => import('@/components/MapEmbed'), {
  loading: () => <div className="h-64 bg-gray-100 animate-pulse" />,
  ssr: false,  // 地图库依赖浏览器 API，禁用服务端渲染
})
```

### 不需要使用 dynamic() 的场景

- 普通 Server Component（天然不在客户端 bundle 中）
- 小型 Client Component（< 10KB）
- 路由级别的代码分割（已自动处理）

---

## 路由预取（Prefetch）

### next/link 默认行为

`<Link>` 组件在视口内时自动预取目标页面的 JavaScript chunk：

```typescript
import Link from 'next/link'

// ✅ 默认行为：进入视口时预取
<Link href="/products">产品</Link>

// 关闭预取（适用于超长列表，避免预取过多页面）
<Link href={`/blog/${post.slug}`} prefetch={false}>
  {post.title}
</Link>
```

### 建议

- 导航栏链接：默认预取（用户可能立即跳转）
- 博客文章列表中的链接：设置 `prefetch={false}`（文章多，避免浪费带宽）
- 推荐产品/相关内容卡片：默认预取

---

## Server Components 减少 JS Bundle

### 核心原则

Server Component 的代码**不包含在客户端 bundle 中**。将数据处理、格式化逻辑放在 Server Component，可以显著减少 hydration 体积。

```typescript
// ✅ 在 Server Component 中格式化数据，Client 只接收纯数据
// ProductDetailPage（Server）
const product = getProductBySlug(slug)
const formattedDate = formatDate(product.updatedAt)  // 格式化在服务端完成
return <ProductCard data={product} formattedDate={formattedDate} />

// ❌ 不要在 Client Component 中引入大型工具库只为格式化
// 'use client'
// import { format } from 'date-fns'  // 整个 date-fns 进入 bundle
```

---

## 性能检查清单

在开发完成后，逐项核查以下内容：

- [ ] 所有首屏图片设置了 `priority`
- [ ] 所有 `<Image>` 组件设置了 `sizes` 属性
- [ ] 无直接使用 `<img>` 标签（使用 `next/image` 代替）
- [ ] 字体通过 `next/font` 加载，无 `@import` 外部字体
- [ ] 大型第三方 Client 库使用 `dynamic()` 懒加载
- [ ] 博客文章列表的 `<Link>` 设置了 `prefetch={false}`
- [ ] 无不必要的 `'use client'` 声明（每个 Client Component 都有明确理由）
- [ ] 运行 `next build` 无 warning 关于未优化的图片或大 chunk
