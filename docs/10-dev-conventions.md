# 开发约定文档

## 文件命名约定

| 类型 | 规范 | 示例 |
|------|------|------|
| React 组件文件 | PascalCase | `ProductCard.tsx`, `HeroSection.tsx` |
| 工具函数/库文件 | camelCase | `formatDate.ts`, `getProductBySlug.ts` |
| Next.js 约定文件 | 全小写 | `page.tsx`, `layout.tsx`, `loading.tsx` |
| 路由目录 | kebab-case | `about-us/`, `blog/` |
| 内容数据文件 | kebab-case | `product-name.json`, `post-slug.mdx` |
| 翻译文件 | locale 代码 | `zh.json`, `en.json` |
| 类型定义文件 | camelCase | `product.ts`, `blogPost.ts` |

---

## TypeScript 规范

### tsconfig 要求

必须开启 `strict: true`，包含以下严格检查：
- `strictNullChecks`：不允许隐式 `null`/`undefined`
- `noImplicitAny`：不允许隐式 `any` 类型

### 类型使用规则

```typescript
// ✅ 使用 interface 定义数据形状
interface Product {
  slug: string
  name: LocalizedString
}

// ✅ 使用 type 定义联合类型或工具类型
type Locale = 'zh' | 'en'
type ProductCategory = 'saas' | 'paas' | 'api'

// ❌ 不使用 any（如必须，使用 unknown 并做类型收窄）
const data: any = ...          // ❌
const data: unknown = ...     // ✅，然后用 if / instanceof 收窄

// ❌ 不使用非空断言（!）规避 null 检查
const name = product!.name    // ❌
if (product) { const name = product.name }  // ✅

// ❌ 不使用类型断言绕过检查
const p = data as Product      // ❌（除非来自外部 API 且已验证结构）
```

### 组件 Props 类型

```typescript
// ✅ 每个组件定义显式 Props 接口
interface ProductCardProps {
  product: ProductMeta
  locale: Locale
  className?: string
}

export function ProductCard({ product, locale, className }: ProductCardProps) {
  ...
}
```

### 导入路径

使用 `@/` 别名代替相对路径（在 `tsconfig.json` 中配置 `paths`）：

```typescript
// ✅
import { ProductCard } from '@/components/sections/ProductCardGrid'
import type { Product } from '@/types/product'
import { getProductBySlug } from '@/lib/products'

// ❌
import { ProductCard } from '../../../components/sections/ProductCardGrid'
```

---

## 代码风格规范

### ESLint 配置方向

使用 Next.js 官方 ESLint 配置为基础：

```json
// .eslintrc.json
{
  "extends": ["next/core-web-vitals", "next/typescript"]
}
```

关键规则：
- 禁止 `console.log`（生产代码中），允许 `console.error`/`console.warn`
- 禁止未使用的变量（`@typescript-eslint/no-unused-vars`）
- React Hooks 规则（`react-hooks/rules-of-hooks`、`react-hooks/exhaustive-deps`）

### Prettier 配置

```json
// .prettierrc
{
  "semi": false,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
```

### 注释规范

- 只在逻辑不自明的地方写注释
- 不写描述代码做了什么的注释（代码本身应该自解释）
- 写注释解释**为什么**这样做，而不是做了什么

```typescript
// ✅ 解释原因
// 博客列表页使用 ISR 而非 SSG，以便文章发布后无需重新部署
export const revalidate = 3600

// ❌ 描述代码行为（冗余）
// 设置 revalidate 为 3600 秒
export const revalidate = 3600
```

---

## Git 规范

### 分支命名

```
main                    ← 主分支（生产环境）
develop                 ← 开发集成分支
feature/页面或功能描述   ← 功能开发分支
fix/问题描述            ← Bug 修复分支
content/内容描述        ← 纯内容更新分支（如添加博客文章）
```

示例：
```
feature/blog-listing-page
feature/i18n-setup
fix/product-card-image-aspect-ratio
content/add-q1-blog-posts
```

### Commit Message 规范

遵循 Conventional Commits 格式：

```
<type>(<scope>): <description>

type:
  feat     新功能
  fix      Bug 修复
  content  内容更新（博客、产品数据等）
  style    样式调整（不影响功能）
  refactor 重构（无新功能，无 Bug 修复）
  docs     文档更新
  chore    构建、依赖、配置更新

scope（可选）：受影响的模块，如 blog, products, i18n, seo
```

示例：
```
feat(blog): add blog listing page with ISR
feat(i18n): set up next-intl with zh/en support
fix(products): correct image aspect ratio on mobile
content(blog): add new article about Next.js Server Components
chore: upgrade next to 15.2.0
```

---

## 目录约定补充

### `_components/` 局部组件

页面专属、不复用的组件放在路由目录下的 `_components/` 子目录：

```
app/[locale]/about/
├── page.tsx
└── _components/
    ├── TimelineSection.tsx   ← 仅 about 页使用
    └── TeamGrid.tsx          ← 仅 about 页使用
```

以 `_` 开头的目录不参与路由（Next.js 约定）。

### `lib/` 工具函数原则

- 只放纯函数和数据读取函数
- 不放 React 组件相关代码
- 每个文件按领域命名（`products.ts`、`blog.ts`），不建立通用 `utils.ts`（容易变成垃圾桶文件）

### 环境变量

```
.env.local          ← 本地开发（不提交 git）
.env.production     ← 生产环境（CI/CD 中注入，不提交 git）
.env.example        ← 示例文件（提交 git，列出所有 key 但无实际值）
```

变量命名：全大写下划线分隔，Next.js 客户端可访问的变量以 `NEXT_PUBLIC_` 开头：

```
NEXT_PUBLIC_SITE_URL=https://example.com
NEXT_PUBLIC_GA_ID=G-XXXXXXXX
CONTACT_FORM_API_URL=https://api.example.com/contact  ← 服务端专用，不加前缀
```
