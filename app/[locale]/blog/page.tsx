import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import type { Locale } from '@/types/common'
import { getAllBlogPostMetas } from '@/lib/blog'
import SectionHeader from '@/components/sections/SectionHeader'
import BlogCardGrid from '@/components/sections/BlogCardGrid'

export const revalidate = 3600

interface PageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'blog.meta' })
  return {
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: `/${locale}/blog`,
      languages: { zh: '/zh/blog', en: '/en/blog' },
    },
  }
}

export default async function BlogPage({ params }: PageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'blog' })

  const posts = getAllBlogPostMetas()

  return (
    <div className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader title={t('title')} subtitle={t('subtitle')} />
        <div className="mt-12">
          <BlogCardGrid
            posts={posts}
            locale={locale as Locale}
            readingTimeLabel={(min) => t('readingTime', { minutes: min })}
          />
        </div>
      </div>
    </div>
  )
}
