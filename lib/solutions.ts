import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { Solution, SolutionMeta } from '@/types/solution'

const SOLUTIONS_DIR = path.join(process.cwd(), 'content/solutions')

export function getAllSolutionMetas(): SolutionMeta[] {
  const raw = fs.readFileSync(path.join(SOLUTIONS_DIR, 'index.json'), 'utf-8')
  return JSON.parse(raw)
}

export function getSolutionBySlug(slug: string): Solution | null {
  const filePath = path.join(SOLUTIONS_DIR, `${slug}.mdx`)
  if (!fs.existsSync(filePath)) return null
  const raw = fs.readFileSync(filePath, 'utf-8')
  const { data, content } = matter(raw)
  return { ...(data as SolutionMeta), content }
}

export function getAllSolutionSlugs(): string[] {
  return getAllSolutionMetas().map((s) => s.slug)
}
