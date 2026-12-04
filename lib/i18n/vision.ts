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
      en: "Inspired by those who came to David: they arrived distressed and discontented, and became mighty men.",
      fr: "Inspiré de ceux qui vinrent à David : arrivés dans la détresse et le mécontentement, ils sont devenus de vaillants hommes.",
    },
    steps: [
      {
        word: { en: "Frustrated", fr: "Égarés" },
        meaning: {
          en: "In distress, in debt, discontented: those who came to David in the cave of Adullam.",
          fr: "Dans la détresse, endettés, mécontents : ceux qui rejoignirent David dans la caverne d'Adullam.",
        },
        ref: { en: "1 Samuel 22:1–2", fr: "1 Samuel 22.1-2" },
      },
      {
        word: { en: "Followers", fr: "Engagés" },
        meaning: {
          en: "They gathered to him, and he became their captain.",
          fr: "Ils se rassemblent auprès de lui, et il devient leur chef.",
        },
      },
      {
        word: { en: "Fathers", fr: "Établis" },
        meaning: {
          en: "Shaped through the wilderness years into steady men others can lean on.",
          fr: "Formés dans les années du désert, ils deviennent des hommes solides sur qui d'autres s'appuient.",
        },
      },
      {
        word: { en: "Figures", fr: "Élevés" },
        meaning: {
          en: "They became mighty men, remembered by name.",
          fr: "Ils sont devenus de vaillants hommes, connus par leur nom.",
        },
        ref: { en: "2 Samuel 23:8–39", fr: "2 Samuel 23.8-39" },
      },
    ],
  },
  // Captions for the animated doodle under the journey, one per scene.
  doodle: {
    label: {
      en: "Animated drawing: distressed men sitting in a cave, gathering to David, being shaped in the wilderness, and standing as mighty men.",
      fr: "Dessin animé : des hommes accablés assis dans une caverne, qui se rassemblent auprès de David, sont formés dans le désert, puis se tiennent debout en vaillants hommes.",
    },
    pause: { en: "Pause animation", fr: "Mettre en pause" },
    play: { en: "Play animation", fr: "Lire l'animation" },
    scenes: [
      { en: "In the cave of Adullam: distressed, in debt, discontented.", fr: "Dans la caverne d'Adullam : en détresse, endettés, mécontents." },
      { en: "They gathered to him, and he became their captain.", fr: "Ils se rassemblent auprès de lui, et il devient leur chef." },
      { en: "The wilderness years shaped them into men others could lean on.", fr: "Les années du désert en font des hommes sur qui d'autres s'appuient." },
      { en: "They became mighty men.", fr: "Ils sont devenus de vaillants hommes." },
    ],
  },
} as const;
