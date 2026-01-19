<script setup lang="ts">
const { 
  inputText, 
  translation, 
  isLoading, 
  error, 
  errorCode,
  canTranslate,
  characterCount,
  isOverLimit,
  isQuotaExhausted,
  maxLength,
  cooldownRemaining,
  translate,
} = useTranslator()

const { addToHistory } = useTranslationHistory()

const textareaRef = ref<HTMLTextAreaElement | null>(null)
const copied = ref(false)

// Auto-resize textarea
const autoResize = () => {
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
    textareaRef.value.style.height = textareaRef.value.scrollHeight + 'px'
  }
}

// Handle translation and save to history
const handleTranslate = async () => {
  await translate()
  if (translation.value) {
    addToHistory(inputText.value, translation.value)
  }
}

// Copy translation to clipboard
const copyToClipboard = async () => {
  if (translation.value) {
    await navigator.clipboard.writeText(translation.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  }
}

// Handle keyboard shortcut
const handleKeydown = (e: KeyboardEvent) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && canTranslate.value) {
    handleTranslate()
  }
}

watch(inputText, autoResize)
</script>

<template>
  <div class="translator-card card">
    <!-- Input section -->
    <div class="section input-section">
      <label for="french-input" class="label">
        <Icon name="emojione-v1:flag-for-france" class="w-5 h-5" />
        <span>Français</span>
      </label>
      
      <textarea
        id="french-input"
        ref="textareaRef"
        v-model="inputText"
        class="textarea"
        placeholder="Écrivez votre texte en français..."
        rows="4"
        :maxlength="maxLength + 50"
        @keydown="handleKeydown"
      />
      
      <div class="input-footer">
        <span 
          class="char-count"
          :class="{ 'char-count-error': isOverLimit }"
        >
          {{ characterCount }}/{{ maxLength }}
        </span>
        
        <button
          class="btn btn-primary"
          :disabled="!canTranslate"
          @click="handleTranslate"
        >
          <template v-if="isLoading">
            <Icon name="heroicons:arrow-path" class="w-5 h-5 animate-spin" />
            <span>Traduction...</span>
          </template>
          <template v-else-if="cooldownRemaining > 0">
            <Icon name="heroicons:clock" class="w-5 h-5" />
            <span>{{ cooldownRemaining }}s</span>
          </template>
          <template v-else>
            <Icon name="heroicons:language" class="w-5 h-5" />
            <span>Traduire</span>
          </template>
        </button>
      </div>
    </div>
    
    <!-- Divider -->
    <div class="divider">
      <Icon name="heroicons:arrows-right-left" class="w-5 h-5" />
    </div>
    
    <!-- Output section -->
    <div class="section output-section">
      <label class="label">
        <span class="flag-fon">🇧🇯</span>
        <span>FON</span>
      </label>
      
      <!-- Loading state -->
      <div v-if="isLoading" class="output-box">
        <div class="skeleton skeleton-line" style="width: 80%"></div>
        <div class="skeleton skeleton-line" style="width: 60%"></div>
        <div class="skeleton skeleton-line" style="width: 70%"></div>
      </div>
      
      <!-- Error state -->
      <div v-else-if="error" class="alert alert-error">
        <Icon 
          :name="errorCode === 'RATE_LIMIT' ? 'heroicons:exclamation-triangle' : 'heroicons:x-circle'" 
          class="w-5 h-5 flex-shrink-0" 
        />
        <span>{{ error }}</span>
      </div>
      
      <!-- Quota exhausted -->
      <div v-else-if="isQuotaExhausted && !translation" class="output-box output-empty">
        <Icon name="heroicons:lock-closed" class="w-8 h-8" />
        <p>Quota épuisé pour aujourd'hui. Revenez demain !</p>
      </div>
      
      <!-- Translation result -->
      <div v-else-if="translation" class="output-box output-result" aria-live="polite">
        <p class="translation-text">{{ translation }}</p>
        
        <button
          class="btn btn-ghost btn-sm copy-btn"
          @click="copyToClipboard"
        >
          <Icon 
            :name="copied ? 'heroicons:check' : 'heroicons:clipboard'" 
            class="w-4 h-4" 
          />
          <span>{{ copied ? 'Copié !' : 'Copier' }}</span>
        </button>
      </div>
      
      <!-- Empty state -->
      <div v-else class="output-box output-empty">
        <Icon name="heroicons:language" class="w-8 h-8" />
        <p>La traduction apparaîtra ici</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.translator-card {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.section {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-text);
}

.flag-fon {
  font-size: 1.25rem;
}

.input-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.char-count {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}

.char-count-error {
  color: var(--color-error);
  font-weight: 500;
}

.divider {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 0;
  color: var(--color-text-muted);
}

.output-box {
  min-height: 120px;
  padding: 1rem;
  background-color: var(--color-bg-input);
  border-radius: var(--radius-lg);
  position: relative;
}

.output-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: var(--color-text-placeholder);
  text-align: center;
}

.output-empty p {
  margin: 0;
  font-size: 0.9375rem;
}

.output-result {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.translation-text {
  margin: 0;
  font-size: 1.125rem;
  line-height: 1.6;
  color: var(--color-text);
}

.copy-btn {
  align-self: flex-end;
}

.skeleton-line {
  height: 1rem;
  margin-bottom: 0.5rem;
}

.skeleton-line:last-child {
  margin-bottom: 0;
}

/* Animations */
.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Responsive */
@media (min-width: 640px) {
  .translator-card {
    padding: 2rem;
  }
  
  .divider {
    padding: 1rem 0;
  }
}
</style>
