import { generateVisitorKey } from '../utils/visitorId'
import { getQuota } from '../utils/rateLimit'

interface QuotaResponse {
    remaining: number
    limit: number
    resetAt: string
}

export default defineEventHandler(async (event): Promise<QuotaResponse> => {
    const config = useRuntimeConfig()
    const visitorKey = generateVisitorKey(event)
    const quota = await getQuota(visitorKey, config.public.dailyQuotaAnonymous)

    return {
        remaining: quota.remaining,
        limit: quota.limit,
        resetAt: quota.resetAt,
    }
})
