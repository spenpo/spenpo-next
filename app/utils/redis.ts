import Redis from 'ioredis'

const globalForRedis = globalThis as typeof globalThis & {
  __spenpoRedis?: Redis
  __spenpoRedisFactory?: () => Redis
}

/** Matches the previous `new Redis(\`${process.env.REDIS_URL}\`)` interpolation. */
export function redisConnectionUrl(): string {
  return `${process.env.REDIS_URL}`
}

export function createRedisClient(): Redis {
  return new Redis(redisConnectionUrl())
}

function factory(): () => Redis {
  return globalForRedis.__spenpoRedisFactory ?? createRedisClient
}

/**
 * Return the process-wide Redis client, constructing it on first use.
 * Importing this module does not open a connection.
 */
export function getRedis(): Redis {
  if (!globalForRedis.__spenpoRedis) {
    globalForRedis.__spenpoRedis = factory()()
  }
  return globalForRedis.__spenpoRedis
}

/** Drop the cached client. Used by tests; production code should not need this. */
export function resetRedisClient(): void {
  const existing = globalForRedis.__spenpoRedis
  globalForRedis.__spenpoRedis = undefined
  if (existing && typeof existing.disconnect === 'function') {
    existing.disconnect()
  }
}

/** Test-only: swap the client factory and clear any cached instance. */
export function setRedisClientFactory(next?: () => Redis): void {
  globalForRedis.__spenpoRedisFactory = next
  resetRedisClient()
}

const redis = new Proxy({} as Redis, {
  get(_target, prop) {
    // Next/page-data collection may probe thenables; do not construct a client for that.
    if (prop === 'then') return undefined
    const client = getRedis()
    const value = Reflect.get(client, prop, client)
    return typeof value === 'function' ? value.bind(client) : value
  },
})

export default redis
