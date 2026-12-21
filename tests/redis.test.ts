import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it } from 'node:test'
import type Redis from 'ioredis'
import redis, {
  getRedis,
  redisConnectionUrl,
  resetRedisClient,
  setRedisClientFactory,
} from '../app/utils/redis'

const clientAfterImport = (globalThis as { __spenpoRedis?: unknown }).__spenpoRedis

type Call = { method: string; args: unknown[] }

function createMockClient() {
  const calls: Call[] = []
  const client = {
    disconnectCount: 0,
    async get(...args: unknown[]) {
      calls.push({ method: 'get', args })
      return 'cached'
    },
    async hgetall(...args: unknown[]) {
      calls.push({ method: 'hgetall', args })
      return { HEADSHOT_FILE: '1' }
    },
    async expire(...args: unknown[]) {
      calls.push({ method: 'expire', args })
      return 1
    },
    disconnect() {
      this.disconnectCount += 1
    },
    calls,
  }
  return client
}

describe('lazy Redis client', () => {
  const originalUrl = process.env.REDIS_URL
  let constructed = 0
  let latest: ReturnType<typeof createMockClient> | undefined

  beforeEach(() => {
    constructed = 0
    latest = undefined
    setRedisClientFactory(() => {
      constructed += 1
      latest = createMockClient()
      return latest as unknown as Redis
    })
  })

  afterEach(() => {
    setRedisClientFactory(undefined)
    if (originalUrl === undefined) {
      delete process.env.REDIS_URL
    } else {
      process.env.REDIS_URL = originalUrl
    }
  })

  it('does not construct a client on import', () => {
    assert.equal(clientAfterImport, undefined)
    assert.equal(constructed, 0)
  })

  it('constructs on first command and reuses the singleton', async () => {
    assert.equal(await redis.get('mandarin'), 'cached')
    assert.deepEqual(await redis.hgetall('user-1'), { HEADSHOT_FILE: '1' })
    await redis.expire('user-1', 300)
    assert.equal(constructed, 1)
    assert.equal(getRedis(), latest)
    assert.deepEqual(latest?.calls, [
      { method: 'get', args: ['mandarin'] },
      { method: 'hgetall', args: ['user-1'] },
      { method: 'expire', args: ['user-1', 300] },
    ])
  })

  it('binds methods so they keep the client as this', async () => {
    const get = redis.get
    assert.equal(await get('mandarin'), 'cached')
    assert.equal(constructed, 1)
  })

  it('is not thenable, so Promise.resolve will not connect', () => {
    assert.equal(Reflect.get(redis, 'then'), undefined)
    assert.equal(constructed, 0)
  })

  it('constructs a new client after resetRedisClient', async () => {
    await redis.get('a')
    const first = latest
    assert.equal(constructed, 1)
    resetRedisClient()
    assert.equal(first?.disconnectCount, 1)
    await redis.get('b')
    assert.equal(constructed, 2)
    assert.notEqual(latest, first)
  })

  it('propagates command errors so existing try/catch callers still work', async () => {
    setRedisClientFactory(() => {
      constructed += 1
      return {
        async get() {
          throw new Error('ECONNREFUSED')
        },
        disconnect() {
          /* noop */
        },
      } as unknown as Redis
    })
    await assert.rejects(() => redis.get('mandarin'), /ECONNREFUSED/)
  })

  it('preserves REDIS_URL interpolation, including a missing env var', () => {
    process.env.REDIS_URL = 'redis://cache.example:6379'
    assert.equal(redisConnectionUrl(), 'redis://cache.example:6379')
    delete process.env.REDIS_URL
    assert.equal(redisConnectionUrl(), 'undefined')
  })
})
