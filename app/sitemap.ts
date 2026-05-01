import type { MetadataRoute } from 'next'
import { getAllProductSlugs } from '@/lib/products'
import { getAllSolutionSlugs } from '@/lib/solutions'
import { getAllBlogPostMetas } from '@/lib/blog'

const BASE_URL = 'https://techco.com'
const LOCALES = ['zh', 'en']

export default function sitemap(): MetadataRoute.Sitemap {
  const productSlugs = getAllProductSlugs()
  const solutionSlugs = getAllSolutionSlugs()
  const blogPosts = getAllBlogPostMetas()

  const staticPages = ['', '/products', '/solutions', '/blog', '/about', '/contact']

  const entries: MetadataRoute.Sitemap = []

  for (const locale of LOCALES) {
    for (const page of staticPages) {
      entries.push({
        url: `${BASE_URL}/${locale}${page}`,
        lastModified: new Date(),
        changeFrequency: page === '/blog' ? 'daily' : 'monthly',
        priority: page === '' ? 1.0 : 0.8,
      })
    }

    for (const slug of productSlugs) {
      entries.push({
        url: `${BASE_URL}/${locale}/products/${slug}`,
        changeFrequency: 'monthly',
        priority: 0.7,
      })
    }

    for (const slug of solutionSlugs) {
      entries.push({
        url: `${BASE_URL}/${locale}/solutions/${slug}`,
        changeFrequency: 'monthly',
        priority: 0.7,
      })
    }

    for (const post of blogPosts) {
      entries.push({
        url: `${BASE_URL}/${locale}/blog/${post.slug}`,
        lastModified: new Date(post.publishedAt),
        changeFrequency: 'yearly',
        priority: 0.6,
      })
    }
  }

  return entries
}
