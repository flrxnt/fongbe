import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['./app/assets/css/main.css'],

  runtimeConfig: {
    // Server-only secrets (never exposed to client)
    ollamaApiUrl: process.env.OLLAMA_API_URL || 'http://localhost:11434',
    ollamaApiKey: process.env.OLLAMA_API_KEY || '',
    ollamaModel: process.env.OLLAMA_MODEL || 'llama3.2',
    redisUrl: process.env.REDIS_URL || '',
    cookieSecret: process.env.COOKIE_SECRET || 'dev-secret-change-in-prod-32chars!',
    mockMode: process.env.MOCK_MODE === 'true',

    // Public config (exposed to client)
    public: {
      maxInputLength: 500,
      dailyQuotaAnonymous: 5,
      dailyQuotaAuthenticated: 10,
    }
  },

  vite: {
    plugins: [
      tailwindcss(),
    ],
  },

  modules: [
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxt/image'
  ]
})