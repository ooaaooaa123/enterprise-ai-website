import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { BlogPost, BlogPostMeta } from '@/types/blog'

const BLOG_DIR = path.join(process.cwd(), 'content/blog')

export function getAllBlogPostMetas(): BlogPostMeta[] {
  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.mdx'))
  return files
    .map((file) => {
      const raw = fs.readFileSync(path.join(BLOG_DIR, file), 'utf-8')
      const { data } = matter(raw)
      return data as BlogPostMeta
    })
    .sort((a, b) => (a.publishedAt > b.publishedAt ? -1 : 1))
}

export function getBlogPostBySlug(slug: string): BlogPost | null {
  const filePath = path.join(BLOG_DIR, `${slug}.mdx`)
  if (!fs.existsSync(filePath)) return null
  const raw = fs.readFileSync(filePath, 'utf-8')
  const { data, content } = matter(raw)
  return {
    ...(data as BlogPostMeta),
    content,
    readingTime: Math.max(1, Math.ceil(content.length / 500)),
  }
}

export function getAllBlogSlugs(): string[] {
  return getAllBlogPostMetas().map((p) => p.slug)
}

export function getFeaturedBlogPost(): BlogPostMeta | null {
  return getAllBlogPostMetas().find((p) => p.featured) ?? null
}

export function getRecentBlogPosts(count: number): BlogPostMeta[] {
  return getAllBlogPostMetas().slice(0, count)
}
