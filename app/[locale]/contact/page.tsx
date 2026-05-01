import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import ContactForm from './_components/ContactForm'

interface PageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'contact.meta' })
  return {
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: `/${locale}/contact`,
      languages: { zh: '/zh/contact', en: '/en/contact' },
    },
  }
}

export default async function ContactPage({ params }: PageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'contact' })

  const info = [
    { label: locale === 'zh' ? '地址' : 'Address', value: t('info.address') },
    { label: locale === 'zh' ? '电话' : 'Phone', value: t('info.phone') },
    { label: locale === 'zh' ? '邮箱' : 'Email', value: t('info.email') },
    { label: locale === 'zh' ? '工作时间' : 'Hours', value: t('info.hours') },
  ]

  return (
    <div className="py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white">{t('title')}</h1>
          <p className="mt-3 text-lg text-slate-500">{t('subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-1">
            <div className="flex flex-col gap-6">
              {info.map((item) => (
                <div key={item.label}>
                  <div className="text-sm font-semibold text-slate-500 mb-1">{item.label}</div>
                  <div className="text-white">{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <ContactForm locale={locale} />
          </div>
        </div>
      </div>
    </div>
  )
}
