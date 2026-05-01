import { LocalizedString } from './common'

export type BlogCategory = 'tech' | 'industry' | 'product'

export interface BlogPostMeta {
  slug: string
  title: LocalizedString
  description: LocalizedString
  coverImage: string
  publishedAt: string
  category: BlogCategory
  tags: string[]
  author: string
  featured: boolean
}

export interface BlogPost extends BlogPostMeta {
  content: string
  readingTime: number
}
