interface QuotaInfo {
    remaining: number
    limit: number
    resetAt: string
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

const COOLDOWN_MS = 15000 // 15 seconds between requests

export function useTranslator() {
    const config = useRuntimeConfig()

    // State
    const inputText = useState<string>('translatorInput', () => '')
    const translation = useState<string>('translatorOutput', () => '')
    const isLoading = useState<boolean>('translatorLoading', () => false)
    const error = useState<string | null>('translatorError', () => null)
    const errorCode = useState<string | null>('translatorErrorCode', () => null)

    // Quota state
    const quota = useState<QuotaInfo>('translatorQuota', () => ({
        remaining: config.public.dailyQuotaAnonymous,
        limit: config.public.dailyQuotaAnonymous,
        resetAt: '',
    }))

    // Cooldown state
    const lastRequestTime = useState<number>('lastRequestTime', () => 0)
    const cooldownRemaining = useState<number>('cooldownRemaining', () => 0)

    // Computed
    const canTranslate = computed(() => {
        return (
            !isLoading.value &&
            inputText.value.trim().length > 0 &&
            inputText.value.length <= config.public.maxInputLength &&
            quota.value.remaining > 0 &&
            cooldownRemaining.value === 0
        )
    })

    const characterCount = computed(() => inputText.value.length)
    const isOverLimit = computed(() => inputText.value.length > config.public.maxInputLength)
    const isQuotaExhausted = computed(() => quota.value.remaining === 0)

    // Cooldown timer
    let cooldownInterval: ReturnType<typeof setInterval> | null = null

    const startCooldown = () => {
        lastRequestTime.value = Date.now()
        cooldownRemaining.value = Math.ceil(COOLDOWN_MS / 1000)

        cooldownInterval = setInterval(() => {
            const elapsed = Date.now() - lastRequestTime.value
            const remaining = Math.max(0, Math.ceil((COOLDOWN_MS - elapsed) / 1000))
            cooldownRemaining.value = remaining

            if (remaining === 0 && cooldownInterval) {
                clearInterval(cooldownInterval)
                cooldownInterval = null
            }
        }, 1000)
    }

    // Fetch initial quota
    const fetchQuota = async () => {
        try {
            const response = await $fetch<QuotaInfo>('/api/quota')
            quota.value = response
        } catch (e) {
            console.warn('Failed to fetch quota:', e)
        }
    }

    // Translate function
    const translate = async () => {
        if (!canTranslate.value) return

        isLoading.value = true
        error.value = null
        errorCode.value = null
        translation.value = ''

        try {
            const response = await $fetch<TranslateResponse>('/api/translate', {
                method: 'POST',
                body: { text: inputText.value.trim() },
            })

            if (response.ok && response.translation) {
                translation.value = response.translation
                startCooldown()
            } else if (response.error) {
                error.value = response.error.message
                errorCode.value = response.error.code
            }

            // Update quota from response
            quota.value = {
                remaining: response.remaining,
                limit: response.limit,
                resetAt: response.resetAt,
            }

        } catch (e: unknown) {
            // Handle fetch errors (network, etc.)
            if (e && typeof e === 'object' && 'data' in e) {
                const fetchError = e as { data?: TranslateResponse }
                if (fetchError.data?.error) {
                    error.value = fetchError.data.error.message
                    errorCode.value = fetchError.data.error.code
                    quota.value = {
                        remaining: fetchError.data.remaining,
                        limit: fetchError.data.limit,
                        resetAt: fetchError.data.resetAt,
                    }
                    return
                }
            }
            error.value = 'Erreur de connexion. Veuillez réessayer.'
            errorCode.value = 'NETWORK_ERROR'
        } finally {
            isLoading.value = false
        }
    }

    // Reset state
    const reset = () => {
        translation.value = ''
        error.value = null
        errorCode.value = null
    }

    // Initialize quota on mount
    onMounted(() => {
        fetchQuota()
    })

    // Cleanup on unmount
    onUnmounted(() => {
        if (cooldownInterval) {
            clearInterval(cooldownInterval)
        }
    })

    return {
        // State
        inputText,
        translation,
        isLoading,
        error,
        errorCode,
        quota,
        cooldownRemaining,

        // Computed
        canTranslate,
        characterCount,
        isOverLimit,
        isQuotaExhausted,
        maxLength: config.public.maxInputLength,

        // Actions
        translate,
        reset,
        fetchQuota,
    }
}
