// nuxt.config.ts
export default defineNuxtConfig({
  devtools: { enabled: true },

  modules: [
    "@nuxt/ui", // inclut Tailwind + icônes Heroicons automatiquement
    "@pinia/nuxt",
  ],

  css: [
    "~/assets/css/main.css",
    "~/assets/css/login.css",
    "~/assets/css/dashboard.css",
    "~/assets/css/notificateurs.css",
    "~/assets/css/centres-sante.css",
    "~/assets/css/fiches.css",
    "~/assets/css/fiche-form.css",
    "~/assets/css/transition.css",
  ],

  runtimeConfig: {
    public: {
      apiBase: "http://localhost:8000/api/v1",
    },
  },

  app: {
    head: {
      title: "Les vigilances — République du Congo",
      meta: [
        {
          name: "description",
          content:
            "Système national de pharmacovigilance — Ministère de la Santé et de la Population, République du Congo",
        },
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
      ],
      link: [
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossorigin: "",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Saira+Stencil+One&family=Syne:wght@400;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&display=swap",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Baloo+Bhaina+2:wght@400..800&family=Dancing+Script:wght@400..700&family=Playwrite+DK+Uloopet+Guides&family=Raleway:ital,wght@0,100..900;1,100..900&family=Saira+Stencil:ital,wght@0,100..900;1,100..900&display=swap",
        },
      ],
    },
  },
  compatibilityDate: "2024-11-01",
});
