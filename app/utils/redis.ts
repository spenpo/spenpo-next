import Redis from 'ioredis'

declare const globalThis: {
  redisGlobal: Redis | undefined
} & typeof global

function getClient(): Redis {
  if (!globalThis.redisGlobal) {
    globalThis.redisGlobal = new Redis(`${process.env.REDIS_URL}`)
  }
  return globalThis.redisGlobal
}

const redis = new Proxy({} as Redis, {
  get(_target, prop) {
    if (prop === 'then') return undefined
    const client = getClient()
    const value = Reflect.get(client, prop, client)
    return typeof value === 'function' ? value.bind(client) : value
  },
})

export default redis
