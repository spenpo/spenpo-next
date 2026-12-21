import { Metadata } from 'next'
import prisma from '@/app/utils/prisma'
import { ShoppingCartContextProvider } from '@/app/context/shoppingCart'
import { sectionMetadata, SITE_DESCRIPTION } from '@/app/lib/site'

export const dynamic = 'force-dynamic'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const product = await prisma.product.findFirst({
    where: {
      id: 'landing-page',
    },
  })

  return sectionMetadata({
    title: `${product?.name || 'Landing Page'} $0.${product?.price ?? ''}`,
    description: product?.description || SITE_DESCRIPTION,
    path: '/products/landing-page',
  })
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <ShoppingCartContextProvider>{children}</ShoppingCartContextProvider>
}
