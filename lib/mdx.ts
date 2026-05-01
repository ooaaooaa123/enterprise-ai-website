import { compileMDX } from 'next-mdx-remote/rsc'
import type { ReactElement } from 'react'

export async function compileMdxContent(source: string): Promise<ReactElement> {
  const { content } = await compileMDX({
    source,
    options: { parseFrontmatter: false },
  })
  return content
}
