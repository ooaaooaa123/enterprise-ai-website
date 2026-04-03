# 内容与静态数据规范

## 数据组织总览

本项目所有内容数据存放在 `content/` 目录，分为两种格式：
- **JSON**：结构化列表数据（产品 meta、解决方案 meta、公司信息）
- **MDX**：富文本内容（博客文章、解决方案详情、产品详情正文）

```
content/
├── products/
│   ├── index.json          ← 产品列表（所有产品的摘要信息）
│   ├── product-a.json      ← 单个产品完整数据
│   └── product-b.json
├── solutions/
│   ├── index.json          ← 解决方案列表
│   └── solution-a.mdx      ← 解决方案详情（含 frontmatter）
├── blog/
│   ├── post-slug-1.mdx     ← 博客文章（含 frontmatter）
│   └── post-slug-2.mdx
└── about.json              ← 公司信息
```

---

## JSON 文件格式规范

### 产品列表 `content/products/index.json`

```json
[
  {
    "slug": "product-a",
    "name": { "zh": "产品名称", "en": "Product Name" },
    "tagline": { "zh": "一句话描述", "en": "One line description" },
    "tags": ["SaaS", "AI"],
    "coverImage": "/images/products/product-a-cover.jpg",
    "featured": true
  }
]
```

### 产品详情 `content/products/[slug].json`

```json
{
  "slug": "product-a",
  "name": { "zh": "产品名称", "en": "Product Name" },
  "tagline": { "zh": "一句话描述", "en": "One line description" },
  "description": { "zh": "详细描述段落...", "en": "Full description..." },
  "tags": ["SaaS", "AI"],
  "coverImage": "/images/products/product-a-cover.jpg",
  "features": [
    {
      "icon": "shield",
      "title": { "zh": "功能名称", "en": "Feature Name" },
      "description": { "zh": "功能说明", "en": "Feature description" }
    }
  ],
  "specs": [
    { "label": { "zh": "支持语言", "en": "Languages" }, "value": "中文, English" }
  ],
  "relatedProducts": ["product-b", "product-c"]
}
```

### 公司信息 `content/about.json`

```json
{
  "founded": "2018",
  "mission": { "zh": "...", "en": "..." },
  "stats": [
    { "value": "500+", "label": { "zh": "服务客户", "en": "Clients Served" } }
  ],
  "milestones": [
    { "year": "2018", "event": { "zh": "公司成立", "en": "Company Founded" } }
  ],
  "team": [
    {
      "name": "张三",
      "role": { "zh": "首席执行官", "en": "CEO" },
      "bio": { "zh": "...", "en": "..." },
      "avatar": "/images/team/zhangsan.jpg"
    }
  ]
}
```

---

## MDX 文件规范

### frontmatter 必填字段

```yaml
---
slug: post-slug                    # 必填，唯一标识，与文件名一致
title:
  zh: 中文标题
  en: English Title
description:
  zh: 中文摘要（用于列表页和 meta description，100字以内）
  en: English summary (used for listing and meta, max 160 chars)
coverImage: /images/blog/cover.jpg  # 必填，封面图路径
publishedAt: 2024-03-01             # 必填，ISO 日期格式
category: tech                      # 必填：tech | industry | product
tags: [Next.js, React]             # 可选
author: 张三                       # 必填
featured: false                    # 可选，是否置顶精选
---
```

### frontmatter 完整示例（博客文章）

```yaml
---
slug: nextjs-server-components-guide
title:
  zh: Next.js Server Components 完全指南
  en: Complete Guide to Next.js Server Components
description:
  zh: 深入理解 Server Components 的工作原理与最佳实践
  en: Deep dive into how Server Components work and best practices
coverImage: /images/blog/server-components.jpg
publishedAt: 2024-03-15
category: tech
tags: [Next.js, React, Server Components]
author: 张三
featured: true
---

正文内容从这里开始...
```

### 解决方案 MDX frontmatter

