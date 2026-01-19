import { generateVisitorKey } from '../utils/visitorId'
import { getQuota, consumeQuota } from '../utils/rateLimit'
import { translateFrToFon } from '../utils/ollamaClient'
import { nanoid } from 'nanoid'

interface TranslateRequest {
    text: string
}

interface TranslateResponse {
    ok: boolean
    translation?: string
    error?: {
        code: string
        message: string
    }
    remaining: number
    limit: number
    resetAt: string
    requestId?: string
}

export default defineEventHandler(async (event): Promise<TranslateResponse> => {
    const requestId = nanoid(12)
    const startTime = Date.now()
    const config = useRuntimeConfig()

    try {
        // 1. Parse and validate input
        const body = await readBody<TranslateRequest>(event)

        if (!body || typeof body.text !== 'string') {
            setResponseStatus(event, 400)
            return {
                ok: false,
                error: { code: 'VALIDATION_ERROR', message: 'Texte requis' },
                remaining: 0,
                limit: config.public.dailyQuotaAnonymous,
                resetAt: '',
                requestId,
            }
        }

        const text = body.text.trim()
        const maxLength = config.public.maxInputLength

        if (text.length === 0) {
            setResponseStatus(event, 400)
            return {
                ok: false,
                error: { code: 'EMPTY_TEXT', message: 'Le texte ne peut pas être vide' },
                remaining: 0,
                limit: config.public.dailyQuotaAnonymous,
                resetAt: '',
                requestId,
            }
        }

        if (text.length > maxLength) {
            setResponseStatus(event, 400)
            return {
                ok: false,
                error: {
                    code: 'TEXT_TOO_LONG',
                    message: `Le texte est trop long (max ${maxLength} caractères)`
                },
                remaining: 0,
                limit: config.public.dailyQuotaAnonymous,
                resetAt: '',
                requestId,
            }
        }

        // 2. Identify visitor and check quota
        const visitorKey = generateVisitorKey(event)
        const quota = await getQuota(visitorKey, config.public.dailyQuotaAnonymous)

        if (quota.isLimited) {
            setResponseStatus(event, 429)
            console.log(`[Translate] ${requestId} - Rate limited for visitor`)
            return {
                ok: false,
                error: {
                    code: 'RATE_LIMIT',
                    message: 'Quota épuisé. Revenez demain !'
                },
                remaining: quota.remaining,
                limit: quota.limit,
                resetAt: quota.resetAt,
                requestId,
            }
        }

        // 3. Call translation service
        const result = await translateFrToFon(text)

        if (!result.ok) {
            // Don't consume quota on translation failure
            console.log(`[Translate] ${requestId} - Translation failed: ${result.error?.code}`)
            setResponseStatus(event, 503)
            return {
                ok: false,
                error: result.error,
                remaining: quota.remaining,
                limit: quota.limit,
                resetAt: quota.resetAt,
                requestId,
            }
        }

        // 4. Consume quota on success
        const updatedQuota = await consumeQuota(visitorKey, config.public.dailyQuotaAnonymous)

        // 5. Log success (without sensitive data)
        const duration = Date.now() - startTime
        console.log(`[Translate] ${requestId} - Success in ${duration}ms, input_length=${text.length}, remaining=${updatedQuota.remaining}`)

        return {
            ok: true,
            translation: result.translation,
            remaining: updatedQuota.remaining,
            limit: updatedQuota.limit,
            resetAt: updatedQuota.resetAt,
            requestId,
        }

    } catch (error) {
        const duration = Date.now() - startTime
        console.error(`[Translate] ${requestId} - Unexpected error in ${duration}ms:`, error)

        setResponseStatus(event, 500)
        return {
            ok: false,
            error: { code: 'INTERNAL_ERROR', message: 'Une erreur inattendue est survenue' },
            remaining: 0,
            limit: config.public.dailyQuotaAnonymous,
            resetAt: '',
            requestId,
        }
    }
})
