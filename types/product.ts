import { LocalizedString } from './common'

export interface ProductMeta {
  slug: string
  name: LocalizedString
  tagline: LocalizedString
  tags: string[]
  coverImage: string
  featured: boolean
}

export interface ProductFeature {
  icon: string
  title: LocalizedString
  description: LocalizedString
}

export interface ProductSpec {
  label: LocalizedString
  value: string
}

export interface Product extends ProductMeta {
  description: LocalizedString
  features: ProductFeature[]
  specs: ProductSpec[]
  relatedProducts: string[]
}
