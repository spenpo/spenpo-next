import { ShoppingCartContextProvider } from '@/app/context/shoppingCart'
import { sectionMetadata, SITE_DESCRIPTION } from '@/app/lib/site'
import prisma from '@/app/utils/prisma'
import { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const product = await prisma.product.findFirst({
    where: {
      id: 'domain',
    },
  })

  return sectionMetadata({
    title: product?.name || 'Custom Domain',
    description: product?.description || SITE_DESCRIPTION,
    path: '/products/domain',
  })
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <ShoppingCartContextProvider>{children}</ShoppingCartContextProvider>
}
