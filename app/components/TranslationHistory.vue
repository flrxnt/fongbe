<script setup lang="ts">
const { history, removeFromHistory, clearHistory } = useTranslationHistory()

const showHistory = ref(false)

const formatDate = (timestamp: number) => {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp))
}

const copyTranslation = async (text: string) => {
  await navigator.clipboard.writeText(text)
}
</script>

<template>
  <div class="history-section">
    <button
      class="btn btn-ghost history-toggle"
      @click="showHistory = !showHistory"
    >
      <Icon 
        :name="showHistory ? 'heroicons:chevron-up' : 'heroicons:clock'" 
        class="w-5 h-5" 
      />
      <span>Historique ({{ history.length }})</span>
    </button>
    
    <Transition name="slide">
      <div v-if="showHistory && history.length > 0" class="history-list">
        <div class="history-header">
          <span class="history-title">Vos traductions récentes</span>
          <button
            class="btn btn-ghost btn-sm"
            @click="clearHistory"
          >
            <Icon name="heroicons:trash" class="w-4 h-4" />
            <span>Tout effacer</span>
          </button>
        </div>
        
        <div class="history-items">
          <div
            v-for="entry in history"
            :key="entry.id"
            class="history-item card"
          >
            <div class="history-item-content">
              <p class="history-french">{{ entry.frenchText }}</p>
              <Icon name="heroicons:arrow-right" class="history-arrow" />
              <p class="history-fon">{{ entry.fonText }}</p>
            </div>
            
            <div class="history-item-actions">
              <span class="history-date">{{ formatDate(entry.timestamp) }}</span>
              <button
                class="btn btn-ghost btn-sm"
                @click="copyTranslation(entry.fonText)"
                aria-label="Copier"
              >
                <Icon name="heroicons:clipboard" class="w-4 h-4" />
              </button>
              <button
                class="btn btn-ghost btn-sm"
                @click="removeFromHistory(entry.id)"
                aria-label="Supprimer"
              >
                <Icon name="heroicons:x-mark" class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
    
    <p v-if="showHistory && history.length === 0" class="history-empty">
      Aucune traduction dans l'historique
    </p>
  </div>
</template>

<style scoped>
.history-section {
  margin-top: 1.5rem;
}

.history-toggle {
  width: 100%;
  justify-content: center;
}

.history-list {
  margin-top: 1rem;
}

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
}

.history-title {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text-muted);
}

.history-items {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.history-item {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.history-item-content {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.history-french {
  flex: 1;
  margin: 0;
  font-size: 0.9375rem;
  color: var(--color-text-muted);
}

.history-arrow {
  width: 1rem;
  height: 1rem;
  color: var(--color-border);
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.history-fon {
  flex: 1;
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--color-text);
}

.history-item-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-top: 1px solid var(--color-border);
  padding-top: 0.5rem;
  margin-top: 0.25rem;
}

.history-date {
  flex: 1;
  font-size: 0.75rem;
  color: var(--color-text-placeholder);
}

.history-empty {
  margin-top: 1rem;
  text-align: center;
  color: var(--color-text-muted);
  font-size: 0.9375rem;
}

/* Transition */
.slide-enter-active,
.slide-leave-active {
  transition: all var(--transition-slow);
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-0.5rem);
}
</style>
