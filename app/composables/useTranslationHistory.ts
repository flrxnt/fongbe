interface TranslationEntry {
    id: string
    frenchText: string
    fonText: string
    timestamp: number
}

const STORAGE_KEY = 'fon_translation_history'
const MAX_HISTORY = 20

export function useTranslationHistory() {
    const history = useState<TranslationEntry[]>('translationHistory', () => [])

    // Load history from localStorage on mount
    const loadHistory = () => {
        if (import.meta.client) {
            try {
                const stored = localStorage.getItem(STORAGE_KEY)
                if (stored) {
                    history.value = JSON.parse(stored)
                }
            } catch (e) {
                console.warn('Failed to load translation history:', e)
            }
        }
    }

    // Save history to localStorage
    const saveHistory = () => {
        if (import.meta.client) {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(history.value))
            } catch (e) {
                console.warn('Failed to save translation history:', e)
            }
        }
    }

    // Add a new translation to history
    const addToHistory = (frenchText: string, fonText: string) => {
        const entry: TranslationEntry = {
            id: Date.now().toString(),
            frenchText,
            fonText,
            timestamp: Date.now(),
        }

        // Add to beginning, keep max entries
        history.value = [entry, ...history.value].slice(0, MAX_HISTORY)
        saveHistory()
    }

    // Remove an entry from history
    const removeFromHistory = (id: string) => {
        history.value = history.value.filter(entry => entry.id !== id)
        saveHistory()
    }

    // Clear all history
    const clearHistory = () => {
        history.value = []
        saveHistory()
    }

    // Initialize on client
    onMounted(() => {
        loadHistory()
    })

    return {
        history: readonly(history),
        addToHistory,
        removeFromHistory,
        clearHistory,
    }
}
