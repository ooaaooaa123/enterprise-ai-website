import fs from 'fs'
import path from 'path'
import type { AboutData } from '@/types/about'

export function getAboutData(): AboutData {
  const filePath = path.join(process.cwd(), 'content/about.json')
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
}
