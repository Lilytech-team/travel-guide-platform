import type { SiteContents, SiteKey } from "./types";

/** Chữ của "texts" lấy từ từ điển, prompt AI không dịch. */
type SiteText = { [K in Exclude<SiteKey, "texts" | "ai">]: Partial<Record<keyof SiteContents[K], string>> };

/** English defaults for every human-language text field. */
export const SITE_TEXT_EN: SiteText = {
  general: {},
  footer: {
    tagline: "English- and Russian-speaking guides in Siberia.",
    intro:
      "A Siberia travel guide written from real experience: Lake Baikal, Irkutsk, Altai and the Trans-Siberian. Private tours and custom itineraries with a local guide.",
    copyright: "© 2026 Siberia Guide. All rights reserved.",
  },
  home: {
    heroEyebrow: "Siberia with a local guide",
    heroTitle: "Explore Siberia with a local guide",
    heroDescription:
      "Frozen Lake Baikal, the Altai steppe, the Trans-Siberian railway — private itineraries and guided tours in English or Russian, with support from planning to your flight home.",
    heroPrimaryCta: "Book a guide",
    heroSecondaryCta: "Read the travel guide",
    highlight1: "Tailor-made itineraries",
    highlight2: "English- and Russian-speaking guides",
    highlight3: "Support throughout your trip",
    destinationsEyebrow: "Destinations",
    destinationsTitle: "Top destinations",
    destinationsDescription: "Pick a region to read practical tips, itineraries and how to get around.",
    latestEyebrow: "Travel guide",
    latestTitle: "Latest travel tips",
    latestDescription: "Hands-on, seasonal advice from people who live and guide in Siberia.",
    guidesEyebrow: "Tour guides",
    guidesTitle: "The people you travel with",
    guidesDescription:
      "Every guide has lived in Siberia for years and knows the weather, the roads and the local culture.",
    guidesButton: "Meet the team",
    whyEyebrow: "Why travel with us",
    whyTitle: "Why travel with us",
    why1Title: "English- and Russian-speaking guides",
    why1Text: "Ordering food, checking in, dealing with drivers — someone always has your back.",
    why2Title: "Tailor-made itineraries",
    why2Text: "Planned around the season, your pace and budget, and adjusted when the weather changes.",
    why3Title: "We know Siberia's seasons",
    why3Text: "When Baikal ice is thick enough, which roads are open, and what to wear at −30°C.",
    ctaEyebrow: "Start planning",
    ctaTitle: "Planning a trip to Siberia?",
    ctaDescription: "Tell us your dates and group size and we will send a suggested itinerary within 24 hours.",
    ctaButton: "Get free advice",
    destinationsButton: "Explore",
    latestButton: "View all articles",
  },
  blog: {
    eyebrow: "Travel guide",
    title: "Siberia travel guide",
    description:
      "Practical Siberia travel tips: Lake Baikal, Irkutsk, Olkhon, Altai, the Trans-Siberian railway, weather, visas, costs and sample itineraries.",
    search: "Search articles",
    ctaTitle: "Want to explore Siberia with a guide?",
    ctaText: "Send us your dates and group size and get a free suggested itinerary within 24 hours.",
    relatedTitle: "Related articles",
  },
  contact: {
    title: "Book a guide in Siberia",
    description:
      "Tell us where you want to go, when, and how many people are travelling. We will suggest an itinerary, quote our guiding services and answer your questions.",
    address: "Irkutsk, Russia",
    hours: "09:00 - 21:00 (Irkutsk time, UTC+8)",
  },
  ads: {},
  headerNav: {
    postsLabel: "Travel guide",
    destinationsLabel: "Destinations",
    guidesLabel: "Our guides",
    aboutLabel: "About",
    contactLabel: "Contact",
    languageEnLabel: "EN",
    languageRuLabel: "RU",
    loginLabel: "Log in",
    bookLabel: "Book a guide",
  },
  mobileNav: {
    homeLabel: "Home",
    postsLabel: "Blog",
    aboutLabel: "About",
    contactLabel: "Contact",
    accountLabel: "Account",
  },
  guides: {
    eyebrow: "Tour guides",
    title: "Meet our guides",
    description:
      "Local guides who live and work in Siberia, leading tours in English and Russian and looking after you from planning to your flight home.",
    contactTitle: "Travel with {name}",
    whatsappButton: "Chat on WhatsApp",
    telegramButton: "Chat on Telegram",
    chatMessage: "Hello! I would like to travel with {name}.",
    aboutTitle: "About",
    galleryTitle: "On tour",
    experienceLabel: "Experience",
    languagesLabel: "Languages",
    regionsLabel: "Regions",
    othersTitle: "Other guides",
    ctaTitle: "Plan your trip with {name}",
    ctaText: "Tell us your dates, group size and where you want to go. We reply within 24 hours.",
  },
  seo: {
    siteName: "Siberia Guide",
    title: "Siberia travel with a local guide | Siberia Guide",
    description:
      "Siberia travel guide and private guiding services: Lake Baikal, Irkutsk, Olkhon, Altai and the Trans-Siberian railway. Custom itineraries, free consultation.",
    keywords:
      "Siberia travel, Lake Baikal tour, Irkutsk guide, English-speaking guide Russia, Olkhon island, Altai, Trans-Siberian railway",
  },
};

