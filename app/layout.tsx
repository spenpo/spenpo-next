import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter'
import { Layout } from './components/Layout'
import { NextAuthProvider } from './context/nextAuth'
import { ThemeProvider } from './context/theme'
import { Metadata } from 'next'
import React from 'react'
import { SnackbarContextProvider } from './context/snackbar'
import { UnAuthContextProvider } from './context/unAuth'
import { MenuContextProvider } from './components/Menu'
import Script from 'next/script'
import { WP_CHILD_THEME_RESOURCES } from './constants/blog'
import { JsonLd } from './components/JsonLd'
import {
  INDEXABLE_ROBOTS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  TWITTER_HANDLE,
  structuredData,
} from './lib/site'

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: SITE_TITLE,
      template: '%s | Spencer Pope',
    },
    description: SITE_DESCRIPTION,
    alternates: { canonical: SITE_URL },
    openGraph: {
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      siteName: SITE_NAME,
      locale: 'en_US',
      type: 'website',
    },
    robots: INDEXABLE_ROBOTS,
    icons: {
      icon: '/favicon.ico',
      shortcut: '/favicon.ico',
      apple: '/favicon.ico',
      other: {
        rel: 'apple-touch-icon-precomposed',
        url: '/favicon.ico',
      },
    },
    twitter: {
      card: 'summary_large_image',
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      creator: TWITTER_HANDLE,
    },
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href={`${WP_CHILD_THEME_RESOURCES}/includes/prism.css`}
          // Temporary development aid: uncomment to break cache when needed
          // ?v=${Date.now()}
        />
        <link
          rel="stylesheet"
          href={`${WP_CHILD_THEME_RESOURCES}/assets/css/chat-styles.css`}
          // Temporary development aid: uncomment to break cache when needed
          // ?v=${Date.now()}
        />
      </head>
      <body style={{ margin: 0 }} suppressHydrationWarning>
        <JsonLd data={structuredData()} />
        <AppRouterCacheProvider options={{ enableCssLayer: true }}>
          <NextAuthProvider>
            <UnAuthContextProvider>
              <ThemeProvider>
                <SnackbarContextProvider>
                  <MenuContextProvider>
                    <Layout>{children}</Layout>
                  </MenuContextProvider>
                </SnackbarContextProvider>
              </ThemeProvider>
            </UnAuthContextProvider>
          </NextAuthProvider>
        </AppRouterCacheProvider>
        <Script
          src={`${WP_CHILD_THEME_RESOURCES}/includes/prism.js`}
          // You can use different strategies:
          // beforeInteractive - Load before page becomes interactive
          // afterInteractive (default) - Load immediately after page becomes interactive
          // lazyOnload - Load during idle time
          strategy="afterInteractive"
        />
      </body>
    </html>
  )
}
