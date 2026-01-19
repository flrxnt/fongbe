import Redis from 'ioredis'

// Types
export interface QuotaInfo {
    remaining: number
    limit: number
    resetAt: string
    isLimited: boolean
}

// In-memory fallback when Redis is unavailable
const memoryStore = new Map<string, number>()
let lastCleanup = Date.now()

// Redis client singleton
let redis: Redis | null = null
let redisAvailable = false

/**
 * Get Redis client instance
 */
function getRedis(): Redis | null {
    const config = useRuntimeConfig()

    if (!config.redisUrl) {
        return null
    }

    if (!redis) {
        redis = new Redis(config.redisUrl, {
            maxRetriesPerRequest: 1,
            retryStrategy: () => null, // Don't retry, fail fast
            connectTimeout: 2000,
        })

        redis.on('connect', () => {
            redisAvailable = true
            console.log('[RateLimit] Redis connected')
        })

        redis.on('error', (err) => {
            redisAvailable = false
            console.warn('[RateLimit] Redis error, using memory fallback:', err.message)
        })
    }

    return redisAvailable ? redis : null
}

/**
 * Get today's date key in YYYY-MM-DD format (UTC)
 */
function getTodayKey(): string {
    return new Date().toISOString().split('T')[0]
}

/**
 * Get the reset time (next midnight UTC)
 */
function getResetAt(): string {
    const tomorrow = new Date()
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1)
    tomorrow.setUTCHours(0, 0, 0, 0)
    return tomorrow.toISOString()
}

/**
 * Build the Redis/memory key for rate limiting
 */
function buildKey(visitorKey: string): string {
    return `quota:${visitorKey}:${getTodayKey()}`
}

/**
 * Clean up old memory entries (run daily)
 */
function cleanupMemory(): void {
    const now = Date.now()
    const oneDay = 24 * 60 * 60 * 1000

    if (now - lastCleanup > oneDay) {
        const todayKey = getTodayKey()
        for (const key of memoryStore.keys()) {
            if (!key.includes(todayKey)) {
                memoryStore.delete(key)
            }
        }
        lastCleanup = now
    }
}

/**
 * Get quota info for a visitor (Redis or memory fallback)
 */
export async function getQuota(visitorKey: string, limit: number = 5): Promise<QuotaInfo> {
    const key = buildKey(visitorKey)
    const redisClient = getRedis()

    let used = 0

    if (redisClient) {
        try {
            const value = await redisClient.get(key)
            used = value ? parseInt(value, 10) : 0
        } catch {
            // Fallback to memory
            used = memoryStore.get(key) || 0
        }
    } else {
        cleanupMemory()
        used = memoryStore.get(key) || 0
    }

    const remaining = Math.max(0, limit - used)

    return {
        remaining,
        limit,
        resetAt: getResetAt(),
        isLimited: remaining === 0,
    }
}

/**
 * Consume one quota unit for a visitor
 * Returns updated quota info
 */
export async function consumeQuota(visitorKey: string, limit: number = 5): Promise<QuotaInfo> {
    const key = buildKey(visitorKey)
    const redisClient = getRedis()

    let used = 0

    if (redisClient) {
        try {
            // Increment and set TTL to end of day
            used = await redisClient.incr(key)

            if (used === 1) {
                // First request of the day, set expiry
                const secondsUntilMidnight = Math.ceil(
                    (new Date(getResetAt()).getTime() - Date.now()) / 1000
                )
                await redisClient.expire(key, secondsUntilMidnight)
            }
        } catch {
            // Fallback to memory
            cleanupMemory()
            used = (memoryStore.get(key) || 0) + 1
            memoryStore.set(key, used)
        }
    } else {
        cleanupMemory()
        used = (memoryStore.get(key) || 0) + 1
        memoryStore.set(key, used)
    }

    const remaining = Math.max(0, limit - used)

    return {
        remaining,
        limit,
        resetAt: getResetAt(),
        isLimited: remaining < 0, // Will be true if this request exceeded limit
    }
}
