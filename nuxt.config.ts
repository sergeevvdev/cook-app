export default defineNuxtConfig({
  modules: ['@nuxt/ui'],
  ui: { fonts: false },
  css: ['~/assets/css/main.css'],
  devtools: { enabled: true },
  compatibilityDate: '2025-01-01',
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'Рецепты',
      meta: [
        {
          name: 'viewport',
          content:
            'width=device-width, initial-scale=1.0, viewport-fit=cover, interactive-widget=resizes-content'
        }
      ]
    }
  }
})
