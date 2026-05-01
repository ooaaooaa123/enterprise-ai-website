import { getRequestConfig } from 'next-intl/server'

const messageLoaders: Record<string, () => Promise<{ default: object }>> = {
  zh: () => import('@/messages/zh.json'),
  en: () => import('@/messages/en.json'),
}

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = (await requestLocale) ?? 'zh'
  const loader = messageLoaders[locale] ?? messageLoaders['zh']
  return {
    locale,
    messages: (await loader()).default,
  }
})
