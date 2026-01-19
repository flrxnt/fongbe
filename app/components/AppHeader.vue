<script setup lang="ts">
import type { QuotaInfo } from '~/composables/useTranslator'

defineProps<{
  quota: {
    remaining: number
    limit: number
    resetAt: string
  }
}>()
</script>

<template>
  <header class="header">
    <div class="container header-content">
      <!-- Logo -->
      <NuxtLink to="/" class="logo">
        <span class="logo-text">FR</span>
        <Icon name="heroicons:arrow-right" class="logo-arrow" />
        <span class="logo-text logo-fon">FON</span>
      </NuxtLink>
      
      <!-- Right side -->
      <div class="header-right">
        <!-- Quota badge -->
        <QuotaBadge :remaining="quota.remaining" :limit="quota.limit" />
        
        <!-- Links -->
        <nav class="header-nav">
          <a 
            href="https://github.com" 
            target="_blank" 
            rel="noopener noreferrer"
            class="nav-link"
            aria-label="GitHub"
          >
            <Icon name="mdi:github" class="w-5 h-5" />
          </a>
          
          <NuxtLink to="/about" class="nav-link">
            À propos
          </NuxtLink>
        </nav>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 50;
  background-color: var(--color-bg);
  border-bottom: 1px solid var(--color-border);
  backdrop-filter: blur(8px);
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 4rem;
  gap: 1rem;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  text-decoration: none;
  font-weight: 700;
  font-size: 1.125rem;
}

.logo-text {
  color: var(--color-text);
}

.logo-fon {
  color: var(--color-accent);
}

.logo-arrow {
  width: 1rem;
  height: 1rem;
  color: var(--color-text-muted);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.nav-link {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  color: var(--color-text-muted);
  text-decoration: none;
  font-size: 0.9375rem;
  font-weight: 500;
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.nav-link:hover {
  color: var(--color-text);
  background-color: var(--color-bg-input);
}

/* Responsive */
@media (max-width: 480px) {
  .header-right {
    gap: 0.5rem;
  }
  
  .nav-link:last-child {
    display: none;
  }
}
</style>
