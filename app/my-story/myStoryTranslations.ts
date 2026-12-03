// My Story page copy, in English and French. Written in the first person.

type Chapter = { year: string; title: string; body: string[]; quote?: string };
type Card = { title: string; body: string };
type Act = { label: string; title: string; body: string };
type Fact = { label: string; value: string };

export type MyStoryCopy = {
  eyebrow: string;
  titleA: string;
  titleB: string;
  lead: string;
  facts: Fact[];
  portraitAlt: string;
  chaptersEyebrow: string;
  chaptersHeading: string;
  chapters: Chapter[];
  nowEyebrow: string;
  nowHeading: string;
  nowCards: Card[];
  photos: string[];
  whyEyebrow: string;
  whyHeading: string;
  whyLead: string;
  whyRef: string;
  acts: Act[];
  dbEyebrow: string;
  ctaHeading: string;
  ctaBody: string;
  ctaJournal: string;
  ctaSpeak: string;
  ctaUpcoming: string;
  ctaSpeakSubject: string;
};

const en: MyStoryCopy = {
  eyebrow: "Born 22 June 1999 · Mpohor, Ghana",
  titleA: "My",
  titleB: "Story",
  lead:
    "I'm the second of three brothers, the son of a tailor and of a mother whose faith shaped mine. I've been a prefect, a scholar on two continents, and today I serve as a program officer, a mentor, and an elder and vice president of my church's Conseil Presbytéral. This is my story so far, chapter by chapter.",
  facts: [
    { label: "From", value: "Mpohor, Ghana" },
    { label: "Studied", value: "Computer Science, Fès · Collective Intelligence, UM6P" },
    { label: "Serving", value: "SCI, UM6P · Église Évangélique au Maroc, Rabat" },
  ],
  portraitAlt: "Samuel Kobina Gyasi smiling, in traditional attire, in front of a mural",
  chaptersEyebrow: "The story so far",
  chaptersHeading: "Chapter by chapter",
  chapters: [
    {
      year: "1999",
      title: "A life begins in Mpohor",
      body: [
        "I was born on 22 June 1999 to Mr. Emmanuel Gyasi, a tailor, and Mrs. Regina Baidoo, whose faith and warmth were the first architecture of my soul. I'm the second of three brothers, and I grew up in Mpohor, a modest town in Ghana's Western Region that became the first classroom of my life.",
      ],
    },
    {
      year: "2009 – 2012",
      title: "Class Prefect · Ghana-China Friendship School, Mpohor",
      body: [
        "At ten, I was elected Class Prefect, a role I held for three years. It was my first lesson in leadership: being accountable not only for myself, but for the order and progress of the people around me.",
      ],
    },
    {
      year: "2014 – 2017",
      title: "Dining Hall Prefect · Saint John's School, Sekondi-Takoradi",
      body: [
        "At Saint John's School I studied General Science. Those years sharpened my analytical thinking and gave me the scientific rigour my later technical studies would build on.",
        "I was elected Dining Hall Prefect, a role with real logistical and disciplinary weight. Looking after the meals and the order of the whole student body taught me to coordinate complex systems and to serve a large community with integrity.",
      ],
    },
    {
      year: "2017",
      title: "Manager · Cash Washing Bay, Mpohor",
      body: [
        "Before I turned eighteen, I managed a new car wash in Mpohor. I met the full weight of running a business: profit and loss, staff decisions, and customers to look after.",
        "No classroom could have taught me what that year did: leadership in any institution begins with leadership of self.",
      ],
    },
    {
      year: "2020 – 2023",
      title: "Computer Science · SUP Management, Fès, Morocco",
      body: [
        "I did my undergraduate studies at the École Supérieure de Management, de Commerce et d'Informatique (SUP Management) in Fès. Those years were full of intellectual curiosity and student leadership.",
        "I graduated with distinction and the highest GPA in the school, and learned to hold complexity without losing clarity.",
      ],
    },
    {
      year: "2023",
      title: "Excellence Scholarship · UM6P, Morocco",
      body: [
        "I received an Excellence Scholarship from Université Mohammed VI Polytechnique. It is awarded to top students on the strength of their entrance exam results, and complemented by need-based support.",
      ],
      quote:
        "A scholarship is a commission: a society's investment in one person, given in the hope that it returns, multiplied, to the community.",
    },
    {
      year: "2023 – 2025",
      title: "Master's in Collective Intelligence · UM6P, Morocco",
      body: [
        "At the School of Collective Intelligence (SCI) in Rabat, I completed a demanding master's programme that brings together data science, organisational theory and facilitation, all around one question: how do groups think and create together?",
      ],
    },
    {
      year: "2025 – now",
      title: "Building, serving, rooting",
      body: [
        "Today my life runs through a few connected circles of service. As Junior Program Officer at SCI, UM6P, I help students shape their careers and I facilitate programmes that unlock what groups can do together.",
        "At the Église Évangélique au Maroc in Rabat I serve as an elder and as vice president of the Conseil Presbytéral, mentoring teams in faith. And beyond any institution, I walk with people working through questions of purpose and leadership.",
      ],
    },
  ],
  nowEyebrow: "The present chapter",
  nowHeading: "What I do now",
  nowCards: [
    {
      title: "Junior Program Officer · SCI, UM6P",
      body: "At the School of Collective Intelligence, I help students with their careers, internship searches, events and community life. I also help run the world's first accredited master's programme in collective intelligence.",
    },
    {
      title: "Elder · Vice President, Conseil Presbytéral",
      body: "At the Église Évangélique au Maroc in Rabat, I serve as an elder and teacher, and as vice president of the Conseil Presbytéral, the elders' board that takes decisions alongside the pastors. I also mentor the intercession and library commissions.",
    },
    {
      title: "Mentor",
      body: "Quietly and faithfully, I walk alongside people working through questions of faith, purpose, leadership and identity, offering the guidance I once looked for myself.",
    },
  ],
  photos: [
    "Samuel Kobina Gyasi speaking into a microphone",
    "Samuel Kobina Gyasi speaking on stage in traditional attire",
    "Samuel Kobina Gyasi speaking on stage under coloured lighting",
    "Samuel Kobina Gyasi speaking with an award displayed behind him",
  ],
  whyEyebrow: "Why I share this",
  whyHeading: "Every story belongs to a greater one",
  whyLead:
    "Matthew's Gospel doesn't open with a miracle. It opens with a genealogy: forty-two generations of flawed, ordinary and extraordinary people. Rahab the outsider, Ruth the foreigner, David the king who fell. And through them, the Messiah came. I share my story for the same reason: personal stories matter, broken stories matter, and no life is too small to be part of something eternal.",
  whyRef: "Matthew 1",
  acts: [
    {
      label: "My story",
      title: "Why I was called to this work",
      body: "A tailor's son from Mpohor who found in Scripture the first map of his life. My mother's faith, my father's discipline, a prefect's badge at ten, a scholarship across continents: not trivia, but the making of someone who believes what he teaches.",
    },
    {
      label: "Our story",
      title: "What we share",
      body: "You may not have grown up in Ghana or crossed the Mediterranean to study. But you know what it is to be shaped by something larger than yourself: family, faith, suffering, grace. That is where our stories meet.",
    },
    {
      label: "This moment",
      title: "The challenge before us",
      body: "Our time needs people who are spiritually rooted and intellectually sharp, holding the Word of God in one hand and the complexity of the world in the other. My invitation is simple: let what God built in me be of use to what He is building in you.",
    },
  ],
  dbEyebrow: "More of my story",
  ctaHeading: "Let's walk together",
  ctaBody:
    "If something here speaks to you, I'd love to hear from you. Read along in the journal, invite me to speak, or simply write.",
  ctaJournal: "Read the journal",
  ctaSpeak: "Invite me to speak",
  ctaUpcoming: "See what's coming up",
  ctaSpeakSubject: "Speaking invitation",
};

