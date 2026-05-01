import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import type { Locale } from '@/types/common'
import { getAllSolutionMetas } from '@/lib/solutions'
import SectionHeader from '@/components/sections/SectionHeader'
import SolutionCardGrid from '@/components/sections/SolutionCardGrid'

interface PageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'solutions.meta' })
  return {
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: `/${locale}/solutions`,
      languages: { zh: '/zh/solutions', en: '/en/solutions' },
    },
  }
}

export default async function SolutionsPage({ params }: PageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'solutions' })
  const common = await getTranslations({ locale, namespace: 'common' })

  const solutions = getAllSolutionMetas()

  return (
    <div className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader title={t('title')} subtitle={t('subtitle')} />
        <div className="mt-12">
          <SolutionCardGrid
            solutions={solutions}
            locale={locale as Locale}
            learnMoreLabel={common('learnMore')}
          />
        </div>
      </div>
    </div>
  )
}
