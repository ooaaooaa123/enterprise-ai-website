import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://techco.com'),
  title: {
    default: 'TechCo - 企业数字化转型技术伙伴',
    template: '%s | TechCo',
  },
  description: 'TechCo 提供智能数据平台、AI 助手、云安全等企业级产品，帮助企业实现数字化转型。',
  openGraph: {
    type: 'website',
    siteName: 'TechCo',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={inter.variable}>
      <body>{children}</body>
    </html>
  )
}
