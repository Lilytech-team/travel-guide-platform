import { PART_1 } from "./part-1";
import { PART_2 } from "./part-2";
import { PART_3 } from "./part-3";
import { PART_4 } from "./part-4";

export * from "./types";

/** 36 bài demo song ngữ Anh – Nga. */
export const DEMO_POSTS = [...PART_1, ...PART_2, ...PART_3, ...PART_4];

/**
 * Chuyên mục demo: tiếng Anh là bản chính, tiếng Nga là bản dịch.
 * `legacyId` là id/slug tiếng Việt cũ, để chạy lại seed chuyển bài sang chuyên mục mới.
 */
export const DEMO_CATEGORIES = [
  {
    slug: "lake-baikal",
    legacyId: "ho-baikal",
    name: "Lake Baikal",
    description:
      "Seasonal Lake Baikal travel tips: blue ice in February–March, summer on Olkhon Island, getting there from Irkutsk, where to stay and must-see spots.",
    ru: {
      name: "Озеро Байкал",
      description:
        "Советы по путешествию на Байкал в любой сезон: голубой лёд в феврале–марте, лето на Ольхоне, как добраться из Иркутска, где остановиться и что обязательно увидеть.",
    },
  },
  {
    slug: "irkutsk",
    legacyId: "irkutsk",
    name: "Irkutsk",
    description:
      "Irkutsk, the gateway to Lake Baikal: airport transfers, the old town, where to eat and stay, and a 1–2 day itinerary before heading to the lake.",
    ru: {
      name: "Иркутск",
      description:
        "Иркутск — ворота Байкала: как добраться из аэропорта, старый город, где поесть и остановиться, маршрут на 1–2 дня перед поездкой на озеро.",
    },
  },
  {
    slug: "altai",
    legacyId: "altai",
    name: "Altai",
    description:
      "The Altai Mountains, valleys, alpine lakes and the Chuysky Trakt: best time to go, suggested routes and tips for long road trips.",
    ru: {
      name: "Алтай",
      description:
        "Горы Алтая, долины, горные озёра и Чуйский тракт: лучшее время для поездки, маршруты и советы для долгих автопутешествий.",
    },
  },
  {
    slug: "trans-siberian-railway",
    legacyId: "tau-xuyen-siberia",
    name: "Trans-Siberian Railway",
    description:
      "Riding the Trans-Siberian: choosing a route and class, booking tickets, life on board and the stops worth getting off for.",
    ru: {
      name: "Транссибирская магистраль",
      description:
        "Путешествие по Транссибу: выбор маршрута и класса вагона, покупка билетов, жизнь в поезде и остановки, ради которых стоит сойти.",
    },
  },
  {
    slug: "travel-tips",
    legacyId: "kinh-nghiem",
    name: "Siberia travel tips",
    description: "What to know before you go: monthly weather, winter clothing, visas, money and payments, SIM cards and safety.",
    ru: {
      name: "Советы путешественникам",
      description:
        "Что нужно знать перед поездкой: погода по месяцам, зимняя одежда, визы, деньги и оплата, SIM-карты и безопасность.",
    },
  },
  {
    slug: "itineraries",
    legacyId: "lich-trinh",
    name: "Sample itineraries",
    description: "Tried-and-tested 4–14 day Siberia itineraries with backup plans for bad weather.",
    ru: {
      name: "Готовые маршруты",
      description: "Проверенные маршруты по Сибири на 4–14 дней с запасными вариантами на случай плохой погоды.",
    },
  },
] as const;