const fr: MyStoryCopy = {
  eyebrow: "Né le 22 juin 1999 · Mpohor, Ghana",
  titleA: "Mon",
  titleB: "Histoire",
  lead:
    "Je suis le deuxième de trois frères, fils d'un tailleur et d'une mère dont la foi a façonné la mienne. J'ai été délégué de classe, étudiant sur deux continents, et je sers aujourd'hui comme program officer, mentor, ancien et vice-président du Conseil presbytéral de mon église. Voici mon histoire jusqu'ici, chapitre par chapitre.",
  facts: [
    { label: "Originaire de", value: "Mpohor, Ghana" },
    { label: "Études", value: "Informatique, Fès · Intelligence collective, UM6P" },
    { label: "Au service de", value: "SCI, UM6P · Église Évangélique au Maroc, Rabat" },
  ],
  portraitAlt: "Samuel Kobina Gyasi souriant, en tenue traditionnelle, devant une fresque",
  chaptersEyebrow: "Mon parcours",
  chaptersHeading: "Chapitre par chapitre",
  chapters: [
    {
      year: "1999",
      title: "Une vie commence à Mpohor",
      body: [
        "Je suis né le 22 juin 1999, de M. Emmanuel Gyasi, tailleur, et de Mme Regina Baidoo, dont la foi et la chaleur ont été la première architecture de mon âme. Je suis le deuxième de trois frères, et j'ai grandi à Mpohor, une ville modeste de la région occidentale du Ghana qui est devenue la première salle de classe de ma vie.",
      ],
    },
    {
      year: "2009 – 2012",
      title: "Délégué de classe · Ghana-China Friendship School, Mpohor",
      body: [
        "À dix ans, j'ai été élu délégué de classe, un rôle que j'ai tenu pendant trois ans. Ce fut ma première leçon de leadership : répondre non seulement de moi-même, mais aussi de l'ordre et du progrès de ceux qui m'entouraient.",
      ],
    },
    {
      year: "2014 – 2017",
      title: "Préfet du réfectoire · Saint John's School, Sekondi-Takoradi",
      body: [
        "À la Saint John's School, j'ai suivi un cursus de sciences générales. Ces années ont aiguisé ma pensée analytique et m'ont donné la rigueur scientifique sur laquelle mes études techniques allaient s'appuyer.",
        "J'ai été élu préfet du réfectoire, une fonction au poids logistique et disciplinaire réel. Veiller aux repas et à l'ordre de tout le corps étudiant m'a appris à coordonner des systèmes complexes et à servir une grande communauté avec intégrité.",
      ],
    },
    {
      year: "2017",
      title: "Gérant · Cash Washing Bay, Mpohor",
      body: [
        "Avant mes dix-huit ans, j'ai géré une nouvelle station de lavage automobile à Mpohor. J'y ai découvert tout le poids d'une entreprise : pertes et profits, décisions d'équipe et clients dont il faut prendre soin.",
        "Aucune salle de classe n'aurait pu m'apprendre ce que cette année m'a appris : dans toute institution, le leadership commence par la maîtrise de soi.",
      ],
    },
    {
      year: "2020 – 2023",
      title: "Informatique · SUP Management, Fès, Maroc",
      body: [
        "J'ai fait mes études de premier cycle à l'École Supérieure de Management, de Commerce et d'Informatique (SUP Management) à Fès. Ces années ont été marquées par la curiosité intellectuelle et l'engagement étudiant.",
        "J'ai obtenu mon diplôme avec distinction et la meilleure moyenne de l'établissement, en apprenant à embrasser la complexité sans perdre la clarté.",
      ],
    },
    {
      year: "2023",
      title: "Bourse d'excellence · UM6P, Maroc",
      body: [
        "J'ai reçu une bourse d'excellence de l'Université Mohammed VI Polytechnique. Elle est attribuée aux meilleurs étudiants selon leurs résultats au concours d'entrée, et complétée par une aide sur critères sociaux.",
      ],
      quote:
        "Une bourse est une mission : l'investissement d'une société dans une personne, dans l'espoir qu'il revienne, multiplié, à la communauté.",
    },
    {
      year: "2023 – 2025",
      title: "Master en intelligence collective · UM6P, Maroc",
      body: [
        "À la School of Collective Intelligence (SCI) à Rabat, j'ai suivi un master exigeant qui réunit science des données, théorie des organisations et facilitation, autour d'une question : comment les groupes pensent-ils et créent-ils ensemble ?",
      ],
    },
    {
      year: "2025 – aujourd'hui",
      title: "Bâtir, servir, s'enraciner",
      body: [
        "Aujourd'hui, ma vie traverse plusieurs cercles de service reliés entre eux. Comme Junior Program Officer à la SCI (UM6P), j'aide les étudiants à construire leur carrière et j'anime des programmes qui libèrent ce que les groupes peuvent accomplir ensemble.",
        "À l'Église Évangélique au Maroc à Rabat, je sers comme ancien et vice-président du Conseil presbytéral, et j'accompagne des équipes dans la foi. Et au-delà de toute institution, je marche aux côtés de personnes qui cherchent leur vocation et leur manière de diriger.",
      ],
    },
  ],
  nowEyebrow: "Le chapitre actuel",
  nowHeading: "Ce que je fais aujourd'hui",
  nowCards: [
    {
      title: "Junior Program Officer · SCI, UM6P",
      body: "À la School of Collective Intelligence, j'accompagne les étudiants dans leur carrière, leur recherche de stage, les événements et la vie de la communauté. J'aide aussi à faire vivre le premier master accrédité au monde en intelligence collective.",
    },
    {
      title: "Ancien · Vice-président du Conseil presbytéral",
      body: "À l'Église Évangélique au Maroc à Rabat, je sers comme ancien et enseignant, et comme vice-président du Conseil presbytéral, le conseil des anciens qui prend les décisions aux côtés des pasteurs. J'accompagne aussi les commissions d'intercession et de bibliothèque.",
    },
    {
      title: "Mentor",
      body: "Discrètement et fidèlement, je marche aux côtés de personnes qui s'interrogent sur la foi, la vocation, le leadership et l'identité, en offrant l'accompagnement que j'ai moi-même cherché autrefois.",
    },
  ],
  photos: [
    "Samuel Kobina Gyasi parlant au micro",
    "Samuel Kobina Gyasi sur scène en tenue traditionnelle",
    "Samuel Kobina Gyasi sur scène sous un éclairage coloré",
    "Samuel Kobina Gyasi au micro, une distinction exposée derrière lui",
  ],
  whyEyebrow: "Pourquoi je la partage",
  whyHeading: "Chaque histoire appartient à une histoire plus grande",
  whyLead:
    "L'Évangile de Matthieu ne s'ouvre pas sur un miracle, mais sur une généalogie : quarante-deux générations de personnes imparfaites, ordinaires et extraordinaires. Rahab l'étrangère au peuple, Ruth la Moabite, David le roi qui est tombé. Et à travers elles, le Messie est venu. Je partage mon histoire pour la même raison : les histoires personnelles comptent, les parcours brisés comptent, et aucune vie n'est trop petite pour s'inscrire dans l'éternité.",
  whyRef: "Matthieu 1",
  acts: [
    {
      label: "Mon histoire",
      title: "Pourquoi j'ai été appelé à ce travail",
      body: "Un fils de tailleur de Mpohor qui a trouvé dans les Écritures la première carte de sa vie. La foi de ma mère, la discipline de mon père, un badge de délégué à dix ans, une bourse d'un continent à l'autre : pas des détails, mais la formation de quelqu'un qui croit ce qu'il enseigne.",
    },
    {
      label: "Notre histoire",
      title: "Ce que nous partageons",
      body: "Vous n'avez peut-être pas grandi au Ghana ni traversé la Méditerranée pour étudier. Mais vous savez ce que c'est d'être façonné par plus grand que soi : la famille, la foi, l'épreuve, la grâce. C'est là que nos histoires se rejoignent.",
    },
    {
      label: "Ce moment",
      title: "Le défi devant nous",
      body: "Notre époque a besoin de personnes spirituellement enracinées et intellectuellement aiguisées, qui tiennent la Parole de Dieu d'une main et la complexité du monde de l'autre. Mon invitation est simple : que ce que Dieu a bâti en moi serve à ce qu'Il bâtit en vous.",
    },
  ],
  dbEyebrow: "La suite de mon histoire",
  ctaHeading: "Marchons ensemble",
  ctaBody:
    "Si quelque chose ici vous parle, j'aimerais vous lire. Suivez le journal, invitez-moi à intervenir, ou écrivez-moi simplement.",
  ctaJournal: "Lire le journal",
  ctaSpeak: "M'inviter à intervenir",
  ctaUpcoming: "Voir les prochains rendez-vous",
  ctaSpeakSubject: "Invitation à intervenir",
};

export const translations = { en, fr };
