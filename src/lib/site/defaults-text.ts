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
    languageSrLabel: "SR",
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

/** Serbian defaults for the same fields. */
export const SITE_TEXT_SR: SiteText = {
  general: {},
  footer: {
    tagline: "Vodiči kroz Sibir koji govore engleski i ruski.",
    intro:
      "Vodič kroz Sibir nastao iz ličnog iskustva: Bajkalsko jezero, Irkutsk, Altaj i Transsibirska železnica. Privatne ture i planovi puta po meri, uz lokalnog vodiča.",
    copyright: "© 2026 Siberia Guide. Sva prava zadržana.",
  },
  home: {
    heroEyebrow: "Sibir sa lokalnim vodičem",
    heroTitle: "Istražite Sibir sa lokalnim vodičem",
    heroDescription:
      "Zaleđeni Bajkal, altajska stepa, Transsibirska železnica — privatni planovi puta i ture na engleskom ili ruskom, uz podršku od planiranja do povratnog leta.",
    heroPrimaryCta: "Rezervišite vodiča",
    heroSecondaryCta: "Čitajte vodič kroz Sibir",
    highlight1: "Planovi puta po meri",
    highlight2: "Vodiči koji govore engleski i ruski",
    highlight3: "Podrška tokom celog putovanja",
    destinationsEyebrow: "Destinacije",
    destinationsTitle: "Najpopularnije destinacije",
    destinationsDescription: "Izaberite region i pročitajte praktične savete, planove puta i kako se tamo kretati.",
    latestEyebrow: "Vodič kroz Sibir",
    latestTitle: "Najnoviji saveti za putovanje",
    latestDescription: "Praktični sezonski saveti ljudi koji žive u Sibiru i vode ture.",
    guidesEyebrow: "Turistički vodiči",
    guidesTitle: "Ljudi sa kojima putujete",
    guidesDescription:
      "Svaki vodič godinama živi u Sibiru i dobro poznaje vreme, puteve i lokalnu kulturu.",
    guidesButton: "Upoznajte tim",
    whyEyebrow: "Zašto putovati sa nama",
    whyTitle: "Zašto putovati sa nama",
    why1Title: "Vodiči koji govore engleski i ruski",
    why1Text: "Naručivanje hrane, prijava u hotel, dogovor sa vozačem — uvek je uz vas neko ko može da pomogne.",
    why2Title: "Planovi puta po meri",
    why2Text: "Prilagođeni sezoni, vašem tempu i budžetu, uz izmene kada se vreme promeni.",
    why3Title: "Poznajemo Sibir u svako doba godine",
    why3Text: "Kada je led na Bajkalu dovoljno debeo, koji su putevi otvoreni i šta obući na −30 °C.",
    ctaEyebrow: "Počnite da planirate",
    ctaTitle: "Planirate putovanje u Sibir?",
    ctaDescription: "Javite nam datume i broj putnika, a mi ćemo vam u roku od 24 sata poslati predlog plana puta.",
    ctaButton: "Zatražite besplatan savet",
    destinationsButton: "Istražite",
    latestButton: "Svi članci",
  },
  blog: {
    eyebrow: "Vodič kroz Sibir",
    title: "Vodič kroz Sibir",
    description:
      "Praktični saveti za putovanje kroz Sibir: Bajkalsko jezero, Irkutsk, Oljhon, Altaj, Transsibirska železnica, vreme, vize, troškovi i primeri planova puta.",
    search: "Pretraži članke",
    ctaTitle: "Želite da istražite Sibir sa vodičem?",
    ctaText: "Pošaljite nam datume i broj putnika i u roku od 24 sata dobijate besplatan predlog plana puta.",
    relatedTitle: "Slični članci",
  },
  contact: {
    title: "Rezervišite vodiča u Sibiru",
    description:
      "Napišite gde želite da idete, kada i koliko vas putuje. Predložićemo plan puta, poslati ponudu za usluge vodiča i odgovoriti na vaša pitanja.",
    address: "Irkutsk, Rusija",
    hours: "09:00 - 21:00 (vreme u Irkutsku, UTC+8)",
  },
  ads: {},
  headerNav: {
    postsLabel: "Vodič kroz Sibir",
    destinationsLabel: "Destinacije",
    guidesLabel: "Naši vodiči",
    aboutLabel: "O nama",
    contactLabel: "Kontakt",
    languageEnLabel: "EN",
    languageSrLabel: "SR",
    loginLabel: "Prijavi se",
    bookLabel: "Rezervišite vodiča",
  },
  mobileNav: {
    homeLabel: "Početna",
    postsLabel: "Blog",
    aboutLabel: "O nama",
    contactLabel: "Kontakt",
    accountLabel: "Nalog",
  },
  guides: {
    eyebrow: "Turistički vodiči",
    title: "Upoznajte naše vodiče",
    description:
      "Lokalni vodiči koji žive i rade u Sibiru vode ture na engleskom i ruskom i brinu o vama od planiranja do povratnog leta.",
    contactTitle: "Putujte uz vodiča: {name}",
    whatsappButton: "Pišite na WhatsApp",
    telegramButton: "Pišite na Telegram",
    chatMessage: "Zdravo! Želim da putujem sa vodičem: {name}.",
    aboutTitle: "O vodiču",
    galleryTitle: "Na turama",
    experienceLabel: "Iskustvo",
    languagesLabel: "Jezici",
    regionsLabel: "Regioni",
    othersTitle: "Drugi vodiči",
    ctaTitle: "Isplanirajte putovanje uz vodiča: {name}",
    ctaText: "Javite nam datume, broj putnika i gde želite da idete. Odgovaramo u roku od 24 sata.",
  },
  seo: {
    siteName: "Siberia Guide",
    title: "Putovanje kroz Sibir sa lokalnim vodičem | Siberia Guide",
    description:
      "Vodič kroz Sibir i usluge privatnih vodiča: Bajkalsko jezero, Irkutsk, Oljhon, Altaj i Transsibirska železnica. Planovi puta po meri, besplatne konsultacije.",
    keywords:
      "putovanje u Sibir, Bajkalsko jezero tura, vodič Irkutsk, turistički vodič Rusija, ostrvo Oljhon, Altaj, Transsibirska železnica",
  },
};
