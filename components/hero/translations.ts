// components/hero/translations.ts - Bilingual content for Hero section

export const heroModernTranslations = {
  greeting: {
    en: "Hello!",
    fr: "Bonjour!",
  },
  intro: {
    en: "I'm",
    fr: "Je suis",
  },
  name: {
    en: "Samuel",
    fr: "Samuel",
  },
  tagline: {
    en: "Minister, Facilitator and Leader",
    fr: "Ministre, Facilitateur et Leader",
  },
  description: {
    en: "I help you find your PURPOSE, maximize your POTENTIAL and develop Christlike MIND.",
    fr: "Je vous aide à trouver votre BUT de vie, maximiser votre POTENTIEL et développer un ESPRIT Christocentrique.",
  },
  quote: {
    text: {
      en: "\"Walking by faith, not by sight. Rooted in the Word, living for His glory.\"",
      fr: "\"Marchant par la foi, pas par la vue. Enraciné dans la Parole, vivant pour Sa gloire.\"",
    },
    attribution: {
      en: "2 Corinthians 5:7",
      fr: "2 Corinthiens 5:7",
    },
  },
  experience: {
    label: {
      en: "Years Of Practice",
      fr: "Années de Pratique",
    },
    years: {
      en: "10+",
      fr: "10+",
    },
  },
  slider: {
    label: { en: "Photos of Samuel's ministry", fr: "Photos du ministère de Samuel" },
    prev: { en: "Previous photo", fr: "Photo précédente" },
    next: { en: "Next photo", fr: "Photo suivante" },
    pause: { en: "Pause the slideshow", fr: "Mettre le diaporama en pause" },
    play: { en: "Play the slideshow", fr: "Lancer le diaporama" },
    goTo: { en: "Show photo", fr: "Afficher la photo" },
    of: { en: "of", fr: "sur" },
    slides: [
      { en: "Samuel preaching to a full church", fr: "Samuel prêchant devant une église pleine" },
      { en: "Samuel on stage with two men, mid-message", fr: "Samuel sur l'estrade avec deux hommes, en plein message" },
      { en: "Samuel speaking to the congregation from the pulpit", fr: "Samuel s'adressant à l'assemblée depuis la chaire" },
    ],
  },
  cta: {
    follow: {
      en: "My Faith Journal",
      fr: "Mon Journal de Foi",
    },
    prayer: {
      en: "Submit a Prayer",
      fr: "Soumettre une Prière",
    },
    explore: {
      en: "Explore Faith",
      fr: "Explorer la Foi",
    },
  },
} as const;
