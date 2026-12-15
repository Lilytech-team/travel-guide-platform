import { sec, type DemoPost } from "./types";

export const PART_1: DemoPost[] = [
  // ───────────────────────────── LAKE BAIKAL ─────────────────────────────
  {
    slug: "lake-baikal-blue-ice-guide",
    photoKey: "kinh-nghiem-ngam-bang-xanh-ho-baikal",
    category: "lake-baikal",
    daysAgo: 12,
    status: "published",
    views: 8420,
    en: {
      title: "Lake Baikal Blue Ice: A Complete Guide for February–March",
      excerpt: "Lake Baikal's blue ice is at its best from mid-February to mid-March. Here is when and where to go, and how to stay safe on the frozen lake.",
      coverAlt: "Clear blue ice on Lake Baikal with long cracks glistening in the sun",
      sections: [
        sec("Why is Baikal's ice blue?", [
          "Lake Baikal is famous for its exceptionally clear water, so when it freezes the ice is almost free of impurities. Light travelling through the thick ice loses its red tones, leaving that signature turquoise. Strong winds sweep the snow away, exposing bare ice that shines like glass.",
          "Long cracks, layers of frozen bubbles and ice slabs piled up along the shore create a landscape that is hard to match anywhere else. For many visitors, it is the first time standing on a frozen lake as vast as a sea.",
        ]),
        sec("The best time to see the blue ice", [
          "The ice is usually thickest and clearest from mid-February to mid-March. January is bitterly cold and the surface may still be covered in snow, while by late March the ice starts to weaken in some areas.",
          "Conditions vary from year to year, so keep your plans flexible and ask your guide about the actual ice before you travel. Sunny, calm days bring out the deepest colours for photos.",
        ], [
          "Mid-February to mid-March: thick, clear ice and plenty of sunshine",
          "January: very cold, ice may still be under snow",
          "Late March: ice safety must be checked carefully",
        ]),
        sec("Top spots for blue ice", [
          "The area around Olkhon Island, especially the Maloye More strait, is known for clear ice and ice caves beneath the coastal cliffs. Closer to Irkutsk, Listvyanka is a convenient choice if you are short on time.",
          "Olkhon feels wild and offers more unusual scenery, while Listvyanka is easier to reach and has more services. Agree on the exact route with a local guide, who knows which stretches of ice are safe that week.",
        ], [
          "Olkhon Island and the Maloye More strait",
          "Cape Khoboy at the northern tip of Olkhon",
          "Listvyanka, near Irkutsk",
          "Ice caves under the shoreline cliffs",
        ]),
        sec("Staying safe on the ice", [
          "Even when the ice is many tens of centimetres thick, there can be open cracks and thin patches caused by underwater currents. Never drive or walk far onto the lake without someone local.",
          "Shoes with ice spikes help you move confidently and avoid falls. Travelling in a group with an English- or Russian-speaking guide means you understand every safety instruction and can simply enjoy the view.",
        ], [
          "Always follow routes recommended by locals",
          "Wear spiked boots or strap-on ice grips",
          "Keep your phone in an inner pocket so the cold does not drain the battery",
        ]),
      ],
    },
    ru: {
      title: "Голубой лёд Байкала: полное руководство на февраль–март",
      excerpt: "Голубой лёд Байкала прекраснее всего с середины февраля до середины марта. Когда и куда ехать и как вести себя безопасно на замёрзшем озере.",
      coverAlt: "Прозрачный голубой лёд Байкала с длинными трещинами, сверкающими на солнце",
      sections: [
        sec("Почему лёд Байкала голубой?", [
          "Байкал славится исключительно прозрачной водой, поэтому при замерзании лёд почти не содержит примесей. Свет, проходя сквозь толстый лёд, теряет красные тона, и остаётся характерный бирюзовый оттенок. Сильные ветры сметают снег, обнажая голый лёд, который блестит как стекло.",
          "Длинные трещины, слои замёрзших пузырьков и ледяные глыбы, нагромождённые вдоль берега, создают пейзаж, которому трудно найти равных. Для многих путешественников это первый случай, когда они стоят на замёрзшем озере, широком, как море.",
        ]),
        sec("Лучшее время для голубого льда", [
          "Лёд обычно толще и прозрачнее всего с середины февраля до середины марта. В январе очень холодно, и поверхность ещё может быть покрыта снегом, а к концу марта лёд в некоторых местах начинает слабеть.",
          "Условия меняются из года в год, поэтому планируйте поездку гибко и заранее узнавайте у гида о реальном состоянии льда. В солнечные безветренные дни цвета для фотографий получаются самыми глубокими.",
        ], [
          "Середина февраля – середина марта: толстый прозрачный лёд и много солнечных дней",
          "Январь: очень холодно, лёд может быть ещё под снегом",
          "Конец марта: безопасность льда необходимо тщательно проверять",
        ]),
        sec("Лучшие места для голубого льда", [
          "Район острова Ольхон, особенно пролив Малое Море, известен прозрачным льдом и ледяными пещерами под прибрежными скалами. Ближе к Иркутску удобным вариантом станет Листвянка, если времени у вас немного.",
          "Ольхон выглядит более диким и предлагает необычные пейзажи, а до Листвянки проще добраться, и там больше сервиса. Точный маршрут стоит согласовать с местным гидом, который знает, какие участки льда безопасны именно на этой неделе.",
        ], [
          "Остров Ольхон и пролив Малое Море",
          "Мыс Хобой на севере Ольхона",
          "Листвянка недалеко от Иркутска",
          "Ледяные пещеры под прибрежными скалами",
        ]),
        sec("Безопасность на льду", [
          "Даже если толщина льда составляет десятки сантиметров, на нём могут встречаться открытые трещины и тонкие участки из-за подводных течений. Никогда не ездите и не уходите далеко на озеро без местного сопровождающего.",
          "Обувь с шипами помогает уверенно двигаться и не падать. Поездка в группе с англо- или русскоязычным гидом позволяет понять каждое указание по безопасности и просто наслаждаться видами.",
        ], [
          "Всегда следуйте маршрутам, рекомендованным местными жителями",
          "Надевайте ботинки с шипами или съёмные ледоходы",
          "Держите телефон во внутреннем кармане, чтобы батарея не разряжалась от холода",
        ]),
      ],
    },
  },
  {
    slug: "olkhon-island-and-shaman-rock",
    photoKey: "dao-olkhon-va-mom-da-shaman-ho-baikal",
    category: "lake-baikal",
    daysAgo: 35,
    status: "published",
    views: 6150,
    en: {
      title: "Olkhon Island and Shaman Rock: The Sacred Heart of Lake Baikal",
      excerpt: "Olkhon is the largest island on Lake Baikal and home to the sacred Shaman Rock. How to get there, where to stay and what to respect.",
      coverAlt: "Twin-peaked Shaman Rock rising from Lake Baikal near Khuzhir village on Olkhon",
      sections: [
        sec("Olkhon – Baikal's largest island", [
          "Olkhon lies off Baikal's western shore and is the largest island on the lake, mixing steppe, pine forest, sand dunes and cliffs. Its dry, sunny climate makes it feel quite different from the rest of the region.",
          "Khuzhir is the island's main village, with guesthouses, cafés and most tour departures. Roads are mostly dirt tracks, so visitors usually get around in off-road vans with local drivers.",
        ]),
        sec("Shaman Rock and Buryat culture", [
          "Shaman Rock, or Shamanka, is a twin-peaked rock jutting into the lake right next to Khuzhir. It is one of the most sacred places for the Buryat people and for the indigenous beliefs around Baikal.",
          "You will see wooden posts wrapped in colourful ribbons called serge, which represent prayers. Keep your voice low, do not climb the rock, and do not tie or remove ribbons unless you understand what they mean.",
        ], [
          "Do not climb the sacred rock",
          "Leave no litter and no objects behind",
          "Ask before photographing rituals or local people",
        ]),
        sec("The northern tour and Cape Khoboy", [
          "The northern Olkhon tour takes most of a day, stopping at sheer cliffs, beaches and high viewpoints over the lake. It ends at Cape Khoboy, where the water stretches to the horizon.",
          "Lunch is usually fish soup cooked outdoors, simple but warming. In winter the same route can lead to blue ice and ice caves when conditions allow.",
        ], [
          "Cape Khoboy at the island's northern tip",
          "The Three Brothers cliffs",
          "Dunes and pine forest along the shore",
        ]),
        sec("Where to stay and how to get there", [
          "From Irkutsk it is a drive of several hours, then a ferry in summer or an ice road in mid-winter. During the shoulder weeks, when the ice is forming or melting, access to the island can be limited.",
          "Stay at least two nights so you are not rushed and can watch the sunset at Shamanka. Check ferry schedules, ice-road conditions and accommodation with your guide shortly before you go.",
        ]),
      ],
    },
    ru: {
      title: "Остров Ольхон и скала Шаманка: священное сердце Байкала",
      excerpt: "Ольхон – самый большой остров на Байкале, где находится священная скала Шаманка. Как добраться, где остановиться и что необходимо уважать.",
      coverAlt: "Двуглавая скала Шаманка, поднимающаяся из вод Байкала возле посёлка Хужир на Ольхоне",
      sections: [
        sec("Ольхон – самый большой остров Байкала", [
          "Ольхон расположен у западного берега Байкала и является крупнейшим островом озера: здесь сочетаются степи, сосновые леса, песчаные дюны и скалы. Сухой и солнечный климат делает его непохожим на остальную часть региона.",
          "Хужир – главный посёлок острова, с гостевыми домами, кафе и точками отправления большинства экскурсий. Дороги в основном грунтовые, поэтому путешественники обычно передвигаются на внедорожных микроавтобусах с местными водителями.",
        ]),
        sec("Скала Шаманка и культура бурят", [
          "Скала Шаманка – двуглавая скала, вдающаяся в озеро прямо рядом с Хужиром. Это одно из самых священных мест для бурят и для коренных верований Прибайкалья.",
          "Вы увидите деревянные столбы, увитые разноцветными лентами, которые называются сэргэ и символизируют молитвы. Говорите тихо, не поднимайтесь на скалу и не завязывайте и не снимайте ленты, если не понимаете их значения.",
        ], [
          "Не взбирайтесь на священную скалу",
          "Не оставляйте мусор и посторонние предметы",
          "Спрашивайте разрешения, прежде чем фотографировать обряды или местных жителей",
        ]),
        sec("Поездка на север острова и мыс Хобой", [
          "Поездка на север Ольхона занимает почти целый день с остановками у отвесных скал, на пляжах и на высоких смотровых площадках над озером. Конечная точка – мыс Хобой, откуда водная гладь простирается до горизонта.",
          "На обед обычно подают уху, приготовленную на открытом воздухе: просто, но согревает. Зимой по этому же маршруту можно увидеть голубой лёд и ледяные пещеры, если позволяют условия.",
        ], [
          "Мыс Хобой на северной оконечности острова",
          "Скалы Три Брата",
          "Дюны и сосновый лес вдоль берега",
        ]),
        sec("Где остановиться и как добраться", [
          "От Иркутска нужно несколько часов ехать на машине, затем летом переправляться на пароме, а в разгар зимы ехать по ледовой переправе. В межсезонье, когда лёд только встаёт или тает, доступ на остров может быть ограничен.",
          "Остановитесь как минимум на две ночи, чтобы не спешить и успеть увидеть закат у Шаманки. Расписание парома, состояние ледовой переправы и размещение лучше уточнить у гида незадолго до поездки.",
        ]),
      ],
    },
  },
  {
    slug: "listvyanka-baikal-village-near-irkutsk",
    photoKey: "listvyanka-thi-tran-ben-ho-baikal",
    category: "lake-baikal",
    daysAgo: 58,
    status: "published",
    views: 3980,
    en: {
      title: "Listvyanka: The Closest Lake Baikal Village to Irkutsk",
      excerpt: "About an hour's drive from Irkutsk, Listvyanka is the easiest way to reach Lake Baikal. What to see, what to eat and how to get there.",
      coverAlt: "Summer shoreline at Listvyanka with wooden houses and pine-covered hills",
      sections: [
        sec("Why visit Listvyanka?", [
          "Listvyanka sits near the point where the Angara River flows out of Lake Baikal, around 70 km from Irkutsk. It is ideal if you only have a day or want a first look at the lake before heading to Olkhon.",
          "The small village stretches along the shore, with wooden houses, a fish market and trails up into the hills. It gets busier than other spots, but early mornings are still wonderfully quiet.",
        ]),
        sec("Main sights", [
          "The Baikal Museum introduces the lake's unique ecosystem, including the nerpa, a freshwater seal found only in Baikal. From there, take the chairlift or hike up to Chersky Stone for a panoramic view of where the Angara begins.",
          "The small wooden St. Nicholas Church and the fish market are also worth a stop. In summer you can take a boat along the shore; in winter you can walk on the ice near the bank once it is safe.",
        ], [
          "Baikal Museum and nerpa seals",
          "Chersky Stone viewpoint",
          "St. Nicholas wooden church",
          "Smoked omul at the fish market",
        ]),
        sec("What to eat", [
          "The must-try dish is omul, a fish endemic to Baikal, sold hot- or cold-smoked. Pick one up at the market and add black bread and hot tea for a light meal.",
          "Lakeside cafés serve fish soup, pelmeni dumplings and familiar Russian dishes. If smoked fish feels too salty, ask your guide to suggest something milder.",
        ]),
        sec("Getting there and when to go", [
          "From Irkutsk you can go by bus, taxi or private tour car, stopping at the Taltsy museum on the way. In summer there may also be hydrofoils on the Angara, depending on the year.",
          "Summer suits hiking and blue-water views, while winter brings ice and snowy scenery. Check current transport schedules with your guide before you set off.",
        ], [
          "A day trip from Irkutsk",
          "Combine it with the Taltsy museum",
          "Stay a night to watch sunrise over the lake",
        ]),
      ],
    },
    ru: {
      title: "Листвянка: посёлок на Байкале, ближайший к Иркутску",
      excerpt: "Примерно в часе езды от Иркутска находится Листвянка – самый простой способ добраться до Байкала. Что посмотреть, что попробовать и как добраться.",
      coverAlt: "Летний берег в Листвянке с деревянными домами и покрытыми сосновым лесом холмами",
      sections: [
        sec("Почему стоит заглянуть в Листвянку?", [
          "Листвянка расположена недалеко от места, где Ангара вытекает из Байкала, примерно в 70 км от Иркутска. Это идеальный вариант, если у вас всего один день или вы хотите впервые увидеть озеро перед поездкой на Ольхон.",
          "Небольшой посёлок протянулся вдоль берега: деревянные дома, рыбный рынок и тропы, ведущие в холмы. Здесь многолюднее, чем в других местах, но ранним утром всё равно удивительно тихо.",
        ]),
        sec("Главные достопримечательности", [
          "Байкальский музей знакомит с уникальной экосистемой озера, в том числе с нерпой – пресноводным тюленем, который водится только на Байкале. Оттуда можно подняться на канатной дороге или пешком к камню Черского и увидеть панораму того места, где начинается Ангара.",
          "Небольшая деревянная церковь Святителя Николая и рыбный рынок также заслуживают остановки. Летом можно прокатиться на лодке вдоль берега, а зимой, когда лёд безопасен, – прогуляться по льду у берега.",
        ], [
          "Байкальский музей и нерпы",
          "Смотровая площадка на камне Черского",
          "Деревянная церковь Святителя Николая",
          "Копчёный омуль на рыбном рынке",
        ]),
        sec("Что попробовать", [
          "Обязательно стоит попробовать омуля – рыбу, эндемичную для Байкала, которую продают горячего и холодного копчения. Купите её на рынке, добавьте чёрный хлеб и горячий чай – получится лёгкая трапеза.",
          "В кафе на берегу подают уху, пельмени и привычные блюда русской кухни. Если копчёная рыба покажется слишком солёной, попросите гида посоветовать что-нибудь помягче.",
        ]),
        sec("Как добраться и когда ехать", [
          "Из Иркутска можно доехать на автобусе, такси или на частном автомобиле в рамках экскурсии, заехав по пути в музей «Тальцы». Летом по Ангаре могут ходить суда на подводных крыльях – всё зависит от года.",
          "Лето подходит для пеших прогулок и любования синей водой, а зима дарит лёд и заснеженные пейзажи. Перед поездкой уточните у гида актуальное расписание транспорта.",
        ], [
          "Поездка на один день из Иркутска",
          "Совмещение с музеем «Тальцы»",
          "Ночёвка, чтобы встретить рассвет над озером",
        ]),
      ],
    },
  },
  {
    slug: "circum-baikal-railway-slow-train",
    photoKey: "duong-sat-circum-baikal-ven-ho-baikal",
    category: "lake-baikal",
    daysAgo: 81,
    status: "published",
    views: 2740,
    en: {
      title: "Circum-Baikal Railway: A Slow Train Along Lake Baikal",
      excerpt: "The Circum-Baikal line hugs Lake Baikal's southern shore through dozens of tunnels and old stone bridges, a memorable slow-train day for history and nature lovers.",
      coverAlt: "A train crossing an arched stone bridge on the southern shore of Lake Baikal",
      sections: [
        sec("A railway full of history", [
          "The Circum-Baikal Railway was built in the early 20th century as part of the Trans-Siberian route along Baikal's southern shore. Because of the steep cliffs, it features a great many tunnels, viaducts and stone retaining walls.",
          "Once the main line was rerouted, Circum-Baikal became a branch line and today mostly serves tourists. Many call it an open-air museum of Russian railway engineering.",
        ]),
        sec("On board the tourist train", [
          "The train moves slowly and stops often so passengers can take photos, walk through tunnels or swim in summer. Cliffs on one side and deep blue water on the other keep the scenery changing all day.",
          "The trip usually takes most of a day, so bring snacks, water and a jacket, as the lake wind is chilly. Schedules and train types vary by season, so confirm them with your guide in advance.",
        ], [
          "Bring a windbreaker, even in summer",
          "Pack snacks and drinking water",
          "Sit on the lake side for the best views",
        ]),
        sec("Combining it with other stops", [
          "The line typically links the Slyudyanka area with Port Baikal, across the Angara mouth from Listvyanka. You can add a ferry to Listvyanka or a hike near Slyudyanka for views from above.",
          "On a 5–7 day itinerary, a Circum-Baikal day is a great change of pace. Your guide can help you pick the direction that best fits train times and connections.",
        ], [
          "Slyudyanka and its station fish market",
          "Port Baikal and the ferry to Listvyanka",
          "Rocky lakeside beaches for picnics",
        ]),
        sec("Who is it for?", [
          "Circum-Baikal suits photographers, history lovers and anyone wanting a different view of the lake. However, walking on gravel and through dark tunnels may be hard for older travellers with limited mobility.",
          "If you travel with children, bring a torch and shoes with good grip. Ask in advance about toilets and longer stops so the whole group stays comfortable.",
        ]),
      ],
    },
    ru: {
      title: "Кругобайкальская железная дорога: неспешный поезд вдоль Байкала",
      excerpt: "Кругобайкальская железная дорога следует вдоль южного берега Байкала через десятки тоннелей и старинных каменных мостов – запоминающийся день на медленном поезде для любителей истории и природы.",
      coverAlt: "Поезд на арочном каменном мосту на южном берегу Байкала",
      sections: [
        sec("Железная дорога с богатой историей", [
          "Кругобайкальская железная дорога была построена в начале XX века как часть Транссибирской магистрали вдоль южного берега Байкала. Из-за крутых скал на ней множество тоннелей, виадуков и каменных подпорных стен.",
          "После того как главный ход перенесли, Кругобайкальская дорога стала веткой и сегодня в основном обслуживает туристов. Многие называют её музеем под открытым небом русской железнодорожной инженерии.",
        ]),
        sec("На борту туристического поезда", [
          "Поезд идёт медленно и часто останавливается, чтобы пассажиры могли сфотографироваться, пройтись по тоннелям или искупаться летом. Скалы с одной стороны и глубокая синяя вода с другой – пейзаж меняется весь день.",
          "Поездка обычно занимает почти целый день, поэтому возьмите перекус, воду и куртку: ветер с озера прохладный. Расписание и тип поездов зависят от сезона, поэтому заранее уточните их у гида.",
        ], [
          "Возьмите ветровку, даже летом",
          "Захватите перекус и питьевую воду",
          "Садитесь со стороны озера, чтобы лучше видеть пейзажи",
        ]),
        sec("Как сочетать с другими остановками", [
          "Маршрут обычно соединяет район Слюдянки с портом Байкал, расположенным напротив Листвянки по другую сторону истока Ангары. Можно добавить паром до Листвянки или пешую прогулку возле Слюдянки, чтобы посмотреть на озеро сверху.",
          "В программе на 5–7 дней день на Кругобайкальской дороге – отличная смена ритма. Гид поможет выбрать направление, которое лучше всего подходит к расписанию поездов и пересадок.",
        ], [
          "Слюдянка и рыбный рынок у вокзала",
          "Порт Байкал и паром до Листвянки",
          "Каменистые пляжи на берегу для пикника",
        ]),
        sec("Кому подойдёт эта поездка?", [
          "Кругобайкальская дорога подойдёт фотографам, любителям истории и всем, кто хочет увидеть озеро с другого ракурса. Однако ходьба по щебню и через тёмные тоннели может оказаться тяжёлой для пожилых путешественников с ограниченной подвижностью.",
          "Если вы едете с детьми, возьмите фонарик и обувь с хорошим сцеплением. Заранее узнайте про туалеты и длительные остановки, чтобы всей группе было комфортно.",
        ]),
      ],
    },
  },
  {
    slug: "lake-baikal-in-summer",
    photoKey: "ho-baikal-mua-he-nen-lam-gi",
    category: "lake-baikal",
    daysAgo: 140,
    status: "published",
    views: 1870,
    en: {
      title: "Lake Baikal in Summer: Experiences You Shouldn't Miss",
      excerpt: "In summer Lake Baikal is crystal clear, cool and bathed in long days. From kayaking and hiking to a bracing swim, these are the experiences most worth trying.",
      coverAlt: "Clear blue water of Lake Baikal along a rocky shore on a sunny summer day",
      sections: [
        sec("What makes summer at Baikal special?", [
          "From June to August, Baikal turns a brilliant clear blue, and you can see pebbles on the bottom in the shallows. Days are long, with light until late evening, giving you plenty of time to explore.",
          "Daytime temperatures are pleasant, but the lake stays cold all year and nights by the shore can be chilly. It is also the busiest season, so book accommodation and transport early.",
        ]),
        sec("Activities worth trying", [
          "Hiking a section of the Great Baikal Trail through pine forest and cliffs is a wonderful way to see the lake from above. Kayaking or boating along the shore takes you to small, untouched bays.",
          "Do not miss sunset on Olkhon, and try a quick dip in the icy water if you dare. In the evening, fish soup around a campfire is hard to forget.",
        ], [
          "Hike the Great Baikal Trail",
          "Kayak in quiet bays",
          "Take a boat to an island or along the coast",
          "Quick lake dip followed by a banya",
          "Watch the sunset on Olkhon",
        ]),
        sec("What to pack for summer", [
          "Even in summer you will need a light jacket, a windbreaker and a warm layer for the evenings. Sunscreen, sunglasses and a hat are essential, as the lakeside sun is strong.",
          "Some forest areas have mosquitoes and other insects, so bring repellent. Hiking shoes with good grip keep you safer on rocky trails.",
        ], [
          "Light jacket and windbreaker",
          "Sunscreen, hat and sunglasses",
          "Insect repellent",
          "Hiking shoes with good grip",
        ]),
        sec("Help protect Baikal", [
          "Lake Baikal is a World Heritage site with a fragile ecosystem. Take your rubbish to designated places, avoid using soap at the water's edge and do not pick rare plants.",
          "Choosing local operators who care about the environment is another way to help keep Baikal pristine for future generations. Small actions by each traveller add up to a real difference.",
        ]),
      ],
    },
    ru: {
      title: "Байкал летом: впечатления, которые нельзя пропустить",
      excerpt: "Летом Байкал кристально чистый, прохладный и залитый светом долгих дней. Каяки, пешие тропы и бодрящее купание – вот что стоит попробовать в первую очередь.",
      coverAlt: "Чистая голубая вода Байкала у скалистого берега в солнечный летний день",
      sections: [
        sec("Чем особенно хорошо лето на Байкале?", [
          "С июня по август Байкал приобретает ярко-голубой прозрачный цвет, и на мелководье видны камешки на дне. Дни длинные, светло до позднего вечера, так что времени на исследования хватает.",
          "Дневная температура приятная, но вода в озере холодная круглый год, а ночи на берегу бывают прохладными. Это также самый многолюдный сезон, поэтому жильё и транспорт лучше бронировать заранее.",
        ]),
        sec("Что стоит попробовать", [
          "Пеший поход по участку Большой Байкальской тропы через сосновый лес и скалы – прекрасный способ увидеть озеро сверху. Прогулка на каяке или лодке вдоль берега приведёт вас в небольшие нетронутые бухты.",
          "Не пропустите закат на Ольхоне и рискните окунуться в ледяную воду. Вечером уха у костра запомнится надолго.",
        ], [
          "Пройдите по Большой Байкальской тропе",
          "Покатайтесь на каяке в тихих бухтах",
          "Отправьтесь на лодке к острову или вдоль побережья",
          "Быстрое купание в озере и баня",
          "Встретьте закат на Ольхоне",
        ]),
        sec("Что взять с собой летом", [
          "Даже летом вам понадобятся лёгкая куртка, ветровка и тёплый слой одежды на вечер. Солнцезащитный крем, очки и шапка обязательны, потому что на берегу озера солнце сильное.",
          "В некоторых лесных районах много комаров и других насекомых, поэтому захватите репеллент. Треккинговая обувь с хорошим сцеплением сделает передвижение по каменистым тропам безопаснее.",
        ], [
          "Лёгкая куртка и ветровка",
          "Солнцезащитный крем, шапка и очки",
          "Средство от насекомых",
          "Треккинговая обувь с хорошим сцеплением",
        ]),
        sec("Берегите Байкал", [
          "Байкал – объект Всемирного наследия с хрупкой экосистемой. Выносите мусор в специально отведённые места, не пользуйтесь мылом у кромки воды и не срывайте редкие растения.",
          "Выбор местных операторов, заботящихся об окружающей среде, – ещё один способ сохранить Байкал чистым для будущих поколений. Небольшие действия каждого путешественника складываются в реальные перемены.",
        ]),
      ],
    },
  },
  {
    slug: "photo-tips-for-baikal-ice",
    photoKey: "meo-chup-anh-dep-tren-bang-ho-baikal",
    category: "lake-baikal",
    daysAgo: 3,
    status: "draft",
    views: 60,
    en: {
      title: "Photo Tips for Lake Baikal's Ice: A Beginner's Guide",
      excerpt: "Photographing Baikal's blue ice is easy once you know when to shoot, which angles to try and how to keep your batteries warm. Simple tips for striking winter photos.",
      coverAlt: "A traveller crouching to photograph frozen bubbles beneath the ice of Lake Baikal",
      sections: [
        sec("Choosing the time and light", [
          "Early morning and late afternoon sun bring out deep ice colours, long shadows and crisp air. At midday the ice can glare, so focus on details rather than wide landscapes.",
          "Overcast days give soft light, ideal for frozen bubbles and ice patterns. Check the forecast with your guide to pick the best day for the most beautiful spots.",
        ]),
        sec("Composition and angles", [
          "Try lowering the camera to ice level so cracks lead the eye toward the horizon. For frozen bubbles, shoot straight down and block reflections with your hand or hat.",
          "Putting a person in the frame conveys the scale of the lake. A red or yellow jacket stands out beautifully against blue ice and white snow.",
        ], [
          "Low angle at ice level with leading cracks",
          "Shoot straight down for frozen bubbles",
          "Use a person for scale in wide shots",
          "Wear a bright, contrasting colour",
        ]),
        sec("Protecting your gear in the cold", [
          "Batteries drain very fast in deep cold, so carry spares and keep them in a pocket close to your body. When you go indoors, leave your camera in a sealed bag for a while to avoid condensation.",
          "Thin touchscreen gloves let you operate controls without leaving bare hands out for long. A soft cloth for wiping the lens is also handy.",
        ], [
          "Keep spare batteries in an inner pocket",
          "Use a sealed bag to prevent condensation",
          "Thin touchscreen gloves",
        ]),
        sec("Staying safe while shooting", [
          "When you concentrate on the frame, it is easy to step backwards into a crack or onto slippery ice. Always keep your distance from open cracks and wear spiked footwear.",
          "Do not use a drone in restricted areas, and always ask locals first. Let your guide choose safe shooting spots for the whole group.",
        ]),
      ],
    },
    ru: {
      title: "Советы по фотографии на байкальском льду для начинающих",
      excerpt: "Снимать голубой лёд Байкала нетрудно, если знать, когда выбирать время, какие ракурсы пробовать и как уберечь батареи от холода. Простые советы для эффектных зимних кадров.",
      coverAlt: "Путешественник, присевший, чтобы сфотографировать замёрзшие пузырьки под льдом Байкала",
      sections: [
        sec("Выбор времени и света", [
          "Утреннее и вечернее солнце подчёркивает глубокие цвета льда, даёт длинные тени и прозрачный воздух. В полдень лёд бликует, поэтому лучше снимать детали, а не широкие пейзажи.",
          "В облачные дни свет мягкий, он идеален для съёмки пузырьков и узоров на льду. Следите за прогнозом погоды вместе с гидом, чтобы выбрать лучший день для самых красивых мест.",
        ]),
        sec("Композиция и ракурсы", [
          "Попробуйте опустить камеру вровень со льдом, чтобы трещины вели взгляд к горизонту. Для замёрзших пузырьков снимайте строго сверху вниз и закрывайте блики рукой или шапкой.",
          "Человек в кадре помогает передать масштаб озера. Красная или жёлтая куртка эффектно выделяется на фоне голубого льда и белого снега.",
        ], [
          "Низкий ракурс вровень со льдом, трещины как ведущие линии",
          "Съёмка строго сверху вниз для пузырьков",
          "Человек в кадре для масштаба на общих планах",
          "Яркая контрастная одежда",
        ]),
        sec("Защита техники на морозе", [
          "В сильный мороз батареи разряжаются очень быстро, поэтому берите запасные и держите их в кармане поближе к телу. Войдя в помещение, оставьте камеру на какое-то время в закрытом пакете, чтобы не образовался конденсат.",
          "Тонкие перчатки для сенсорных экранов позволяют управлять техникой, не держа голые руки на морозе. Мягкая салфетка для протирки объектива тоже пригодится.",
        ], [
          "Держите запасные батареи во внутреннем кармане",
          "Используйте закрытый пакет против конденсата",
          "Тонкие сенсорные перчатки",
        ]),
        sec("Безопасность во время съёмки", [
          "Когда вы сосредоточены на кадре, легко отступить назад в трещину или на скользкий лёд. Всегда держитесь подальше от открытых трещин и надевайте обувь с шипами.",
          "Не запускайте дрон в зонах с ограничениями и всегда спрашивайте разрешения у местных жителей. Позвольте гиду выбрать безопасные места для съёмки для всей группы.",
        ]),
      ],
    },
  },
  // ───────────────────────────── IRKUTSK ─────────────────────────────
  {
    slug: "irkutsk-130th-quarter-wooden-street",
    photoKey: "khu-130-irkutsk-pho-nha-go",
    category: "irkutsk",
    daysAgo: 20,
    status: "published",
    views: 5230,
    en: {
      title: "Irkutsk's 130th Quarter: Siberia's Prettiest Wooden Street",
      excerpt: "The 130th Quarter is a pedestrian area of finely carved wooden houses in the heart of Irkutsk. When to go, where to take photos and what to eat nearby.",
      coverAlt: "Row of carved wooden houses with painted window frames in Irkutsk's 130th Quarter",
      sections: [
        sec("What is the 130th Quarter?", [
          "The 130th Quarter, known locally as 130-y kvartal, is a pedestrian district rebuilt in the style of traditional Irkutsk wooden houses. It blends restored historic homes with new buildings that echo the old architecture.",
          "Today it is full of cafés, restaurants, souvenir shops and small museums. It is a favourite evening meeting place for locals and visitors alike.",
        ]),
        sec("Siberian wooden architecture", [
          "The highlight is the richly carved window frames, often painted white, blue or brown. Every house has its own character, from porches and balconies to small wooden sculptures.",
          "At the entrance stands the babr, the animal from Irkutsk's coat of arms, shown as a tiger carrying a sable. It is one of the most popular photo spots in the city.",
        ], [
          "Carved window frames",
          "The babr statue, symbol of Irkutsk",
          "Small museums and galleries",
          "The central square with decorative lights",
        ]),
        sec("When to visit", [
          "Mornings are quiet with soft light, perfect for photographing the architecture. In the evening the lights come on, the atmosphere livens up and there are often cultural events.",
          "In winter, snow on the wooden roofs and decorative ice sculptures make the street look like a fairy tale. Around the New Year there are usually festive markets and decorations.",
        ]),
        sec("Where to eat nearby", [
          "Try Siberian and Buryat dishes such as omul fish, buuzy dumplings or wild mushroom dishes. Many places also serve European food and coffee if you just want something light.",
          "Dinner here is a lovely way to unwind after a day at Baikal. Your guide can recommend places that suit your tastes and help you order with ease.",
        ], [
          "Grilled or smoked omul",
          "Steamed Buryat buuzy",
          "Mushroom soup and other forest mushroom dishes",
        ]),
      ],
    },
    ru: {
      title: "130-й квартал Иркутска: самая красивая деревянная улица Сибири",
      excerpt: "130-й квартал – пешеходная зона с тонко резными деревянными домами в самом сердце Иркутска. Когда приходить, где фотографировать и что поесть поблизости.",
      coverAlt: "Ряд резных деревянных домов с раскрашенными наличниками в 130-м квартале Иркутска",
      sections: [
        sec("Что такое 130-й квартал?", [
          "130-й квартал, который местные называют «130-й квартал», – пешеходный район, воссозданный в стиле традиционных иркутских деревянных домов. Здесь отреставрированные исторические здания соседствуют с новыми постройками, повторяющими старую архитектуру.",
          "Сегодня здесь множество кафе, ресторанов, сувенирных лавок и небольших музеев. Это любимое место вечерних встреч как для местных жителей, так и для гостей города.",
        ]),
        sec("Сибирское деревянное зодчество", [
          "Главная изюминка – богато резные наличники окон, часто окрашенные в белый, синий или коричневый цвет. У каждого дома свой характер: от крылечек и балконов до небольших деревянных скульптур.",
          "У входа стоит бабр – животное с герба Иркутска, изображаемое в виде тигра с соболем в зубах. Это одно из самых популярных мест для фотографий в городе.",
        ], [
          "Резные наличники",
          "Скульптура бабра – символ Иркутска",
          "Небольшие музеи и галереи",
          "Центральная площадь с праздничной подсветкой",
        ]),
        sec("Когда лучше приходить", [
          "Утром здесь тихо и мягкий свет, идеально для съёмки архитектуры. Вечером зажигаются огни, становится оживлённее, часто проходят культурные мероприятия.",
          "Зимой снег на деревянных крышах и декоративные ледяные скульптуры превращают улицу в сказку. Перед Новым годом обычно проходят праздничные ярмарки и украшаются улицы.",
        ]),
        sec("Где поесть поблизости", [
          "Попробуйте сибирские и бурятские блюда: омуля, буузы или блюда из лесных грибов. Во многих местах также подают европейскую кухню и кофе, если вам хочется чего-нибудь лёгкого.",
          "Ужин здесь – отличный способ расслабиться после дня на Байкале. Гид может порекомендовать места по вашему вкусу и помочь сделать заказ.",
        ], [
          "Омуль на гриле или копчёный",
          "Паровые бурятские буузы",
          "Грибной суп и другие блюда из лесных грибов",
        ]),
      ],
    },
  },
  {
    slug: "old-wooden-houses-of-irkutsk-walk",
    photoKey: "nha-go-co-irkutsk-cung-duong-di-bo",
    category: "irkutsk",
    daysAgo: 64,
    status: "published",
    views: 2210,
    en: {
      title: "Old Wooden Houses of Irkutsk: A Walking Route for Architecture Fans",
      excerpt: "Irkutsk still has many old wooden houses with remarkable carvings. Here is a half-day walking route to see them and learn more about this style.",
      coverAlt: "A slightly leaning old wooden house with carved windows on an Irkutsk street",
      sections: [
        sec("Irkutsk's wooden heritage", [
          "Irkutsk was once a major trading hub of Eastern Siberia, and many merchants built fine wooden houses in the 19th century. Despite many changes over the years, the city still has hundreds of old wooden homes.",
          "Some have been carefully restored, while others lean or have sunk with age. That weathered look gives them an authenticity that new districts struggle to match.",
        ]),
        sec("A half-day route", [
          "Start at the 130th Quarter, wander the small streets around the centre and finish on the Angara embankment. Look out for plaques describing each building's history.",
          "The famous Lace House, covered in dense carvings, is a must-see. The Decembrists' house museums also show what old wooden interiors looked like.",
        ], [
          "130th Quarter – starting point",
          "The Lace House and its intricate carvings",
          "The Decembrists' house museums",
          "Angara embankment – finishing point",
        ]),
        sec("Understanding the carvings", [
          "Window carvings often draw on plants, the sun and folk motifs. People once believed a beautiful frame did more than decorate; it protected the home.",
          "There are two main techniques: pierced carving cut right through the board and relief carving on the surface. A knowledgeable guide will point out small differences that most passers-by miss.",
        ]),
        sec("Tips for visiting", [
          "Many old houses are still lived in, so take photos from the street and keep noise down. Do not walk into yards or touch fragile wooden details.",
          "Wear comfortable shoes, as pavements in the old town can be uneven. In winter watch for slippery paths and dress warmly, since you will be outdoors for quite a while.",
        ], [
          "Photograph from the street and respect residents",
          "Wear comfortable shoes with good grip",
          "In winter dress in layers and wear a wool hat",
        ]),
      ],
    },
    ru: {
      title: "Старые деревянные дома Иркутска: пешеходный маршрут для любителей архитектуры",
      excerpt: "В Иркутске до сих пор сохранилось много старых деревянных домов с удивительной резьбой. Пешеходный маршрут на полдня, чтобы увидеть их и лучше понять этот стиль.",
      coverAlt: "Слегка покосившийся старый деревянный дом с резными окнами на иркутской улице",
      sections: [
        sec("Деревянное наследие Иркутска", [
          "Иркутск когда-то был крупным торговым центром Восточной Сибири, и многие купцы построили в XIX веке добротные деревянные дома. Несмотря на множество перемен, в городе до сих пор сохранились сотни старых деревянных домов.",
          "Одни дома аккуратно отреставрированы, другие покосились или осели от времени. Эта потёртость придаёт им подлинность, с которой трудно сравниться новым кварталам.",
        ]),
        sec("Маршрут на полдня", [
          "Начните с 130-го квартала, пройдитесь по небольшим улицам вокруг центра и завершите прогулку на набережной Ангары. Обращайте внимание на таблички с историей зданий.",
          "Знаменитый Дом кружева, покрытый густой резьбой, обязательно стоит увидеть. Дома-музеи декабристов тоже показывают, как выглядели старые деревянные интерьеры.",
        ], [
          "130-й квартал – начало маршрута",
          "Дом кружева с тончайшей резьбой",
          "Дома-музеи декабристов",
          "Набережная Ангары – финиш",
        ]),
        sec("Как понимать резьбу", [
          "Узоры на наличниках часто вдохновлены растениями, солнцем и народными мотивами. Раньше считалось, что красивый наличник не просто украшает, но и оберегает дом.",
          "Существуют две основные техники: пропильная резьба, прорезающая доску насквозь, и рельефная резьба по поверхности. Знающий гид укажет на небольшие различия, которые большинство прохожих не замечает.",
        ]),
        sec("Советы для посетителей", [
          "Во многих старых домах до сих пор живут люди, поэтому фотографируйте с улицы и не шумите. Не заходите во дворы и не трогайте хрупкие деревянные детали.",
          "Наденьте удобную обувь: тротуары в старой части города бывают неровными. Зимой остерегайтесь скользких дорожек и одевайтесь теплее, ведь вы будете довольно долго находиться на улице.",
        ], [
          "Фотографируйте с улицы и уважайте жителей",
          "Удобная обувь с хорошим сцеплением",
          "Зимой одевайтесь слоями и надевайте шерстяную шапку",
        ]),
      ],
    },
  },
  {
    slug: "taltsy-museum-near-irkutsk",
    photoKey: "bao-tang-kien-truc-go-taltsy-irkutsk",
    category: "irkutsk",
    daysAgo: 97,
    status: "published",
    views: 3120,
    en: {
      title: "Taltsy Museum near Irkutsk: A Siberian Wooden Village in the Pines",
      excerpt: "Taltsy is an open-air museum of wooden architecture on the road from Irkutsk to Listvyanka, ideal for understanding the old ways of Russian, Buryat and Evenk life.",
      coverAlt: "Wooden tower and traditional village houses at the Taltsy open-air museum among pines",
      sections: [
        sec("About Taltsy", [
          "Taltsy is an open-air museum of architecture and ethnography on the banks of the Angara, on the road from Irkutsk to Listvyanka. Many historic wooden buildings from the Angara region were moved here to be preserved.",
          "The museum spreads through pine forest and includes homes, churches, watchtowers and even an old schoolhouse. You can easily spend two to three hours exploring.",
        ]),
        sec("Highlights", [
          "The wooden tower of the Ilimsk fortress is among the most striking buildings, recalling the time when Russians first arrived in Siberia. The Russian village, with its houses, granaries and well, shows rural life of the past.",
          "The Buryat and Evenk areas present the yurts and chum tents of indigenous peoples. They help you appreciate the cultural diversity of the Baikal region.",
        ], [
          "The Ilimsk fortress tower",
          "Russian village with wooden houses and granaries",
          "Buryat yurts and Evenk chum tents",
          "A small wooden church in the forest",
        ]),
        sec("Seasonal experiences", [
          "In summer the museum is green and shady, with occasional craft demonstrations, baking or folk festivals. In winter the snow-covered houses make for beautiful photographs.",
          "During the end-of-winter festival, visitors can watch folk games and enjoy hot blini pancakes. Event schedules change every year, so ask your guide before your trip.",
        ], [
          "Summer: forest walks and crafts",
          "Winter: snowy scenes, sledding and hot tea",
          "End-of-winter festival: folk games and blini",
        ]),
        sec("Planning your visit", [
          "The easiest plan is to stop at Taltsy on the way to Listvyanka on the same day. That way you get a cultural morning and still see Lake Baikal in the afternoon.",
          "With an English- or Russian-speaking guide, the stories behind each house become far more vivid and easy to follow. It is a great stop for families with young children.",
        ]),
      ],
    },
    ru: {
      title: "Музей «Тальцы» близ Иркутска: сибирская деревянная деревня среди сосен",
      excerpt: "«Тальцы» – музей деревянного зодчества под открытым небом на дороге из Иркутска в Листвянку, идеальное место, чтобы понять старый уклад жизни русских, бурят и эвенков.",
      coverAlt: "Деревянная башня и традиционные деревенские дома в музее под открытым небом «Тальцы» среди сосен",
      sections: [
        sec("О музее «Тальцы»", [
          "«Тальцы» – музей архитектуры и этнографии под открытым небом на берегу Ангары, на дороге из Иркутска в Листвянку. Сюда перевезли многие исторические деревянные постройки Приангарья, чтобы сохранить их.",
          "Музей раскинулся среди соснового леса: здесь есть жилые дома, церкви, сторожевые башни и даже старая школа. На осмотр легко уйдёт два-три часа.",
        ]),
        sec("Главные достопримечательности", [
          "Деревянная башня Илимского острога – одно из самых впечатляющих сооружений, напоминающее о временах первых русских поселенцев в Сибири. Русская деревня с домами, амбарами и колодцем показывает сельскую жизнь прошлого.",
          "В бурятской и эвенкийской частях представлены юрты и чумы коренных народов. Они помогают оценить культурное многообразие Прибайкалья.",
        ], [
          "Башня Илимского острога",
          "Русская деревня с деревянными домами и амбарами",
          "Бурятские юрты и эвенкийские чумы",
          "Небольшая деревянная церковь в лесу",
        ]),
        sec("Впечатления по сезонам", [
          "Летом в музее зелено и тенисто, иногда проходят показы ремёсел, выпечки или народные праздники. Зимой заснеженные дома дарят красивые кадры.",
          "Во время праздника проводов зимы посетители могут посмотреть народные игры и попробовать горячие блины. Расписание мероприятий меняется каждый год, поэтому уточняйте у гида перед поездкой.",
        ], [
          "Лето: прогулки по лесу и ремёсла",
          "Зима: снежные пейзажи, катание с горки и горячий чай",
          "Праздник проводов зимы: народные игры и блины",
        ]),
        sec("Планирование визита", [
          "Проще всего заехать в «Тальцы» по дороге в Листвянку в тот же день. Так утро получится культурным, а во второй половине дня вы всё равно увидите Байкал.",
          "С англо- или русскоязычным гидом истории о каждом доме становятся гораздо ярче и понятнее. Это отличная остановка для семей с маленькими детьми.",
        ]),
      ],
    },
  },
];
