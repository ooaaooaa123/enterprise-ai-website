import { LocalizedString } from './common'

export interface SolutionMeta {
  slug: string
  title: LocalizedString
  description: LocalizedString
  industry: string
  coverImage: string
  relatedProducts: string[]
}

export interface Solution extends SolutionMeta {
  content: string
}
