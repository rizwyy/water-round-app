const supabaseUrl =
  process.env.SUPABASE_URL || process.env.NUXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey =
  process.env.SUPABASE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.NUXT_PUBLIC_SUPABASE_KEY ||
  "";
const supabaseServiceKey =
  process.env.SUPABASE_SERVICE_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  "";

export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: true },

  modules: ["@nuxtjs/tailwindcss", "@nuxtjs/supabase", "@pinia/nuxt"],

  css: ["~/assets/css/main.css"],

  supabase: {
    url: supabaseUrl,
    key: supabaseKey,
    serviceKey: supabaseServiceKey,
    // We handle redirects ourselves in middleware/auth.global.ts.
    redirect: false,
  },

  typescript: {
    strict: true,
  },
});
