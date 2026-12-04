// lib/i18n/vision.ts — Vision section bilingual content

export const visionTranslations = {
  label: {
    en: "Vision & Calling",
    fr: "Vision & Appel",
  },
  bgText: {
    en: "FAITHFUL",
    fr: "FIDÈLE",
  },
  statement: {
    line1: {
      en: "To live a life fully surrendered —",
      fr: "Vivre une vie pleinement abandonnée —",
    },
    line2: {
      en: "rooted in the Word,",
      fr: "enracinée dans la Parole,",
    },
    line3: {
      en: "sustained by prayer, and",
      fr: "soutenue par la prière, et",
    },
    line4: {
      en: "walking in the purpose",
      fr: "marchant dans le but",
    },
    line5: {
      en: "God has written for me.",
      fr: "que Dieu a écrit pour moi.",
    },
  },
  transformation: {
    // One journey in four stages. Each stage has a short line saying what it
    // means, so the words aren't left for the reader to decode.
    title: {
      en: "The journey I walk with people",
      fr: "Le chemin que je parcours avec chacun",
    },
    sub: {
      en: "Four stages of one journey: from lost and weary to raising up others.",
      fr: "Quatre étapes d'un même chemin : de l'égarement jusqu'à relever les autres.",
    },
    steps: [
      {
        word: { en: "Frustrated", fr: "Égarés" },
        meaning: { en: "Weary or searching, not yet anchored in God.", fr: "Las ou en recherche, pas encore ancrés en Dieu." },
      },
      {
        word: { en: "Followers", fr: "Engagés" },
        meaning: { en: "Choosing to follow Christ, day after day.", fr: "Ils choisissent de suivre le Christ, jour après jour." },
      },
      {
        word: { en: "Fathers", fr: "Établis" },
        meaning: { en: "Rooted and mature, caring for others.", fr: "Enracinés et mûrs, ils prennent soin des autres." },
      },
      {
        word: { en: "Figures", fr: "Élevés" },
        meaning: { en: "Raised up to lead and shape their world.", fr: "Élevés pour conduire et marquer leur monde." },
      },
    ],
  },
} as const;