```yaml
---
slug: manufacturing
title:
  zh: 制造业解决方案
  en: Manufacturing Solutions
description:
  zh: 针对制造业痛点的数字化转型方案
  en: Digital transformation for manufacturing industry
coverImage: /images/solutions/manufacturing.jpg
industry: manufacturing
relatedProducts: [product-a, product-b]
---
```

---

## TypeScript 类型定义

所有类型定义在 `types/` 目录，按领域分文件。

### `types/common.ts`

```typescript
export type Locale = 'zh' | 'en'

export type LocalizedString = {
  zh: string
  en: string
}
```

### `types/product.ts`

```typescript
import { LocalizedString } from './common'

export interface ProductMeta {
  slug: string
  name: LocalizedString
  tagline: LocalizedString
  tags: string[]
  coverImage: string
  featured: boolean
}

export interface ProductFeature {
  icon: string
  title: LocalizedString
  description: LocalizedString
}

export interface Product extends ProductMeta {
  description: LocalizedString
  features: ProductFeature[]
  specs: Array<{ label: LocalizedString; value: string }>
  relatedProducts: string[]
}
```

### `types/blog.ts`

```typescript
import { LocalizedString } from './common'

export interface BlogPostMeta {
  slug: string
  title: LocalizedString
  description: LocalizedString
  coverImage: string
  publishedAt: string
  category: 'tech' | 'industry' | 'product'
  tags: string[]
  author: string
  featured: boolean
}

export interface BlogPost extends BlogPostMeta {
  content: string  // MDX 源码或编译后内容
  readingTime: number  // 分钟数，读取时计算
}
```

---

## 数据读取工具函数规范

### 位置：`lib/` 目录

所有读取函数：
- 使用 Node.js `fs` 模块同步读取（构建时执行，无性能问题）
- 返回类型明确标注
- 不存在时返回 `null` 或空数组，不抛异常

### `lib/products.ts` 示例

```typescript
import fs from 'fs'
import path from 'path'
import type { Product, ProductMeta } from '@/types/product'

const PRODUCTS_DIR = path.join(process.cwd(), 'content/products')

export function getAllProductMetas(): ProductMeta[] {
  const raw = fs.readFileSync(path.join(PRODUCTS_DIR, 'index.json'), 'utf-8')
  return JSON.parse(raw)
}

export function getProductBySlug(slug: string): Product | null {
  const filePath = path.join(PRODUCTS_DIR, `${slug}.json`)
  if (!fs.existsSync(filePath)) return null
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
}

export function getAllProductSlugs(): string[] {
  return getAllProductMetas().map((p) => p.slug)
}
```

### `lib/blog.ts` 示例（含 MDX frontmatter 解析）

```typescript
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { BlogPostMeta, BlogPost } from '@/types/blog'

const BLOG_DIR = path.join(process.cwd(), 'content/blog')

export function getAllBlogPostMetas(): BlogPostMeta[] {
  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.mdx'))
  return files
    .map((file) => {
      const raw = fs.readFileSync(path.join(BLOG_DIR, file), 'utf-8')
      const { data } = matter(raw)
      return data as BlogPostMeta
    })
    .sort((a, b) => (a.publishedAt > b.publishedAt ? -1 : 1))
}

export function getBlogPostBySlug(slug: string): BlogPost | null {
  const filePath = path.join(BLOG_DIR, `${slug}.mdx`)
  if (!fs.existsSync(filePath)) return null
  const raw = fs.readFileSync(filePath, 'utf-8')
  const { data, content } = matter(raw)
  return {
    ...(data as BlogPostMeta),
    content,
    readingTime: Math.ceil(content.length / 500),
  }
}
```

---

## 多语言数据读取约定

JSON 数据中的文本字段均为 `LocalizedString` 结构，在组件层按 locale 取值：

```typescript
// 在 Server Component 中
const product = getProductBySlug(slug)
const title = product.name[locale]  // 'zh' | 'en'
```

不在数据层做翻译，保持数据与展示分离。
