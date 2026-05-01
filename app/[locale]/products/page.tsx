import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import type { Locale } from '@/types/common'
import { getAllProductMetas } from '@/lib/products'
import SectionHeader from '@/components/sections/SectionHeader'
import ProductCardGrid from '@/components/sections/ProductCardGrid'

interface PageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'products.meta' })
  return {
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: `/${locale}/products`,
      languages: { zh: '/zh/products', en: '/en/products' },
    },
  }
}

export default async function ProductsPage({ params }: PageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'products' })
  const common = await getTranslations({ locale, namespace: 'common' })

  const products = getAllProductMetas()

  return (
    <div className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader title={t('title')} subtitle={t('subtitle')} />
        <div className="mt-12">
          <ProductCardGrid
            products={products}
            locale={locale as Locale}
            learnMoreLabel={common('learnMore')}
          />
        </div>
      </div>
    </div>
  )
}
