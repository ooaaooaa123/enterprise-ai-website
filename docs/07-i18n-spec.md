# 国际化规范

## 方案选型

使用 **next-intl**（v3.x）实现中英双语支持。

**选择理由**：
- 原生支持 Next.js App Router（Server Component 和 Client Component 均可用）
- 提供 `useTranslations`（客户端）和 `getTranslations`（服务端）两套 API
- 内置 locale 路由中间件，无需自己实现重定向逻辑

---

## 路由设计

### URL 结构

采用 **URL 前缀方案**：

```
https://example.com/zh/          → 中文首页
https://example.com/en/          → 英文首页
https://example.com/zh/products  → 中文产品页
https://example.com/en/products  → 英文产品页
```

- 根路径 `https://example.com/` 通过 Middleware 自动重定向到用户语言版本
- 支持的 locale：`['zh', 'en']`，默认 locale：`zh`

### 不使用子域名方案的原因

子域名（`zh.example.com`）需要额外的 DNS 和证书配置，对于双语官网复杂度不必要。URL 前缀更简单直观。

---

## Middleware 配置

### `middleware.ts`（项目根目录）

```typescript
import createMiddleware from 'next-intl/middleware'

export default createMiddleware({
  locales: ['zh', 'en'],
  defaultLocale: 'zh',
  localePrefix: 'always',        // 总是显示 locale 前缀
})

export const config = {
  // 匹配所有路径，排除静态文件和 API 路由
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
```

### Middleware 职责

1. **语言检测**：读取 `Accept-Language` 请求头，结合 Cookie 中存储的语言偏好，判断用户首选语言
2. **自动重定向**：`/` → `/zh/` 或 `/en/`（根据检测结果）
3. **语言持久化**：用户手动切换语言后，将选择存入 Cookie（`NEXT_LOCALE`），下次访问保持该语言

---

## 翻译文件组织

### 目录结构

```
messages/
├── zh.json     ← 中文翻译
└── en.json     ← 英文翻译
```

### Namespace 划分

翻译文件按页面/功能模块划分 namespace，避免 key 冲突，按需加载。

```json
// messages/zh.json
{
  "common": {
    "learnMore": "了解更多",
    "contactUs": "联系我们",
    "viewAll": "查看全部",
    "backToList": "返回列表"
  },
  "nav": {
    "home": "首页",
    "products": "产品",
    "solutions": "解决方案",
    "blog": "博客",
    "about": "关于我们",
    "contact": "联系我们"
  },
  "home": {
    "hero": {
      "title": "企业数字化转型的最佳选择",
      "subtitle": "帮助企业实现高效、安全的数字化升级",
      "primaryCta": "立即了解",
      "secondaryCta": "联系我们"
    },
    "stats": {
      "clients": "服务客户",
      "cities": "覆盖城市",
      "years": "行业经验"
    }
  },
  "products": {
    "title": "我们的产品",
    "subtitle": "专为企业场景设计的解决方案",
    "filterAll": "全部"
  },
  "blog": {
    "title": "博客",
    "subtitle": "行业洞察与技术分享",
    "readingTime": "{{minutes}} 分钟阅读",
    "categories": {
      "tech": "技术",
      "industry": "行业",
      "product": "产品"
    }
  },
  "contact": {
    "title": "联系我们",
    "form": {
      "name": "姓名",
      "company": "公司名称",
      "email": "邮箱",
      "message": "需求描述",
      "submit": "提交",
      "success": "提交成功，我们将尽快与您联系",
      "error": "提交失败，请稍后重试"
    }
  },
  "footer": {
    "copyright": "© {{year}} 公司名称. 保留所有权利。"
  }
}
```

```json
// messages/en.json（结构与 zh.json 完全一致）
{
  "common": {
    "learnMore": "Learn More",
    "contactUs": "Contact Us",
    "viewAll": "View All",
    "backToList": "Back to List"
  },
  "nav": { ... },
  ...
}
```

### Key 命名规范

- 全部小写 camelCase
- 结构：`namespace.module.key`
- 含变量使用 `{{variable}}` 语法（next-intl 插值格式）
- Key 应具有语义性，避免 `text1`、`label2` 等无意义命名

---

## 代码使用规范

### Server Components 中使用翻译

```typescript
// app/[locale]/page.tsx
import { getTranslations } from 'next-intl/server'

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'home' })

  return <h1>{t('hero.title')}</h1>
}
```

### Client Components 中使用翻译

```typescript
// components/layout/NavbarMobileMenu.tsx
'use client'
import { useTranslations } from 'next-intl'

export function NavbarMobileMenu() {
  const t = useTranslations('nav')
  return <nav>{t('home')}</nav>
}
```

### next-intl Provider 配置

在 `app/[locale]/layout.tsx` 中提供翻译上下文：

```typescript
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const messages = await getMessages()

  return (
    <NextIntlClientProvider messages={messages}>
      {children}
    </NextIntlClientProvider>
  )
}
```

---

## 语言切换组件

- 组件路径：`components/layout/LocaleSwitcher.tsx`
- **Client Component**
- 点击后使用 `next-intl` 的 `useRouter().replace()` 切换语言，保持当前路径
- 在 Navbar 中嵌入，展示为 `中文 | EN` 切换按钮

---

## 内容数据与翻译的分离原则

- **UI 文案**（按钮、标签、导航、表单提示）→ 放入 `messages/` 翻译文件
- **内容数据**（产品名、博客标题、解决方案描述）→ 放入 `content/` 目录，JSON 中使用 `{ zh, en }` 结构
- 两者不混用，保持职责清晰

---

## i18n 配置文件

### `i18n.ts`（项目根目录）

```typescript
import { getRequestConfig } from 'next-intl/server'

export default getRequestConfig(async ({ locale }) => ({
  messages: (await import(`./messages/${locale}.json`)).default,
}))
```

### `next.config.ts`

```typescript
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin()

export default withNextIntl({
  // 其他 Next.js 配置
})
```
