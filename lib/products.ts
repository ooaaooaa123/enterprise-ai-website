import fs from 'fs'
import path from 'path'
import type { Product, ProductMeta } from '@/types/product'

const PRODUCTS_DIR = path.join(process.cwd(), 'content/products')

export function getAllProductMetas(): ProductMeta[] {
  const raw = fs.readFileSync(path.join(PRODUCTS_DIR, 'index.json'), 'utf-8')
  return JSON.parse(raw)
}

export function getProductBySlug(slug: string): Product | null {
  const filePath = path.join(PRODUCTS_DIR, `${slug}.json`)
  if (!fs.existsSync(filePath)) return null
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
}

export function getAllProductSlugs(): string[] {
  return getAllProductMetas().map((p) => p.slug)
}

export function getFeaturedProducts(): ProductMeta[] {
  return getAllProductMetas().filter((p) => p.featured)
}
