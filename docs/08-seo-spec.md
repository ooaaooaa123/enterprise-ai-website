# SEO 规范

## Metadata 配置规范

### 根 layout metadata（`app/layout.tsx`）

```typescript
import type { Metadata } from 'next'

export const metadata: Metadata = {
  metadataBase: new URL('https://example.com'),
  // 由各页面覆盖，根 layout 仅设置全局默认值
  title: {
    default: '企业名称 | 官网',
    template: '%s | 企业名称',
  },
  description: '企业官网默认描述',
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    alternateLocale: 'en_US',
    siteName: '企业名称',
  },
}
```

### 各页面 generateMetadata 规范

每个 `page.tsx` 必须导出 `generateMetadata` 函数（静态页面可导出 `metadata` 常量，动态页面使用 `generateMetadata`）。

#### 首页

```typescript
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'home' })

  return {
    title: t('meta.title'),           // "企业名称 - 官网"
    description: t('meta.description'),
    openGraph: {
      title: t('meta.title'),
      description: t('meta.description'),
      url: `/${locale}`,
      images: [{ url: '/images/og/home.jpg', width: 1200, height: 630 }],
    },
    alternates: {
      canonical: `/${locale}`,
      languages: {
        'zh': '/zh',
        'en': '/en',
      },
    },
  }
}
```

#### 动态详情页（产品/解决方案/博客）

```typescript
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const product = getProductBySlug(slug)

  if (!product) return { title: 'Not Found' }

  return {
    title: product.name[locale],
    description: product.tagline[locale],
    openGraph: {
      title: product.name[locale],
      description: product.tagline[locale],
      url: `/${locale}/products/${slug}`,
      images: [{ url: product.coverImage, width: 1200, height: 630 }],
    },
    alternates: {
      canonical: `/${locale}/products/${slug}`,
      languages: {
        'zh': `/zh/products/${slug}`,
        'en': `/en/products/${slug}`,
      },
    },
  }
}
```

---

## Metadata 字段规范

### 必填字段

| 字段 | 要求 |
|------|------|
| `title` | 每页唯一；中文 < 30 字，英文 < 60 字符 |
| `description` | 每页唯一；中文 50~120 字，英文 120~160 字符 |
| `openGraph.images` | 尺寸 1200×630px，格式 jpg/png，< 1MB |
| `alternates.canonical` | 指向当前语言版本的规范 URL |
| `alternates.languages` | 声明所有语言版本，供搜索引擎识别 |

### 禁止事项

- 不同页面重复使用相同的 `description`
- 不在 `title` 中堆砌关键词
- OG 图片不使用外部 URL（使用 `/public/images/og/` 下的本地图片）

---

## Open Graph 图片规范

### 图片存放

```
public/images/og/
├── home.jpg                ← 首页 OG 图（默认）
├── products.jpg            ← 产品列表页
├── solutions.jpg           ← 解决方案列表页
├── blog.jpg                ← 博客列表页
└── default.jpg             ← 无专属 OG 图时的兜底图
```

### 详情页 OG 图

产品/解决方案/博客详情页使用各自的 `coverImage` 作为 OG 图，需确保：
- 尺寸至少 1200×630px（可裁剪）
- 在图片中包含必要的文字信息（产品名/文章标题）

---

## JSON-LD 结构化数据

### 组织信息（首页）

```typescript
// app/[locale]/page.tsx
const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: '企业名称',
  url: 'https://example.com',
  logo: 'https://example.com/images/logo.png',
  sameAs: [
    'https://www.linkedin.com/company/...',
    'https://twitter.com/...',
  ],
}

// 在 JSX 中注入
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
/>
```

### 产品详情页

```typescript
const productJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: product.name[locale],
  description: product.description[locale],
  image: `https://example.com${product.coverImage}`,
  brand: { '@type': 'Brand', name: '企业名称' },
}
```

### 博客文章页

```typescript
const articleJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: post.title[locale],
  description: post.description[locale],
  image: `https://example.com${post.coverImage}`,
  datePublished: post.publishedAt,
  author: { '@type': 'Person', name: post.author },
  publisher: {
    '@type': 'Organization',
    name: '企业名称',
    logo: { '@type': 'ImageObject', url: 'https://example.com/images/logo.png' },
  },
}
```

---

## Sitemap 生成

### `app/sitemap.ts`

```typescript
import type { MetadataRoute } from 'next'
import { getAllProductSlugs } from '@/lib/products'
import { getAllSolutionSlugs } from '@/lib/solutions'
import { getAllBlogPostMetas } from '@/lib/blog'

const BASE_URL = 'https://example.com'
const LOCALES = ['zh', 'en']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const productSlugs = getAllProductSlugs()
  const solutionSlugs = getAllSolutionSlugs()
  const blogPosts = getAllBlogPostMetas()

  const staticPages = ['', '/products', '/solutions', '/blog', '/about', '/contact']

  const entries: MetadataRoute.Sitemap = []

  // 静态页面
  for (const locale of LOCALES) {
    for (const page of staticPages) {
      entries.push({
        url: `${BASE_URL}/${locale}${page}`,
        lastModified: new Date(),
        changeFrequency: page === '/blog' ? 'daily' : 'monthly',
        priority: page === '' ? 1.0 : 0.8,
      })
    }
  }

  // 动态页面
  for (const locale of LOCALES) {
    for (const slug of productSlugs) {
      entries.push({
        url: `${BASE_URL}/${locale}/products/${slug}`,
        changeFrequency: 'monthly',
        priority: 0.7,
      })
    }
    for (const post of blogPosts) {
      entries.push({
        url: `${BASE_URL}/${locale}/blog/${post.slug}`,
        lastModified: new Date(post.publishedAt),
        changeFrequency: 'yearly',
        priority: 0.6,
      })
    }
  }

  return entries
}
```

---

## robots.txt 生成

### `app/robots.ts`

```typescript
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: 'https://example.com/sitemap.xml',
  }
}
```
