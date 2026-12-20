import { PrismaClient } from '@prisma/client/edge'
import { withAccelerate } from '@prisma/extension-accelerate'

// Lazy singleton: do not construct PrismaClient while Next is collecting
// page data. Accelerate standalone shut down 2026-12-01, so prerendering
// Prisma routes against prisma:// fails the Vercel build. Pair with
// `export const dynamic = 'force-dynamic'` on Prisma pages.
// https://www.prisma.io/docs/orm/more-or-less/help-and-troubleshooting/nextjs-prisma-client-dev-practices

const prismaClientSingleton = () => {
  return new PrismaClient().$extends(withAccelerate())
}

type AccelerateClient = ReturnType<typeof prismaClientSingleton>

declare const globalThis: {
  prismaGlobal: AccelerateClient | undefined
} & typeof global

function getClient(): AccelerateClient {
  const existing = globalThis.prismaGlobal
  if (existing) return existing
  const created = prismaClientSingleton()
  globalThis.prismaGlobal = created
  return created
}

const prisma = new Proxy({} as AccelerateClient, {
  get(_target, prop) {
    if (prop === 'then') return undefined
    const client = getClient()
    const value = Reflect.get(client, prop, client)
    return typeof value === 'function' ? value.bind(client) : value
  },
})

export default prisma
