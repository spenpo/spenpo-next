export const SITE_URL = 'https://spenpo.com'
export const SITE_NAME = 'spenpo.com'
export const SITE_TITLE = 'Spencer Pope — Full-Stack & DevOps Consulting'
export const SITE_DESCRIPTION =
  'Independent technologist specializing in full-stack and DevOps consulting for lean teams who want to move faster, smarter, and with less friction.'
export const TWITTER_HANDLE = '@s_pop3'

export const INDEXABLE_ROBOTS = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    'max-video-preview': -1,
    'max-image-preview': 'large' as const,
    'max-snippet': -1,
  },
}

export const NOINDEX_ROBOTS = {
  index: false,
  follow: false,
}

export const ROBOTS_DISALLOW = ['/api/', '/account/', '/auth/']

export type StaticSitemapEntry = {
  path: string
  changeFrequency: 'yearly' | 'monthly' | 'weekly'
  priority: number
}

/** Public marketing/content URLs included in sitemap.xml */
export const STATIC_SITEMAP_PATHS: StaticSitemapEntry[] = [
  { path: '/', changeFrequency: 'weekly', priority: 1 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/consulting', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/contact', changeFrequency: 'yearly', priority: 0.6 },
  { path: '/now', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/blog', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/books', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/projects', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/resume', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/labs', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/labs/forged-seo', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/labs/landing-page', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/labs/domain', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/products', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/managed-seo', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/privacy-policy', changeFrequency: 'yearly', priority: 0.3 },
]

export type PageMetadataInput = {
  title: string
  description: string
  path: string
  type?: 'website' | 'article'
  images?: string[]
}

export function canonicalUrl(path: string): string {
  if (path === '/') return SITE_URL
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

export function routeCanonical(path: string) {
  const url = canonicalUrl(path)
  return {
    alternates: { canonical: url },
    openGraph: { url },
  }
}

export function pageMetadata({
  title,
  description,
  path,
  type = 'website',
  images,
}: PageMetadataInput) {
  const url = canonicalUrl(path)
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'en_US',
      type,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: 'summary_large_image' as const,
      title,
      description,
      creator: TWITTER_HANDLE,
      ...(images ? { images } : {}),
    },
    robots: INDEXABLE_ROBOTS,
  }
}

/** Title and description for a layout that wraps more than one route. Canonicals belong on each page. */
export function sectionMetadata(input: PageMetadataInput) {
  const meta = pageMetadata(input)
  const openGraph = { ...meta.openGraph }
  delete openGraph.url
  return {
    title: meta.title,
    description: meta.description,
    openGraph,
    twitter: meta.twitter,
    robots: meta.robots,
  }
}

export function noIndexMetadata(title: string, path?: string) {
  return {
    title,
    ...(path ? routeCanonical(path) : {}),
    robots: NOINDEX_ROBOTS,
  }
}

export function staticSitemapUrls() {
  return STATIC_SITEMAP_PATHS.map((entry) => ({
    url: canonicalUrl(entry.path),
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }))
}

export function blogSitemapEntries(posts: unknown) {
  if (!Array.isArray(posts)) return []
  return posts.flatMap((post) => {
    if (!post || typeof post !== 'object') return []
    const record = post as { slug?: unknown; date_gmt?: unknown }
    if (typeof record.slug !== 'string' || !record.slug) return []
    return [
      {
        url: canonicalUrl(`/blog/${record.slug}`),
        lastModified:
          typeof record.date_gmt === 'string' ? new Date(record.date_gmt) : undefined,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      },
    ]
  })
}

export function structuredData() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      publisher: { '@id': `${SITE_URL}/#person` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: 'Spencer Pope',
      url: SITE_URL,
      jobTitle: 'Full-Stack and DevOps Consultant',
      email: 'mailto:spenpo@spenpo.com',
      sameAs: [
        'https://github.com/spenpo',
        'https://linkedin.com/in/spenpo/',
        'https://x.com/sp3npo',
        'https://youtube.com/@spenpo',
        'https://twitch.tv/spenpo',
      ],
    },
  ]
}

export const LLMS_TXT = `# spenpo.com

> Spencer Pope is an independent technologist specializing in full-stack and DevOps consulting for lean teams who want to move faster, smarter, and with less friction.

## About
- Site: ${SITE_URL}
- Person: Spencer Pope
- Location: Shanghai (remote worldwide)
- Contact: ${SITE_URL}/contact
- Consulting: ${SITE_URL}/consulting

## Primary pages
- Home: ${SITE_URL}/
- About: ${SITE_URL}/about
- Consulting: ${SITE_URL}/consulting
- Now: ${SITE_URL}/now
- Blog: ${SITE_URL}/blog
- Books: ${SITE_URL}/books
- Projects: ${SITE_URL}/projects
- Resume: ${SITE_URL}/resume
- Labs: ${SITE_URL}/labs
- Forged SEO: ${SITE_URL}/labs/forged-seo
- Managed SEO: ${SITE_URL}/managed-seo
- Privacy policy: ${SITE_URL}/privacy-policy

## Feeds
- Forged SEO RSS: ${SITE_URL}/api/feeds/forged-seo
- Sitemap: ${SITE_URL}/sitemap.xml
`
