# 组件设计规范

## Server Components vs Client Components 划分

### 核心判断规则

```
是否需要以下任意一项？
  ├── 浏览器 API（window、document、localStorage）
  ├── React 事件处理（onClick、onChange 等）
  ├── useState / useReducer / useEffect
  ├── useContext（消费客户端 Context）
  └── 第三方客户端库（图表库、地图等）
        │
        ├── 是 → Client Component（顶部加 'use client'）
        └── 否 → Server Component（默认，无需声明）
```

### 决策原则

1. **默认 Server Component**：所有组件默认为 Server Component，只在必须时才降级为 Client Component
2. **尽量下移 'use client' 边界**：将交互部分抽离为小型 Client Component，父级保持 Server Component
3. **不要在 Server Component 里 import Client-only 库**：否则会导致服务端报错

### 典型例子

```
ProductDetailPage（Server）
  ├── ProductHeader（Server）      ← 纯展示
  ├── ProductFeatureList（Server） ← 纯展示
  ├── ProductGallery（Server）     ← 图片展示（next/image）
  └── ContactCTA（Client）         ← 含表单交互
```

---

## 公共 Layout 设计

### 层级结构

```
app/layout.tsx（RootLayout）
  职责：<html lang>、<body>、全局字体注入
  不含：Navbar、Footer、任何业务内容

app/[locale]/layout.tsx（LocaleLayout）
  职责：Navbar、Footer、语言上下文 Provider
  特点：所有带语言前缀的页面共享此 layout
```

### Navbar 组件规范

- 组件路径：`components/layout/Navbar.tsx`
- **Server Component**（默认），导航链接数据从翻译文件读取
- 移动端汉堡菜单部分抽离为 `NavbarMobileMenu`（Client Component）
- 当前页面高亮逻辑使用 `usePathname()`（仅在 Client 子组件中）

### Footer 组件规范

- 组件路径：`components/layout/Footer.tsx`
- **Server Component**，纯静态内容
- 链接分组：产品、解决方案、公司、联系方式、社交媒体

---

## 组件目录结构

```
components/
├── ui/                         ← 原子 UI 组件（无业务逻辑）
│   ├── Button.tsx
│   ├── Badge.tsx
│   ├── Card.tsx
│   ├── Tag.tsx
│   └── index.ts                ← 统一导出
│
├── layout/                     ← 页面布局组件
│   ├── Navbar.tsx
│   ├── NavbarMobileMenu.tsx    ← 'use client'
│   ├── Footer.tsx
│   └── PageHeader.tsx          ← 页面内部标题区块（标题+副标题+面包屑）
│
├── sections/                   ← 页面区块组件（可复用的内容区块）
│   ├── HeroSection.tsx
│   ├── FeatureGrid.tsx
│   ├── ProductCardGrid.tsx
│   ├── SolutionCardGrid.tsx
│   ├── BlogCardGrid.tsx
│   ├── CustomerLogos.tsx
│   ├── StatsCounter.tsx
│   └── CtaBanner.tsx
│
└── mdx/                        ← MDX 内容渲染专用组件
    ├── MDXComponents.tsx       ← 自定义 MDX 组件映射
    ├── CodeBlock.tsx           ← 代码高亮块（'use client' 若用客户端库）
    └── Callout.tsx             ← 提示框（Server Component）
```

---

## 命名约定

### 文件命名

| 类型 | 命名规则 | 示例 |
|------|---------|------|
| 组件文件 | PascalCase | `ProductCard.tsx` |
| 工具函数文件 | camelCase | `formatDate.ts` |
| 路由目录 | kebab-case | `blog/`, `about-us/` |
| 内容文件 | kebab-case | `product-name.json` |
| 翻译文件 | locale 代码 | `zh.json`, `en.json` |

### 组件命名

- 组件名与文件名保持一致（PascalCase）
- Client Component 无需在名字上特殊标注，`'use client'` 指令即为标记
- 区块组件以 `Section` 结尾（如 `HeroSection`），独立卡片以 `Card` 结尾

### Props 类型命名

```typescript
// 组件名 + Props
interface ProductCardProps {
  product: Product
  locale: Locale
}
```

---

## 组件复用策略

### 三级复用层级

```
1. ui/          原子组件（Button、Badge）
      ↓ 组合
2. sections/    业务区块（ProductCardGrid = Card * N + 筛选逻辑）
      ↓ 组合
3. page.tsx     页面（产品列表页 = PageHeader + ProductCardGrid + Pagination）
```

### 避免过度封装

- 3 个以上页面复用 → 提取到 `components/`
- 仅 1 个页面使用 → 保留在 `page.tsx` 内部或同目录 `_components/`
- 不为"未来可能复用"提前封装

### 数据传递规范

- Server Component 直接调用 `lib/` 函数获取数据，**不通过 props 层层传递**
- Client Component 通过 props 接收所需数据，**不在 Client Component 内部直接读文件**
- 避免深层 prop drilling，超过 2 层考虑 Server Component 直接获取
