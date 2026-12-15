/*
 * Hướng dẫn của Chat AI: AI được nói về gì, và trả lời thế nào khi khách hỏi
 * ngoài phạm vi. Dùng chung cho form quản trị và máy chủ.
 */

export type ChatGuide = {
  /** Thông tin về website mà AI được dùng */
  guide: string;
  /** Ý chính của câu từ chối câu hỏi ngoài phạm vi, AI diễn đạt lại bằng lời của mình */
  fallback: string;
};

export const MAX_CHAT_GUIDE = 20000;
export const MAX_CHAT_FALLBACK = 500;

export const DEFAULT_CHAT_GUIDE: ChatGuide = {
  guide: `{brand} is a private guiding service in Siberia (Russia) with English- and Russian-speaking local guides, plus a travel guide website about the region.

On {brand}, visitors can:
- Read practical guides and first-hand tips about Siberian destinations: Lake Baikal, Irkutsk, Listvyanka, Olkhon Island, Altai, Novosibirsk, Krasnoyarsk, the Trans-Siberian railway…
- Learn about the travel seasons (frozen winter, summer), weather, clothing, food, getting around and visa formalities.
- Book a private English- or Russian-speaking guide, get help planning an itinerary, and get support during the trip.

So a guide can get in touch, visitors share: planned dates, group size, places they want to see and any special wishes (photography, winter activities, travelling with children…). They can also send a request through the Contact page.

{brand} does not sell flights or apply for visas on the visitor's behalf. Prices and itineraries are quoted and confirmed by the guide for each trip. Visa and entry rules, ticket prices and train timetables can change; visitors should check official sources before travelling.`,
  fallback:
    "Sorry, I can only help with questions about travelling in Siberia and the guiding services of {brand}. Are you thinking of Baikal, Altai or somewhere else in Siberia?",
};
