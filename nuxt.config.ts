const siteUrl = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000")
const previewImage = new URL("/og-image.png", siteUrl).href

export default defineNuxtConfig({
  devtools: { enabled: true },
  future: { compatibilityVersion: 4 },
  compatibilityDate: "2026-05-30",
  modules: [
    "@pinia/nuxt",
    "@nuxtjs/supabase",
    "@vite-pwa/nuxt",
    "@nuxt/ui",
  ],
  css: ["~/assets/css/main.css"],
  // Link-preview meta (Open Graph / Twitter). Crawlers need an absolute image URL.
  app: {
    head: {
      title: "FitCalorie — AI Calorie Tracker",
      link: [
        { rel: "icon", href: "/favicon.ico" },
        { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
      ],
      meta: [
        { name: "description", content: "AI-powered calorie & macro tracker. Describe what you ate in plain words — AI logs the calories, protein, fat and carbs." },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "FitCalorie" },
        { property: "og:url", content: siteUrl },
        { property: "og:title", content: "FitCalorie — AI Calorie Tracker" },
        { property: "og:description", content: "Describe what you ate in plain words — AI logs the calories, protein, fat and carbs." },
        { property: "og:image", content: previewImage },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: "FitCalorie — AI-powered calorie & macro tracker" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: "FitCalorie — AI Calorie Tracker" },
        { name: "twitter:description", content: "Describe what you ate in plain words — AI logs the calories, protein, fat and carbs." },
        { name: "twitter:image", content: previewImage },
      ],
    },
  },
  colorMode: {
    preference: "dark",
  },
  runtimeConfig: {
    public: {
      siteUrl,
      supabase: {
        url: process.env.SUPABASE_URL || "",
        key: process.env.SUPABASE_KEY || "",
      },
    },
  },
  supabase: {
    redirect: false,
    cookieOptions: {
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    },
  },
  pwa: {
    registerType: "autoUpdate",
    manifest: {
      name: "FitCalorie",
      short_name: "FitCalorie",
      description: "FitCalorie food diary and macro tracker",
      theme_color: "#0a0a0f",
      background_color: "#0a0a0f",
      display: "standalone",
      orientation: "portrait",
      icons: [
        { src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
        { src: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
      ],
    },
    workbox: {
      globPatterns: ["**/*.{js,css,html,svg,png,ico}"],
    },
  },
})
