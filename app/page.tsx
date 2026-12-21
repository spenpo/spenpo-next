import React from 'react'
import { Stack, Typography } from '@mui/material'
import { WP_REST_URI, WP_ROOT } from './constants/blog'
import backgroundImage from '@/images/background.png'
import { routeCanonical } from './lib/site'

import styles from './page.module.css'

export const metadata = routeCanonical('/')

const getPost = async () =>
  fetch(`${WP_REST_URI}/pages?slug=welcome`).then((res) => res.json())

export default async function Home() {
  const post = await getPost().then((res) => res?.[0])

  // Only replace WordPress URLs in anchor tags (href attributes), leaving images and other content untouched
  const html = WP_ROOT
    ? (() => {
        const wpRoot = WP_ROOT // Store in const for type narrowing
        return post.content.rendered.replace(
          /<a\s+([^>]*)>/gi,
          (match: string, attrs: string) => {
            // Check if href attribute exists and contains WP_ROOT
            const hrefMatch = attrs.match(/href=(["'])([^"']*)\1/i)
            if (hrefMatch && hrefMatch[2].includes(wpRoot)) {
              const quote = hrefMatch[1] // Preserve original quote style
              const oldHref = hrefMatch[2]
              const newHref = oldHref.replaceAll(wpRoot, '/blog')
              // Replace the href value in the attributes string, preserving quote style
              const newAttrs = attrs.replace(
                /href=["'][^"']*["']/i,
                `href=${quote}${newHref}${quote}`
              )
              return `<a ${newAttrs}>`
            }
            return match
          }
        )
      })()
    : post.content.rendered

  return (
    <Stack>
      {post ? (
        <Stack
          sx={{
            position: 'relative',
            overflow: 'hidden',
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
            backgroundImage: `linear-gradient(#00416b01, #00416b55), url(${backgroundImage.src})`,
            backgroundBlendMode: 'multiply',
          }}
        >
          <Typography
            variant="body2"
            className={styles.cmsContent}
            dangerouslySetInnerHTML={{ __html: html }}
            component="div"
            sx={{
              gap: 0,
            }}
          />
        </Stack>
      ) : (
        <Typography variant="body2">
          Hold up... wait a minute... somethin ain&apos;t right
        </Typography>
      )}
    </Stack>
  )
}
