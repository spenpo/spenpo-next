import { MetadataRoute } from 'next'
import { WP_REST_URI } from './constants/blog'
import { blogSitemapEntries, staticSitemapUrls } from './lib/site'

async function getBlogEntries(): Promise<MetadataRoute.Sitemap> {
  try {
    const res = await fetch(`${WP_REST_URI}/posts?per_page=100`, {
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const posts = await res.json()
    return blogSitemapEntries(posts)
  } catch {
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blogEntries = await getBlogEntries()
  return [...staticSitemapUrls(), ...blogEntries]
}
