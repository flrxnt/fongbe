import { createHmac, createHash } from 'crypto'
import { nanoid } from 'nanoid'
import type { H3Event } from 'h3'
import { getCookie, setCookie, getHeader } from 'h3'

const COOKIE_NAME = 'visitor_id'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365 // 1 year

/**
 * Sign a value with HMAC-SHA256
 */
function sign(value: string, secret: string): string {
    const signature = createHmac('sha256', secret)
        .update(value)
        .digest('base64url')
    return `${value}.${signature}`
}

/**
 * Verify and extract a signed value
 */
function verify(signedValue: string, secret: string): string | null {
    const parts = signedValue.split('.')
    if (parts.length !== 2) return null

    const [value, signature] = parts
    const expectedSignature = createHmac('sha256', secret)
        .update(value)
        .digest('base64url')

    if (signature !== expectedSignature) return null
    return value
}

/**
 * Hash a string with SHA256 (for User-Agent)
 */
function hashString(str: string): string {
    return createHash('sha256').update(str).digest('base64url').slice(0, 16)
}

/**
 * Get client IP from request
 */
function getClientIp(event: H3Event): string {
    // Check common proxy headers
    const forwardedFor = getHeader(event, 'x-forwarded-for')
    if (forwardedFor) {
        return forwardedFor.split(',')[0].trim()
    }

    const realIp = getHeader(event, 'x-real-ip')
    if (realIp) {
        return realIp
    }

    // Fallback to socket address
    return event.node.req.socket?.remoteAddress || 'unknown'
}

/**
 * Get or create a persistent visitor ID (stored in signed cookie)
 */
export function getOrCreateVisitorId(event: H3Event): string {
    const config = useRuntimeConfig()
    const secret = config.cookieSecret

    // Try to get existing cookie
    const existingCookie = getCookie(event, COOKIE_NAME)

    if (existingCookie) {
        const verified = verify(existingCookie, secret)
        if (verified) {
            return verified
        }
    }

    // Create new visitor ID
    const newId = nanoid(21)
    const signedId = sign(newId, secret)

    // Set cookie
    setCookie(event, COOKIE_NAME, signedId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: COOKIE_MAX_AGE,
        path: '/',
    })

    return newId
}

/**
 * Generate a unique visitor key for rate limiting
 * Combines: IP + User-Agent hash + Visitor ID
 */
export function generateVisitorKey(event: H3Event): string {
    const visitorId = getOrCreateVisitorId(event)
    const ip = getClientIp(event)
    const userAgent = getHeader(event, 'user-agent') || ''
    const uaHash = hashString(userAgent)

    // Combine all factors for robust identification
    return `${ip}:${uaHash}:${visitorId}`
}
