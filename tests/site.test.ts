import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  INDEXABLE_ROBOTS,
  LLMS_TXT,
  ROBOTS_DISALLOW,
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_URL,
  STATIC_SITEMAP_PATHS,
  blogSitemapEntries,
  canonicalUrl,
  noIndexMetadata,
  pageMetadata,
  routeCanonical,
  sectionMetadata,
  staticSitemapUrls,
  structuredData,
} from '../app/lib/site'

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')

test('canonicalUrl builds absolute https URLs', () => {
  assert.equal(canonicalUrl('/'), SITE_URL)
  assert.equal(canonicalUrl('/blog'), `${SITE_URL}/blog`)
  assert.equal(canonicalUrl('about'), `${SITE_URL}/about`)
})

test('indexable robots allow Google to follow links', () => {
  assert.equal(INDEXABLE_ROBOTS.index, true)
  assert.equal(INDEXABLE_ROBOTS.follow, true)
  assert.equal(INDEXABLE_ROBOTS.googleBot.follow, true)
})

test('pageMetadata sets title, description, canonical, and followable robots', () => {
  const meta = pageMetadata({
    title: 'Blog',
    description: 'Writing',
    path: '/blog',
  })
  assert.equal(meta.title, 'Blog')
  assert.equal(meta.description, 'Writing')
  assert.equal(meta.alternates.canonical, `${SITE_URL}/blog`)
  assert.equal(meta.openGraph.url, `${SITE_URL}/blog`)
  assert.equal(meta.robots.googleBot.follow, true)
  assert.equal(meta.twitter.creator, '@s_pop3')
})

test('noIndexMetadata is used for private surfaces', () => {
  const meta = noIndexMetadata('Billing')
  assert.equal(meta.title, 'Billing')
  assert.equal(meta.robots.index, false)
  assert.equal(meta.robots.follow, false)
  assert.equal('alternates' in meta, false)
})

test('noIndexMetadata sets the page canonical when a path is given', () => {
  const meta = noIndexMetadata('Sign in', '/auth/signin')
  assert.ok(meta.alternates)
  assert.equal(meta.alternates.canonical, `${SITE_URL}/auth/signin`)
  assert.ok(meta.openGraph && 'url' in meta.openGraph)
  assert.equal(meta.openGraph.url, `${SITE_URL}/auth/signin`)
  assert.equal(meta.robots.index, false)
})

test('sectionMetadata keeps title and description without a shared canonical', () => {
  const meta = sectionMetadata({
    title: 'Custom Domain',
    description: 'Buy a domain',
    path: '/labs/domain',
  })
  assert.equal(meta.title, 'Custom Domain')
  assert.equal('alternates' in meta, false)
  assert.equal('url' in meta.openGraph, false)
  assert.equal(routeCanonical('/labs/domain/confirm').alternates.canonical, `${SITE_URL}/labs/domain/confirm`)
})

test('static sitemap includes core public routes and no private ones', () => {
  const paths = STATIC_SITEMAP_PATHS.map((entry) => entry.path)
  for (const required of [
    '/',
    '/about',
    '/consulting',
    '/blog',
    '/books',
    '/projects',
    '/resume',
    '/labs',
    '/products',
    '/managed-seo',
    '/privacy-policy',
  ]) {
    assert.ok(paths.includes(required), `missing ${required}`)
  }
  assert.equal(
    paths.some((path) => path.startsWith('/account') || path.startsWith('/auth')),
    false
  )
  const urls = staticSitemapUrls().map((entry) => entry.url)
  assert.ok(urls.every((url) => url.startsWith(SITE_URL)))
})

test('blogSitemapEntries ignores invalid payloads and maps slugs', () => {
  assert.deepEqual(blogSitemapEntries(null), [])
  assert.deepEqual(blogSitemapEntries({}), [])
  const entries = blogSitemapEntries([
    { slug: 'hello', date_gmt: '2026-01-02T00:00:00' },
    { slug: 12 },
    { not: 'a post' },
  ])
  assert.equal(entries.length, 1)
  assert.equal(entries[0].url, `${SITE_URL}/blog/hello`)
  assert.ok(entries[0].lastModified instanceof Date)
})

test('structured data describes the site and person', () => {
  const data = structuredData()
  assert.equal(data[0]['@type'], 'WebSite')
  assert.equal(data[0].url, SITE_URL)
  assert.equal(data[1]['@type'], 'Person')
  assert.equal(data[1].name, 'Spencer Pope')
})

test('llms.txt names the site and key pages', () => {
  assert.match(LLMS_TXT, /spenpo\.com/)
  assert.match(LLMS_TXT, /Consulting/)
  assert.match(LLMS_TXT, /sitemap\.xml/)
  const onDisk = readFileSync(join(repoRoot, 'public/llms.txt'), 'utf8')
  assert.equal(onDisk, LLMS_TXT)
})

test('root metadata no longer copies the Next.js nofollow example', () => {
  const layout = readFileSync(join(repoRoot, 'app/layout.tsx'), 'utf8')
  assert.match(layout, /INDEXABLE_ROBOTS/)
  assert.doesNotMatch(layout, /follow:\s*false/)
  assert.doesNotMatch(layout, /nocache:\s*true/)
  assert.match(layout, /SITE_TITLE/)
  assert.match(layout, /SITE_DESCRIPTION/)
  assert.doesNotMatch(layout, /alternates:\s*\{\s*canonical:\s*SITE_URL/)
  const home = readFileSync(join(repoRoot, 'app/page.tsx'), 'utf8')
  assert.match(home, /routeCanonical\('\/'\)/)
})

test('robots.ts points at the sitemap and blocks private prefixes', () => {
  const robots = readFileSync(join(repoRoot, 'app/robots.ts'), 'utf8')
  assert.match(robots, /sitemap\.xml/)
  assert.match(robots, /ROBOTS_DISALLOW/)
  assert.deepEqual(ROBOTS_DISALLOW, ['/api/', '/account/', '/auth/'])
})

test('default title and description are specific, not generic placeholders', () => {
  assert.notEqual(SITE_TITLE, 'Spencer Pope')
  assert.ok(SITE_TITLE.length > 20)
  assert.notEqual(SITE_DESCRIPTION, 'Developer & Entrepreneur')
  assert.ok(SITE_DESCRIPTION.length > 40)
})
