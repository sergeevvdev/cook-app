export default defineNuxtConfig({
  modules: ['@nuxt/ui'],
  css: ['~/assets/css/main.css'],
  devtools: { enabled: true },
  compatibilityDate: '2025-01-01',
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'Рецепты',
    },
  },
})