<script setup lang="ts">
useSeoMeta({
  title: 'Traduction Français → FON',
  description: 'Traduisez rapidement des phrases du français vers le FON, langue parlée au Bénin.',
  ogTitle: 'Traduction Français → FON',
  ogDescription: 'Service de traduction gratuit français-FON. Traduction instantanée et simple.',
  ogType: 'website',
  twitterCard: 'summary_large_image',
})

useHead({
  htmlAttrs: {
    lang: 'fr',
  },
})

const { quota } = useTranslator()
</script>

<template>
  <div class="app-layout">
    <AppHeader :quota="quota" />
    
    <main class="main">
      <div class="container">
        <!-- Hero -->
        <div class="hero">
          <h1 class="hero-title">
            Français <span class="hero-arrow">→</span> <span class="hero-fon">FON</span>
          </h1>
          <p class="hero-subtitle">
            Traduction instantanée vers le FON
          </p>
        </div>
        
        <!-- Translator -->
        <TranslatorCard />
        
        <!-- History -->
        <TranslationHistory />
      </div>
    </main>
    
    <AppFooter />
  </div>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main {
  flex: 1;
  padding: 2rem 0 3rem;
}

.hero {
  text-align: center;
  margin-bottom: 2rem;
}

.hero-title {
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 0.5rem;
  letter-spacing: -0.025em;
}

.hero-arrow {
  color: var(--color-text-muted);
  font-weight: 400;
}

.hero-fon {
  color: var(--color-accent);
}

.hero-subtitle {
  margin: 0;
  font-size: 1.125rem;
  color: var(--color-text-muted);
}

@media (min-width: 640px) {
  .main {
    padding: 3rem 0 4rem;
  }
  
  .hero {
    margin-bottom: 2.5rem;
  }
  
  .hero-title {
    font-size: 2.5rem;
  }
}
</style>
