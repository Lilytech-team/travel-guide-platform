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
    heroTitle: "Explore Siberia with a local guide",
    heroDescription:
      "Frozen Lake Baikal, the Altai steppe, the Trans-Siberian railway — private itineraries and guided tours in English or Russian, with support from planning to your flight home.",
    heroPrimaryCta: "Book a guide",
    heroSecondaryCta: "Read the travel guide",
    destinationsTitle: "Top destinations",
    destinationsDescription: "Pick a region to read practical tips, itineraries and how to get around.",
    latestTitle: "Latest travel tips",
    latestDescription: "Hands-on, seasonal advice from people who live and guide in Siberia.",
    whyTitle: "Why travel with us",
    why1Title: "English- and Russian-speaking guides",
    why1Text: "Ordering food, checking in, dealing with drivers — someone always has your back.",
    why2Title: "Tailor-made itineraries",
    why2Text: "Planned around the season, your pace and budget, and adjusted when the weather changes.",
    why3Title: "We know Siberia's seasons",
    why3Text: "When Baikal ice is thick enough, which roads are open, and what to wear at −30°C.",
    ctaTitle: "Planning a trip to Siberia?",
    ctaDescription: "Tell us your dates and group size and we will send a suggested itinerary within 24 hours.",
    ctaButton: "Get free advice",
  },
  blog: {
    title: "Siberia travel guide",
    description:
      "Practical Siberia travel tips: Lake Baikal, Irkutsk, Olkhon, Altai, the Trans-Siberian railway, weather, visas, costs and sample itineraries.",
    search: "Search articles",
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
    ctaLabel: "Book a guide",
  },
  mobileNav: {
    homeLabel: "Home",
    postsLabel: "Blog",
    aboutLabel: "About",
    contactLabel: "Contact",
    accountLabel: "Account",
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
    heroTitle: "Откройте Сибирь с местным гидом",
    heroDescription:
      "Замёрзший Байкал, алтайские степи, Транссибирская магистраль — индивидуальные маршруты и туры на английском или русском языке, поддержка от планирования до обратного рейса.",
    heroPrimaryCta: "Заказать гида",
    heroSecondaryCta: "Читать путеводитель",
    destinationsTitle: "Популярные направления",
    destinationsDescription: "Выберите регион, чтобы узнать практические советы, маршруты и как добраться.",
    latestTitle: "Свежие советы путешественникам",
    latestDescription: "Практические сезонные советы от тех, кто живёт и водит туры в Сибири.",
    whyTitle: "Почему путешествовать с нами",
    why1Title: "Англо- и русскоговорящие гиды",
    why1Text: "Заказать еду, заселиться в отель, договориться с водителем — рядом всегда есть человек, который поможет.",
    why2Title: "Маршруты под ваш запрос",
    why2Text: "Планируем с учётом сезона, вашего темпа и бюджета и гибко меняем программу, если меняется погода.",
    why3Title: "Мы знаем Сибирь в любое время года",
    why3Text: "Когда лёд на Байкале достаточно толстый, какие дороги открыты и что надеть при −30°C.",
    ctaTitle: "Планируете поездку в Сибирь?",
    ctaDescription: "Сообщите примерные даты и число участников, и в течение 24 часов мы пришлём предложение по маршруту.",
    ctaButton: "Получить бесплатную консультацию",
  },
  blog: {
    title: "Путеводитель по Сибири",
    description:
      "Практические советы по путешествиям в Сибири: Байкал, Иркутск, Ольхон, Алтай, Транссибирская магистраль, погода, визы, расходы и примерные маршруты.",
    search: "Поиск статей",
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
    ctaLabel: "Заказать гида",
  },
  mobileNav: {
    homeLabel: "Главная",
    postsLabel: "Блог",
    aboutLabel: "О нас",
    contactLabel: "Контакты",
    accountLabel: "Аккаунт",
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