/** Russian defaults for the same fields. */
export const SITE_TEXT_RU: SiteText = {
  general: {},
  footer: {
    tagline: "Англо- и русскоговорящие гиды в Сибири.",
    intro:
      "Путеводитель по Сибири, написанный на основе личного опыта: Байкал, Иркутск, Алтай и Транссибирская магистраль. Индивидуальные туры и маршруты под ваш запрос с местным гидом.",
    copyright: "© 2026 Siberia Guide. Все права защищены.",
  },
  home: {
    heroEyebrow: "Сибирь с местным гидом",
    heroTitle: "Откройте Сибирь с местным гидом",
    heroDescription:
      "Замёрзший Байкал, алтайские степи, Транссибирская магистраль — индивидуальные маршруты и туры на английском или русском языке, поддержка от планирования до обратного рейса.",
    heroPrimaryCta: "Заказать гида",
    heroSecondaryCta: "Читать путеводитель",
    highlight1: "Маршруты под ваш запрос",
    highlight2: "Англо- и русскоговорящие гиды",
    highlight3: "Поддержка на протяжении всей поездки",
    destinationsEyebrow: "Направления",
    destinationsTitle: "Популярные направления",
    destinationsDescription: "Выберите регион, чтобы узнать практические советы, маршруты и как добраться.",
    latestEyebrow: "Путеводитель",
    latestTitle: "Свежие советы путешественникам",
    latestDescription: "Практические сезонные советы от тех, кто живёт и водит туры в Сибири.",
    guidesEyebrow: "Гиды",
    guidesTitle: "Люди, с которыми вы поедете",
    guidesDescription:
      "Каждый гид живёт в Сибири уже много лет и хорошо знает погоду, дороги и местную культуру.",
    guidesButton: "Познакомиться с командой",
    whyEyebrow: "Почему путешествовать с нами",
    whyTitle: "Почему путешествовать с нами",
    why1Title: "Англо- и русскоговорящие гиды",
    why1Text: "Заказать еду, заселиться в отель, договориться с водителем — рядом всегда есть человек, который поможет.",
    why2Title: "Маршруты под ваш запрос",
    why2Text: "Планируем с учётом сезона, вашего темпа и бюджета и гибко меняем программу, если меняется погода.",
    why3Title: "Мы знаем Сибирь в любое время года",
    why3Text: "Когда лёд на Байкале достаточно толстый, какие дороги открыты и что надеть при −30°C.",
    ctaEyebrow: "Начните планировать",
    ctaTitle: "Планируете поездку в Сибирь?",
    ctaDescription: "Сообщите примерные даты и число участников, и в течение 24 часов мы пришлём предложение по маршруту.",
    ctaButton: "Получить бесплатную консультацию",
    destinationsButton: "Узнать больше",
    latestButton: "Все статьи",
  },
  blog: {
    eyebrow: "Путеводитель",
    title: "Путеводитель по Сибири",
    description:
      "Практические советы по путешествиям в Сибири: Байкал, Иркутск, Ольхон, Алтай, Транссибирская магистраль, погода, визы, расходы и примерные маршруты.",
    search: "Поиск статей",
    ctaTitle: "Хотите увидеть Сибирь с гидом?",
    ctaText: "Пришлите даты и размер группы, и в течение 24 часов мы бесплатно предложим маршрут.",
    relatedTitle: "Похожие статьи",
  },
  contact: {
    title: "Закажите гида в Сибири",
    description:
      "Расскажите, куда и когда вы хотите поехать и сколько вас человек. Мы предложим маршрут, назовём стоимость услуг гида и ответим на все вопросы.",
    address: "Иркутск, Россия",
    hours: "09:00 - 21:00 (иркутское время, UTC+8)",
  },
  ads: {},
  headerNav: {
    postsLabel: "Путеводитель",
    destinationsLabel: "Направления",
    guidesLabel: "Наши гиды",
    aboutLabel: "О нас",
    contactLabel: "Контакты",
    languageEnLabel: "EN",
    languageRuLabel: "RU",
    loginLabel: "Войти",
    bookLabel: "Заказать гида",
  },
  mobileNav: {
    homeLabel: "Главная",
    postsLabel: "Блог",
    aboutLabel: "О нас",
    contactLabel: "Контакты",
    accountLabel: "Аккаунт",
  },
  guides: {
    eyebrow: "Гиды",
    title: "Познакомьтесь с нашими гидами",
    description:
      "Местные гиды, которые живут и работают в Сибири, проводят туры на английском и русском языках и заботятся о вас от планирования поездки до обратного рейса.",
    contactTitle: "Поехать с гидом: {name}",
    whatsappButton: "Написать в WhatsApp",
    telegramButton: "Написать в Telegram",
    chatMessage: "Здравствуйте! Хочу поехать с гидом: {name}.",
    aboutTitle: "О гиде",
    galleryTitle: "В поездках",
    experienceLabel: "Опыт",
    languagesLabel: "Языки",
    regionsLabel: "Регионы",
    othersTitle: "Другие гиды",
    ctaTitle: "Спланируйте поездку с гидом {name}",
    ctaText: "Расскажите о датах, размере группы и о том, куда хотите поехать. Мы отвечаем в течение 24 часов.",
  },
  seo: {
    siteName: "Siberia Guide",
    title: "Путешествия по Сибири с местным гидом | Siberia Guide",
    description:
      "Путеводитель по Сибири и услуги частного гида: Байкал, Иркутск, Ольхон, Алтай, Транссибирская магистраль. Индивидуальные маршруты, бесплатная консультация.",
    keywords:
      "Байкал тур, гид Иркутск, Ольхон, Алтай, Транссибирская магистраль, путешествие по Сибири, частный гид по Сибири",
  },
};
