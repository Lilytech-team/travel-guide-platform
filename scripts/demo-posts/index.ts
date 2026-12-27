import { PART_1 } from "./part-1";
import { PART_2 } from "./part-2";
import { PART_3 } from "./part-3";
import { PART_4 } from "./part-4";

export * from "./types";

/** 36 bài demo song ngữ Anh – Serbia. */
export const DEMO_POSTS = [...PART_1, ...PART_2, ...PART_3, ...PART_4];

/**
 * Chuyên mục demo: tiếng Anh là bản chính, tiếng Serbia là bản dịch.
 * `legacyId` là id/slug tiếng Việt cũ, để chạy lại seed chuyển bài sang chuyên mục mới.
 */
export const DEMO_CATEGORIES = [
  {
    slug: "lake-baikal",
    legacyId: "ho-baikal",
    name: "Lake Baikal",
    description:
      "Seasonal Lake Baikal travel tips: blue ice in February–March, summer on Olkhon Island, getting there from Irkutsk, where to stay and must-see spots.",
    sr: {
      name: "Bajkalsko jezero",
      description:
        "Saveti za put na Bajkal u svako doba godine: plavi led u februaru i martu, leto na ostrvu Oljhon, kako stići iz Irkutska, gde odsesti i šta obavezno videti.",
    },
  },
  {
    slug: "irkutsk",
    legacyId: "irkutsk",
    name: "Irkutsk",
    description:
      "Irkutsk, the gateway to Lake Baikal: airport transfers, the old town, where to eat and stay, and a 1–2 day itinerary before heading to the lake.",
    sr: {
      name: "Irkutsk",
      description:
        "Irkutsk, kapija Bajkala: prevoz sa aerodroma, stari grad, gde jesti i odsesti i plan za 1–2 dana pre odlaska na jezero.",
    },
  },
  {
    slug: "altai",
    legacyId: "altai",
    name: "Altai",
    description:
      "The Altai Mountains, valleys, alpine lakes and the Chuysky Trakt: best time to go, suggested routes and tips for long road trips.",
    sr: {
      name: "Altaj",
      description:
        "Planine Altaja, doline, planinska jezera i Čujski trakt: najbolje vreme za put, predlozi ruta i saveti za duga putovanja kolima.",
    },
  },
  {
    slug: "trans-siberian-railway",
    legacyId: "tau-xuyen-siberia",
    name: "Trans-Siberian Railway",
    description:
      "Riding the Trans-Siberian: choosing a route and class, booking tickets, life on board and the stops worth getting off for.",
    sr: {
      name: "Transsibirska železnica",
      description:
        "Putovanje Transsibirskom železnicom: izbor rute i klase, kupovina karata, život u vozu i stanice na kojima vredi sići.",
    },
  },
  {
    slug: "travel-tips",
    legacyId: "kinh-nghiem",
    name: "Siberia travel tips",
    description: "What to know before you go: monthly weather, winter clothing, visas, money and payments, SIM cards and safety.",
    sr: {
      name: "Saveti za putovanje",
      description:
        "Šta treba znati pre polaska: vreme po mesecima, zimska odeća, vize, novac i plaćanje, SIM kartice i bezbednost.",
    },
  },
  {
    slug: "itineraries",
    legacyId: "lich-trinh",
    name: "Sample itineraries",
    description: "Tried-and-tested 4–14 day Siberia itineraries with backup plans for bad weather.",
    sr: {
      name: "Gotovi planovi puta",
      description:
        "Provereni planovi puta kroz Sibir za 4–14 dana, sa rezervnim rešenjima za loše vreme.",
    },
  },
] as const;
