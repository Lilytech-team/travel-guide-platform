/**
 * Demo blog posts for the bilingual (Vietnamese / English) Siberia tour-guide site.
 *
 * Content is intentionally general: no prices, visa rules, exchange rates or exact
 * timetables. Plain text only (no HTML / markdown) so it can be rendered or converted
 * by the seeding script however it needs.
 */

export type DemoCategory = "ho-baikal" | "irkutsk" | "altai" | "tau-xuyen-siberia" | "kinh-nghiem" | "lich-trinh";
export type DemoCover =
  | "baikal-ice" | "baikal-summer" | "olkhon" | "irkutsk" | "altai-mountains" | "altai-lake"
  | "train" | "train-winter" | "aurora" | "taiga" | "village" | "market";
export type DemoSection = { heading: string; paragraphs: string[]; bullets?: string[] };
export type DemoLocaleContent = { title: string; excerpt: string; coverAlt: string; sections: DemoSection[] };
export type DemoPost = {
  slug: string;
  category: DemoCategory;
  cover: DemoCover;
  daysAgo: number;
  status: "published" | "draft" | "pending";
  views: number;
  vi: DemoLocaleContent;
  en: DemoLocaleContent | null;
};

/** Small helper to keep the data below readable. */
function sec(heading: string, paragraphs: string[], bullets?: string[]): DemoSection {
  return bullets ? { heading, paragraphs, bullets } : { heading, paragraphs };
}

export const DEMO_POSTS: DemoPost[] = [
  // ───────────────────────────── HỒ BAIKAL ─────────────────────────────
  {
    slug: "kinh-nghiem-ngam-bang-xanh-ho-baikal",
    category: "ho-baikal",
    cover: "baikal-ice",
    daysAgo: 12,
    status: "published",
    views: 8420,
    vi: {
      title: "Kinh nghiệm ngắm băng xanh hồ Baikal tháng 2–3 chi tiết nhất",
      excerpt: "Băng xanh hồ Baikal đẹp nhất từ giữa tháng 2 đến giữa tháng 3. Tổng hợp thời điểm, địa điểm và lưu ý an toàn khi đi trên mặt hồ đóng băng.",
      coverAlt: "Mặt băng xanh trong suốt của hồ Baikal với những vết nứt dài dưới nắng",
      sections: [
        sec("Vì sao băng hồ Baikal có màu xanh?", [
          "Nước hồ Baikal nổi tiếng trong vắt, nên khi đóng băng, lớp băng gần như không lẫn tạp chất. Ánh sáng đi qua lớp băng dày bị hấp thụ bớt các tông đỏ, để lại sắc xanh ngọc đặc trưng. Gió mạnh thổi sạch tuyết trên mặt hồ nên bạn có thể thấy băng trần bóng như mặt kính.",
          "Những vết nứt chạy dài, bọt khí đóng băng thành từng tầng và các khối băng dồn lên ven bờ tạo nên khung cảnh khó nơi nào sánh được. Với nhiều du khách Việt, đây là lần đầu tiên được đứng trên một mặt hồ đóng băng rộng mênh mông như biển.",
        ]),
        sec("Thời điểm đẹp nhất để ngắm băng xanh", [
          "Băng thường dày và trong nhất trong khoảng giữa tháng 2 đến giữa tháng 3. Tháng 1 trời rất lạnh nhưng mặt băng có thể còn phủ tuyết, còn cuối tháng 3 băng bắt đầu yếu dần ở một số khu vực.",
          "Thời tiết mỗi năm một khác, vì vậy hãy giữ lịch trình linh hoạt và hỏi hướng dẫn viên về tình trạng băng thực tế trước chuyến đi. Những ngày nắng, ít gió là lúc băng lên màu đẹp nhất để chụp ảnh.",
        ], [
          "Giữa tháng 2 – giữa tháng 3: băng dày, trong, nhiều ngày nắng",
          "Tháng 1: rất lạnh, mặt băng có thể còn phủ tuyết",
          "Cuối tháng 3: cần kiểm tra kỹ độ an toàn của băng",
        ]),
        sec("Những điểm ngắm băng nổi tiếng", [
          "Khu vực quanh đảo Olkhon, đặc biệt là eo Maloye More, nổi tiếng với băng trong và các hang băng ở vách đá ven bờ. Gần Irkutsk hơn, Listvyanka là lựa chọn thuận tiện cho người có ít thời gian.",
          "Olkhon hoang sơ và nhiều cảnh độc đáo, còn Listvyanka dễ đi và nhiều dịch vụ hơn. Lộ trình cụ thể nên thống nhất với người dẫn đường địa phương, vì họ nắm rõ đoạn băng nào an toàn trong từng tuần.",
        ], [
          "Đảo Olkhon và eo Maloye More",
          "Mũi Khoboy ở phía bắc Olkhon",
          "Thị trấn Listvyanka gần Irkutsk",
          "Các hang băng dưới vách đá ven bờ",
        ]),
        sec("Lưu ý an toàn khi đi trên băng", [
          "Dù băng có thể dày tới hàng chục centimet, mặt hồ vẫn có vết nứt mở và vùng băng mỏng do dòng chảy ngầm. Tuyệt đối không tự ý lái xe hay đi bộ xa ra giữa hồ khi không có người địa phương đi cùng.",
          "Giày có đinh bám băng giúp bạn đi lại tự tin và tránh trượt ngã. Đi theo nhóm cùng hướng dẫn viên nói tiếng Việt giúp bạn hiểu rõ từng chỉ dẫn an toàn và yên tâm tận hưởng cảnh đẹp.",
        ], [
          "Luôn đi theo tuyến đường do người địa phương chỉ dẫn",
          "Mang giày đinh hoặc miếng bám băng gắn ngoài giày",
          "Giữ điện thoại trong túi áo trong để pin không sập vì lạnh",
        ]),
      ],
    },
    en: {
      title: "Lake Baikal Blue Ice: A Complete Guide for February–March",
      excerpt: "Lake Baikal's blue ice is at its best from mid-February to mid-March. Here is when and where to go, and how to stay safe on the frozen lake.",
      coverAlt: "Clear blue ice on Lake Baikal with long cracks glistening in the sun",
      sections: [
        sec("Why is Baikal's ice blue?", [
          "Lake Baikal is famous for its exceptionally clear water, so when it freezes the ice is almost free of impurities. Light travelling through the thick ice loses its red tones, leaving that signature turquoise. Strong winds sweep the snow away, exposing bare ice that shines like glass.",
          "Long cracks, layers of frozen bubbles and ice slabs piled up along the shore create a landscape that is hard to match anywhere else. For many visitors from Vietnam, it is the first time standing on a frozen lake as vast as a sea.",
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
          "Shoes with ice spikes help you move confidently and avoid falls. Travelling in a group with a Vietnamese-speaking guide means you understand every safety instruction and can simply enjoy the view.",
        ], [
          "Always follow routes recommended by locals",
          "Wear spiked boots or strap-on ice grips",
          "Keep your phone in an inner pocket so the cold does not drain the battery",
        ]),
      ],
    },
  },
  {
    slug: "dao-olkhon-va-mom-da-shaman-ho-baikal",
    category: "ho-baikal",
    cover: "olkhon",
    daysAgo: 35,
    status: "published",
    views: 6150,
    vi: {
      title: "Đảo Olkhon và mỏm đá Shaman: trái tim linh thiêng của hồ Baikal",
      excerpt: "Olkhon là hòn đảo lớn nhất trên hồ Baikal, nơi có mỏm đá Shaman linh thiêng của người Buryat. Cách đi, nên ở đâu và những điều cần tôn trọng.",
      coverAlt: "Mỏm đá Shaman hai đỉnh nhô ra mặt hồ Baikal gần làng Khuzhir trên đảo Olkhon",
      sections: [
        sec("Olkhon – hòn đảo lớn nhất hồ Baikal", [
          "Olkhon nằm ở bờ tây hồ Baikal, là hòn đảo lớn nhất trên hồ với thảo nguyên, rừng thông, đồi cát và vách đá xen kẽ. Không khí khô và nhiều nắng khiến cảnh vật ở đây khác hẳn phần còn lại của vùng hồ.",
          "Làng Khuzhir là trung tâm của đảo, nơi tập trung nhà nghỉ, quán ăn và các điểm khởi hành tour. Đường trên đảo chủ yếu là đường đất, vì vậy du khách thường di chuyển bằng xe địa hình cùng tài xế địa phương.",
        ]),
        sec("Mỏm đá Shaman và văn hóa Buryat", [
          "Mỏm đá Shaman, hay Shamanka, là khối đá hai đỉnh nhô ra mặt hồ ngay cạnh Khuzhir. Đây là một trong những địa điểm linh thiêng nhất của người Buryat và các tín ngưỡng bản địa quanh hồ Baikal.",
          "Bạn sẽ thấy những cột gỗ quấn dải vải nhiều màu gọi là serge, tượng trưng cho lời cầu nguyện. Hãy đi nhẹ nói khẽ, không leo lên đá và không tháo hay buộc thêm vải khi chưa hiểu ý nghĩa.",
        ], [
          "Không leo trèo lên mỏm đá linh thiêng",
          "Không xả rác, không để lại đồ vật lạ",
          "Hỏi ý kiến trước khi chụp ảnh nghi lễ hoặc người địa phương",
        ]),
        sec("Hành trình bắc đảo và mũi Khoboy", [
          "Chuyến đi bắc đảo kéo dài gần trọn một ngày, ghé những vách đá dựng đứng, bãi cát và các điểm ngắm hồ trên cao. Điểm cuối là mũi Khoboy, nơi mặt hồ trải rộng tới chân trời.",
          "Bữa trưa thường là súp cá nấu ngoài trời, đơn giản nhưng ấm bụng. Mùa đông, cùng cung đường này bạn có thể ngắm băng xanh và hang băng nếu điều kiện cho phép.",
        ], [
          "Mũi Khoboy ở cực bắc đảo",
          "Vách đá Ba Anh Em",
          "Vùng đồi cát và rừng thông ven hồ",
        ]),
        sec("Kinh nghiệm lưu trú và di chuyển", [
          "Từ Irkutsk ra Olkhon cần đi xe vài giờ rồi qua phà vào mùa hè, hoặc đi trên đường băng vào giữa mùa đông. Mùa giao mùa khi băng chưa đủ dày hoặc đang tan, việc ra đảo có thể bị hạn chế.",
          "Nên ở ít nhất hai đêm để không phải vội vàng và có thời gian ngắm hoàng hôn ở Shamanka. Lịch phà, tình trạng đường băng và chỗ ở nên được kiểm tra với hướng dẫn viên ngay trước ngày đi.",
        ]),
      ],
    },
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
  },
  {
    slug: "listvyanka-thi-tran-ben-ho-baikal",
    category: "ho-baikal",
    cover: "baikal-summer",
    daysAgo: 58,
    status: "published",
    views: 3980,
    vi: {
      title: "Listvyanka: thị trấn bên hồ Baikal gần Irkutsk nhất",
      excerpt: "Chỉ khoảng một giờ lái xe từ Irkutsk, Listvyanka là cửa ngõ dễ đến nhất để chạm tay vào hồ Baikal. Gợi ý điểm tham quan, món ăn và cách đi.",
      coverAlt: "Bờ hồ Baikal ở Listvyanka với nhà gỗ và đồi rừng thông vào mùa hè",
      sections: [
        sec("Vì sao nên ghé Listvyanka?", [
          "Listvyanka nằm gần nơi sông Angara chảy ra khỏi hồ Baikal và cách Irkutsk khoảng 70 km. Đây là lựa chọn lý tưởng nếu bạn chỉ có một ngày hoặc muốn ngắm hồ trước khi ra Olkhon.",
          "Thị trấn nhỏ trải dài dọc bờ hồ, với nhà gỗ, chợ cá và những con đường mòn lên đồi. Dù đông khách hơn các nơi khác, Listvyanka vẫn giữ được nét yên bình vào sáng sớm.",
        ]),
        sec("Những điểm tham quan nổi bật", [
          "Bảo tàng Baikal giới thiệu hệ sinh thái độc đáo của hồ, trong đó có hải cẩu nerpa, loài hải cẩu nước ngọt chỉ có ở Baikal. Từ đây, bạn có thể đi cáp treo hoặc leo bộ lên đá Chersky để ngắm toàn cảnh nơi sông Angara bắt đầu.",
          "Nhà thờ gỗ nhỏ St. Nicholas và khu chợ cá là hai điểm dừng chân đáng giá khác. Mùa hè có thể đi thuyền dọc bờ, mùa đông thì đi bộ trên băng ven hồ khi đã an toàn.",
        ], [
          "Bảo tàng Baikal và hải cẩu nerpa",
          "Đá Chersky – điểm ngắm toàn cảnh",
          "Nhà thờ gỗ St. Nicholas",
          "Chợ cá omul hun khói",
        ]),
        sec("Ăn gì ở Listvyanka?", [
          "Món nhất định phải thử là cá omul, loài cá đặc hữu của hồ Baikal, thường được hun khói nóng hoặc nguội. Cá được bán ngay tại chợ, ăn kèm bánh mì đen và trà nóng là đủ một bữa nhẹ.",
          "Một số quán ven hồ phục vụ súp cá, bánh pelmeni và các món Nga quen thuộc. Nếu ăn không quen vị quá mặn của cá hun khói, bạn có thể nhờ hướng dẫn viên gợi ý món nhẹ hơn.",
        ]),
        sec("Cách đi và thời gian lý tưởng", [
          "Từ Irkutsk có thể đi xe buýt, taxi hoặc xe riêng theo tour, kết hợp ghé bảo tàng Taltsy trên đường. Mùa hè còn có tàu cánh ngầm chạy trên sông Angara tùy lịch từng năm.",
          "Mùa hè hợp với đi bộ đường dài và ngắm hồ xanh, mùa đông hợp với ngắm băng và khung cảnh tuyết phủ. Hãy kiểm tra lịch tàu xe hiện hành với hướng dẫn viên trước khi đi.",
        ], [
          "Đi trong ngày từ Irkutsk",
          "Kết hợp bảo tàng Taltsy",
          "Nghỉ một đêm để ngắm bình minh trên hồ",
        ]),
      ],
    },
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
  },
  {
    slug: "duong-sat-circum-baikal-ven-ho-baikal",
    category: "ho-baikal",
    cover: "train",
    daysAgo: 81,
    status: "published",
    views: 2740,
    vi: {
      title: "Đường sắt Circum-Baikal: hành trình tàu chậm ven hồ Baikal",
      excerpt: "Tuyến Circum-Baikal men theo bờ nam hồ Baikal với hàng chục đường hầm và cầu đá cổ. Trải nghiệm tàu chậm đáng nhớ cho người yêu lịch sử và thiên nhiên.",
      coverAlt: "Đoàn tàu chạy qua cầu đá vòm ven bờ nam hồ Baikal",
      sections: [
        sec("Một tuyến đường sắt giàu lịch sử", [
          "Đường sắt Circum-Baikal được xây dựng đầu thế kỷ 20 như một phần của tuyến xuyên Siberia, chạy dọc bờ nam hồ Baikal. Do địa hình vách đá hiểm trở, tuyến đường có rất nhiều đường hầm, cầu cạn và tường chắn bằng đá.",
          "Sau khi tuyến chính được nắn sang hướng khác, Circum-Baikal trở thành tuyến phụ và nay chủ yếu phục vụ du lịch. Nhiều người gọi đây là bảo tàng kỹ thuật ngoài trời của ngành đường sắt Nga.",
        ]),
        sec("Trải nghiệm trên tàu du lịch", [
          "Tàu chạy chậm, dừng ở nhiều điểm để hành khách xuống chụp ảnh, đi bộ qua hầm hoặc tắm hồ vào mùa hè. Một bên là vách núi, một bên là mặt nước xanh thẳm, khung cảnh thay đổi liên tục suốt hành trình.",
          "Chuyến đi thường kéo dài gần trọn một ngày, nên hãy mang theo đồ ăn nhẹ, nước và áo khoác vì gió hồ khá lạnh. Lịch chạy và loại tàu thay đổi theo mùa, cần kiểm tra trước với hướng dẫn viên.",
        ], [
          "Mang theo áo gió, kể cả vào mùa hè",
          "Chuẩn bị đồ ăn nhẹ và nước uống",
          "Ngồi phía cửa sổ hướng ra hồ để ngắm cảnh",
        ]),
        sec("Kết hợp tuyến đường với các điểm khác", [
          "Tuyến thường nối khu vực Slyudyanka với cảng Baikal, đối diện Listvyanka qua cửa sông Angara. Bạn có thể kết hợp đi phà sang Listvyanka hoặc lên núi gần Slyudyanka để ngắm hồ từ trên cao.",
          "Với lịch trình 5 đến 7 ngày, một ngày đi Circum-Baikal là cách thú vị để thay đổi nhịp độ. Hướng dẫn viên sẽ giúp bạn chọn chiều đi phù hợp với lịch tàu và phương tiện kết nối.",
        ], [
          "Slyudyanka và chợ cá ven ga",
          "Cảng Baikal và phà sang Listvyanka",
          "Các bãi đá ven hồ để dã ngoại",
        ]),
        sec("Ai nên chọn chuyến đi này?", [
          "Circum-Baikal phù hợp với người thích chụp ảnh, yêu lịch sử và muốn ngắm hồ ở góc nhìn khác. Tuy nhiên, các đoạn đi bộ qua đá dăm và hầm tối có thể không phù hợp với người lớn tuổi đi lại khó khăn.",
          "Nếu đi cùng trẻ nhỏ, hãy chuẩn bị đèn pin và giày đế bám tốt. Hỏi trước về nhà vệ sinh và điểm dừng dài để kế hoạch của cả nhóm thoải mái hơn.",
        ]),
      ],
    },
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
  },
  {
    slug: "ho-baikal-mua-he-nen-lam-gi",
    category: "ho-baikal",
    cover: "baikal-summer",
    daysAgo: 140,
    status: "published",
    views: 1870,
    vi: {
      title: "Hồ Baikal mùa hè: những trải nghiệm không nên bỏ lỡ",
      excerpt: "Mùa hè hồ Baikal xanh trong, trời mát và ngày dài. Từ chèo kayak, đi bộ đường mòn đến tắm hồ lạnh buốt, đây là những trải nghiệm đáng thử nhất.",
      coverAlt: "Nước hồ Baikal trong xanh ven bờ đá vào một ngày hè nắng đẹp",
      sections: [
        sec("Mùa hè ở Baikal có gì đặc biệt?", [
          "Từ tháng 6 đến tháng 8, hồ Baikal khoác lên mình màu xanh trong vắt, nhìn rõ đá cuội dưới đáy ở vùng nước nông. Ngày rất dài, trời sáng đến tận tối muộn, cho bạn nhiều thời gian khám phá.",
          "Nhiệt độ ban ngày dễ chịu nhưng nước hồ vẫn lạnh quanh năm, và đêm ven hồ có thể se lạnh. Đây là mùa đông khách nhất, vì vậy nên đặt chỗ ở và phương tiện sớm.",
        ]),
        sec("Những hoạt động đáng thử", [
          "Đi bộ một đoạn Great Baikal Trail giữa rừng thông và vách đá là cách tuyệt vời để ngắm hồ từ trên cao. Chèo kayak hoặc đi thuyền dọc bờ giúp bạn tiếp cận những vịnh nhỏ hoang sơ.",
          "Đừng quên ngắm hoàng hôn trên Olkhon và thử cảm giác ngâm mình vài giây trong làn nước lạnh. Buổi tối, một bữa súp cá bên lửa trại là kỷ niệm khó quên.",
        ], [
          "Đi bộ trên Great Baikal Trail",
          "Chèo kayak ở các vịnh nhỏ",
          "Đi thuyền ra đảo hoặc dọc bờ",
          "Tắm hồ nhanh và xông hơi banya",
          "Ngắm hoàng hôn ở Olkhon",
        ]),
        sec("Chuẩn bị gì cho chuyến đi mùa hè?", [
          "Dù là mùa hè, bạn vẫn cần áo khoác nhẹ, áo gió và một lớp giữ ấm cho buổi tối. Kem chống nắng, kính râm và mũ rất cần thiết vì nắng ven hồ khá gắt.",
          "Ở một số khu rừng có muỗi và côn trùng, nên mang thuốc chống côn trùng. Giày đi bộ đế bám tốt giúp bạn an toàn hơn trên đường mòn đá.",
        ], [
          "Áo khoác nhẹ và áo gió",
          "Kem chống nắng, mũ, kính râm",
          "Thuốc chống côn trùng",
          "Giày đi bộ đế bám",
        ]),
        sec("Bảo vệ hồ Baikal", [
          "Hồ Baikal là di sản thiên nhiên thế giới với hệ sinh thái mong manh. Hãy mang rác về nơi quy định, hạn chế dùng xà phòng ven hồ và không hái cây cỏ quý.",
          "Chọn dịch vụ địa phương có ý thức bảo vệ môi trường cũng là cách góp phần giữ Baikal trong lành cho thế hệ sau. Những hành động nhỏ của mỗi du khách cộng lại sẽ tạo nên khác biệt lớn.",
        ]),
      ],
    },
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
  },
  {
    slug: "meo-chup-anh-dep-tren-bang-ho-baikal",
    category: "ho-baikal",
    cover: "baikal-ice",
    daysAgo: 3,
    status: "draft",
    views: 60,
    vi: {
      title: "Mẹo chụp ảnh đẹp trên băng hồ Baikal cho người mới",
      excerpt: "Chụp băng xanh hồ Baikal không khó nếu bạn biết chọn giờ, góc máy và giữ pin ấm. Những mẹo đơn giản giúp bạn có bộ ảnh mùa đông thật ấn tượng.",
      coverAlt: "Du khách cúi chụp những bọt khí đóng băng dưới mặt băng hồ Baikal",
      sections: [
        sec("Chọn thời điểm và ánh sáng", [
          "Nắng sớm và nắng chiều muộn cho màu băng sâu, bóng đổ dài và không khí trong trẻo. Giữa trưa nắng gắt, mặt băng dễ bị chói nên hãy tập trung chụp chi tiết thay vì toàn cảnh.",
          "Ngày nhiều mây có ánh sáng mềm, rất hợp để chụp bọt khí và vân băng. Hãy theo dõi dự báo thời tiết cùng hướng dẫn viên để chọn ngày đi những điểm đẹp nhất.",
        ]),
        sec("Bố cục và góc chụp", [
          "Thử hạ máy sát mặt băng để làm nổi bật vết nứt dẫn mắt về phía đường chân trời. Với bọt khí đóng băng, chụp thẳng từ trên xuống và che bớt phản chiếu bằng tay hoặc mũ.",
          "Đưa người vào khung hình giúp người xem cảm nhận được sự rộng lớn của hồ. Một chiếc áo khoác màu đỏ hoặc vàng sẽ nổi bật trên nền băng xanh và tuyết trắng.",
        ], [
          "Góc thấp sát mặt băng với vết nứt dẫn hướng",
          "Chụp thẳng từ trên xuống cho bọt khí",
          "Dùng người làm tỉ lệ cho toàn cảnh",
          "Mặc áo màu nổi bật",
        ]),
        sec("Bảo vệ thiết bị trong giá lạnh", [
          "Pin tụt rất nhanh khi trời lạnh sâu, vì vậy hãy mang pin dự phòng và giữ chúng trong túi áo sát người. Khi vào nhà, để máy trong túi kín một lúc để tránh hơi nước ngưng tụ.",
          "Găng tay mỏng có đầu ngón cảm ứng giúp bạn thao tác mà không phải để tay trần quá lâu. Một tấm khăn mềm để lau mặt kính cũng rất hữu ích.",
        ], [
          "Pin dự phòng giữ trong túi áo trong",
          "Túi kín để tránh đọng hơi nước",
          "Găng tay mỏng cảm ứng",
        ]),
        sec("An toàn khi mải mê chụp ảnh", [
          "Khi tập trung vào khung hình, rất dễ bước lùi vào vết nứt hoặc vùng băng trơn. Luôn giữ khoảng cách với vết nứt mở và đi giày có đinh bám.",
          "Không dùng flycam ở những khu vực bị hạn chế và luôn hỏi ý kiến người địa phương. Hãy để hướng dẫn viên chọn điểm chụp an toàn cho cả nhóm.",
        ]),
      ],
    },
    en: null,
  },
  // ───────────────────────────── IRKUTSK ─────────────────────────────
  {
    slug: "khu-130-irkutsk-pho-nha-go",
    category: "irkutsk",
    cover: "irkutsk",
    daysAgo: 20,
    status: "published",
    views: 5230,
    vi: {
      title: "Khu 130 Irkutsk: dạo phố nhà gỗ đẹp nhất Siberia",
      excerpt: "Khu 130 là con phố đi bộ với những ngôi nhà gỗ chạm khắc tinh xảo giữa lòng Irkutsk. Nên đi lúc nào, chụp ảnh ở đâu và ăn gì quanh đây.",
      coverAlt: "Dãy nhà gỗ chạm khắc với khung cửa sổ sơn màu ở Khu 130 Irkutsk",
      sections: [
        sec("Khu 130 là gì?", [
          "Khu 130, người địa phương gọi là 130-y kvartal, là khu phố đi bộ được phục dựng theo phong cách nhà gỗ truyền thống của Irkutsk. Nơi đây kết hợp những ngôi nhà gỗ cũ được trùng tu với các công trình mới mô phỏng kiến trúc xưa.",
          "Ngày nay, khu phố tập trung nhiều quán cà phê, nhà hàng, cửa hàng lưu niệm và bảo tàng nhỏ. Đây là điểm hẹn quen thuộc của cả người dân lẫn du khách vào buổi tối.",
        ]),
        sec("Ngắm kiến trúc nhà gỗ Siberia", [
          "Điểm nhấn của khu phố là những khung cửa sổ chạm trổ hoa văn cầu kỳ, thường được sơn trắng, xanh hoặc nâu. Mỗi ngôi nhà mang một nét riêng, từ mái hiên, ban công đến những chi tiết tượng gỗ nhỏ.",
          "Ở cổng vào khu phố có tượng babr, con vật trong huy hiệu của Irkutsk, mang hình dáng hổ ngậm chồn zibelin. Đây là góc chụp ảnh được nhiều người yêu thích.",
        ], [
          "Khung cửa sổ chạm trổ hoa văn",
          "Tượng babr – biểu tượng của Irkutsk",
          "Các bảo tàng và nhà trưng bày nhỏ",
          "Quảng trường trung tâm với đèn trang trí",
        ]),
        sec("Nên đi vào thời điểm nào?", [
          "Buổi sáng khu phố vắng vẻ, ánh sáng dịu, rất hợp để chụp kiến trúc. Buổi tối đèn lên lung linh, không khí nhộn nhịp và có nhiều hoạt động văn hóa.",
          "Mùa đông, tuyết phủ trên mái nhà gỗ và các tượng băng trang trí khiến khu phố như bước ra từ truyện cổ tích. Dịp cuối năm thường có chợ phiên và trang trí lễ hội.",
        ]),
        sec("Ăn gì quanh Khu 130?", [
          "Bạn có thể thử ẩm thực Siberia và Buryat như cá omul, bánh buuzy hay các món nấm rừng. Nhiều quán cũng có món châu Âu và cà phê cho những ai muốn ăn nhẹ.",
          "Một bữa tối ở đây là cách thư giãn tuyệt vời sau một ngày đi Baikal. Hướng dẫn viên có thể gợi ý quán hợp khẩu vị người Việt và giúp bạn gọi món dễ dàng hơn.",
        ], [
          "Cá omul nướng hoặc hun khói",
          "Bánh buuzy hấp kiểu Buryat",
          "Súp nấm và các món nấm rừng",
        ]),
      ],
    },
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
          "Dinner here is a lovely way to unwind after a day at Baikal. Your guide can recommend places that suit Vietnamese tastes and help you order with ease.",
        ], [
          "Grilled or smoked omul",
          "Steamed Buryat buuzy",
          "Mushroom soup and other forest mushroom dishes",
        ]),
      ],
    },
  },
  {
    slug: "nha-go-co-irkutsk-cung-duong-di-bo",
    category: "irkutsk",
    cover: "irkutsk",
    daysAgo: 64,
    status: "published",
    views: 2210,
    vi: {
      title: "Nhà gỗ cổ Irkutsk: cung đường đi bộ cho người mê kiến trúc",
      excerpt: "Irkutsk còn giữ nhiều nhà gỗ cổ với hoa văn chạm khắc độc đáo. Gợi ý cung đường đi bộ nửa ngày để ngắm và hiểu thêm về lối kiến trúc này.",
      coverAlt: "Ngôi nhà gỗ cổ hơi nghiêng với khung cửa sổ chạm khắc trên phố Irkutsk",
      sections: [
        sec("Di sản nhà gỗ của Irkutsk", [
          "Irkutsk từng là trung tâm thương mại lớn của Đông Siberia, và nhiều thương nhân đã xây nhà gỗ khang trang trong thế kỷ 19. Dù trải qua nhiều biến động, thành phố vẫn còn giữ được hàng trăm ngôi nhà gỗ cổ.",
          "Một số căn đã được trùng tu cẩn thận, số khác hơi nghiêng hoặc lún xuống theo thời gian. Chính sự cũ kỹ ấy tạo nên vẻ đẹp chân thực mà khu phố mới khó có được.",
        ]),
        sec("Gợi ý cung đường nửa ngày", [
          "Bạn có thể bắt đầu từ Khu 130, đi bộ qua các con phố nhỏ quanh trung tâm rồi kết thúc ở bờ sông Angara. Hãy để ý những ngôi nhà có biển ghi chú về lịch sử công trình.",
          "Ngôi nhà Ren nổi tiếng với hoa văn chạm khắc dày đặc như đăng ten, là điểm dừng không thể bỏ qua. Ngoài ra, bảo tàng nhà của những người tháng Mười Hai cũng cho bạn thấy nội thất nhà gỗ xưa.",
        ], [
          "Khu 130 – điểm xuất phát",
          "Ngôi nhà Ren với hoa văn tinh xảo",
          "Bảo tàng nhà của những người tháng Mười Hai",
          "Bờ sông Angara – điểm kết thúc",
        ]),
        sec("Hiểu về hoa văn chạm khắc", [
          "Hoa văn trên khung cửa sổ thường lấy cảm hứng từ cây cỏ, mặt trời và các họa tiết dân gian. Người xưa tin rằng khung cửa đẹp không chỉ để trang trí mà còn để bảo vệ ngôi nhà.",
          "Có hai kiểu chạm chính: chạm lộng xuyên qua tấm gỗ và chạm nổi trên bề mặt. Một hướng dẫn viên am hiểu sẽ giúp bạn nhận ra những khác biệt nhỏ mà người đi lướt qua thường bỏ lỡ.",
        ]),
        sec("Lưu ý khi tham quan", [
          "Nhiều nhà gỗ cổ vẫn là nhà ở của người dân, vì vậy hãy chụp ảnh từ ngoài đường và giữ trật tự. Không nên tự ý vào sân hay chạm vào các chi tiết gỗ đã mục.",
          "Mang giày đi bộ thoải mái vì vỉa hè ở khu phố cũ có thể không bằng phẳng. Mùa đông cần chú ý đường trơn trượt và mặc ấm vì bạn sẽ đứng ngoài trời khá lâu.",
        ], [
          "Chụp ảnh từ ngoài đường, tôn trọng chủ nhà",
          "Mang giày đi bộ êm, đế bám tốt",
          "Mùa đông mặc nhiều lớp và đội mũ len",
        ]),
      ],
    },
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
  },
  {
    slug: "bao-tang-kien-truc-go-taltsy-irkutsk",
    category: "irkutsk",
    cover: "village",
    daysAgo: 97,
    status: "published",
    views: 3120,
    vi: {
      title: "Bảo tàng Taltsy gần Irkutsk: làng gỗ Siberia giữa rừng thông",
      excerpt: "Taltsy là bảo tàng kiến trúc gỗ ngoài trời trên đường từ Irkutsk đi Listvyanka. Nơi lý tưởng để hiểu đời sống người Nga, Buryat và Evenk xưa.",
      coverAlt: "Tháp gỗ và nhà làng truyền thống trong bảo tàng ngoài trời Taltsy giữa rừng thông",
      sections: [
        sec("Giới thiệu bảo tàng Taltsy", [
          "Taltsy là bảo tàng kiến trúc và dân tộc học ngoài trời nằm bên bờ sông Angara, trên tuyến đường từ Irkutsk đến Listvyanka. Nhiều công trình gỗ cổ ở vùng Angara đã được di dời về đây để bảo tồn.",
          "Bảo tàng trải rộng giữa rừng thông, với nhà ở, nhà thờ, tháp canh và cả trường học thời xưa. Bạn có thể dễ dàng dành hai đến ba giờ để dạo quanh.",
        ]),
        sec("Những điểm không nên bỏ lỡ", [
          "Tháp gỗ của pháo đài Ilimsk là một trong những công trình ấn tượng nhất, gợi nhớ thời kỳ người Nga mới đến Siberia. Khu làng Nga với nhà gỗ, kho thóc và giếng nước cho thấy đời sống nông thôn ngày trước.",
          "Khu vực Buryat và Evenk giới thiệu lều yurt và lều chum của các dân tộc bản địa. Nhờ đó, bạn sẽ hiểu hơn về sự đa dạng văn hóa của vùng hồ Baikal.",
        ], [
          "Tháp pháo đài Ilimsk",
          "Làng Nga với nhà gỗ và kho thóc",
          "Lều yurt Buryat và lều chum Evenk",
          "Nhà thờ gỗ nhỏ giữa rừng",
        ]),
        sec("Trải nghiệm theo mùa", [
          "Mùa hè, bảo tàng xanh mát và thỉnh thoảng có các buổi biểu diễn thủ công, làm bánh hoặc lễ hội dân gian. Mùa đông, các ngôi nhà gỗ phủ tuyết tạo nên khung cảnh rất đẹp để chụp ảnh.",
          "Dịp lễ hội cuối đông, du khách có thể xem trò chơi dân gian và thưởng thức bánh blini nóng. Lịch sự kiện thay đổi mỗi năm, hãy hỏi hướng dẫn viên trước chuyến đi.",
        ], [
          "Mùa hè: dạo rừng, xem làng nghề",
          "Mùa đông: cảnh tuyết, trượt dốc, trà nóng",
          "Lễ hội cuối đông: trò chơi dân gian và bánh blini",
        ]),
        sec("Kết hợp tham quan Taltsy", [
          "Cách hợp lý nhất là ghé Taltsy trên đường đi Listvyanka trong cùng một ngày. Như vậy bạn vừa tìm hiểu văn hóa vừa kịp ngắm hồ Baikal vào buổi chiều.",
          "Nếu đi cùng hướng dẫn viên nói tiếng Việt, những câu chuyện về từng ngôi nhà sẽ trở nên sinh động và dễ hiểu hơn nhiều. Đây là điểm đến rất hợp với gia đình có trẻ nhỏ.",
        ]),
      ],
    },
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
          "With a Vietnamese-speaking guide, the stories behind each house become far more vivid and easy to follow. It is a great stop for families with young children.",
        ]),
      ],
    },
  },
  {
    slug: "cho-trung-tam-irkutsk-am-thuc-dia-phuong",
    category: "irkutsk",
    cover: "market",
    daysAgo: 123,
    status: "published",
    views: 1640,
    vi: {
      title: "Chợ trung tâm Irkutsk: khám phá ẩm thực và đặc sản Siberia",
      excerpt: "Chợ trung tâm Irkutsk là nơi tuyệt vời để thấy đời sống thường ngày và thử đặc sản Siberia như cá omul, hạt thông, mật ong và quả mọng rừng.",
      coverAlt: "Quầy hàng cá hun khói, hạt thông và quả mọng tại chợ trung tâm Irkutsk",
      sections: [
        sec("Không khí chợ Irkutsk", [
          "Chợ trung tâm Irkutsk nằm gần khu phố cổ, dễ dàng kết hợp trong một buổi dạo thành phố. Bên trong là các dãy hàng thịt, cá, rau củ, sữa và quầy đồ khô bày biện gọn gàng.",
          "Người bán ở đây thường vui vẻ mời khách nếm thử trước khi mua. Đây là nơi bạn thấy rõ nhịp sống thường ngày của người dân Siberia.",
        ]),
        sec("Những đặc sản nên thử", [
          "Cá omul hun khói là đặc sản nổi tiếng nhất, có vị đậm, thơm mùi khói gỗ. Hạt thông Siberia rang hoặc tách sẵn là món ăn vặt quen thuộc và cũng là quà tặng được ưa chuộng.",
          "Mùa hè và mùa thu, chợ bày đầy quả mọng rừng như việt quất, lingonberry và hắc mai biển. Mật ong và trà thảo mộc Siberia cũng rất đáng để mua về.",
        ], [
          "Cá omul hun khói",
          "Hạt thông Siberia",
          "Quả mọng rừng và mứt quả mọng",
          "Mật ong và trà thảo mộc",
        ]),
        sec("Mua quà mang về Việt Nam", [
          "Hạt thông, trà thảo mộc, mật ong và mứt quả mọng là những món dễ bảo quản và mang theo. Với cá hun khói, hãy hỏi người bán cách đóng gói kín và kiểm tra quy định hành lý của hãng bay.",
          "Quy định mang thực phẩm qua hải quan có thể thay đổi, vì vậy hãy tìm hiểu kỹ trước khi mua số lượng lớn. Hướng dẫn viên có thể giúp bạn hỏi giá và chọn hàng chất lượng.",
        ]),
        sec("Mẹo nhỏ khi đi chợ", [
          "Nên đi vào buổi sáng khi hàng hóa tươi và chợ chưa quá đông. Mang theo túi riêng và một ít tiền mặt vì không phải quầy nào cũng nhận thanh toán điện tử.",
          "Học vài câu tiếng Nga đơn giản như cảm ơn hay bao nhiêu tiền sẽ khiến người bán thêm thiện cảm. Hãy luôn hỏi trước khi chụp ảnh người bán hàng.",
        ], [
          "Đi buổi sáng để chọn hàng tươi",
          "Mang tiền mặt mệnh giá nhỏ",
          "Xin phép trước khi chụp ảnh",
        ]),
      ],
    },
    en: {
      title: "Irkutsk Central Market: Discovering Siberian Food and Specialities",
      excerpt: "Irkutsk's central market is a great place to see daily life and try Siberian specialities like omul, pine nuts, honey and wild berries.",
      coverAlt: "Stalls with smoked fish, pine nuts and berries at Irkutsk central market",
      sections: [
        sec("The market atmosphere", [
          "Irkutsk's central market is close to the old town, so it fits easily into a city walk. Inside are neat rows of meat, fish, vegetables, dairy and dried goods.",
          "Vendors are usually happy to let you taste before buying. It is the best place to see the everyday rhythm of Siberian life.",
        ]),
        sec("Specialities to try", [
          "Smoked omul is the most famous speciality, rich and fragrant with wood smoke. Siberian pine nuts, roasted or shelled, are a favourite snack and a popular gift.",
          "In summer and autumn the stalls overflow with wild berries such as blueberries, lingonberries and sea buckthorn. Siberian honey and herbal teas are also well worth taking home.",
        ], [
          "Smoked omul",
          "Siberian pine nuts",
          "Wild berries and berry jams",
          "Honey and herbal teas",
        ]),
        sec("Gifts to take home", [
          "Pine nuts, herbal tea, honey and berry jam keep well and travel easily. For smoked fish, ask the vendor to vacuum-pack it and check your airline's baggage rules.",
          "Customs rules on food can change, so check before buying in large quantities. Your guide can help you ask prices and choose good-quality products.",
        ]),
        sec("Handy market tips", [
          "Go in the morning when produce is fresh and crowds are thinner. Bring your own bag and some cash, as not every stall accepts card or electronic payment.",
          "Learning a few Russian words like thank you or how much goes a long way with vendors. Always ask before photographing stallholders.",
        ], [
          "Go in the morning for the freshest produce",
          "Carry small-denomination cash",
          "Ask before taking photos",
        ]),
      ],
    },
  },
  {
    slug: "mot-ngay-dao-bo-trung-tam-irkutsk",
    category: "irkutsk",
    cover: "irkutsk",
    daysAgo: 170,
    status: "published",
    views: 980,
    vi: {
      title: "Một ngày dạo bộ Irkutsk: lịch trình gợi ý cho người mới đến",
      excerpt: "Chỉ có một ngày ở Irkutsk? Lịch trình đi bộ gợi ý qua bờ sông Angara, tu viện Znamensky, tàu phá băng Angara và Khu 130 trước khi ra hồ Baikal.",
      coverAlt: "Bờ kè sông Angara ở trung tâm Irkutsk với hàng cây và nhà thờ phía xa",
      sections: [
        sec("Buổi sáng: tu viện và bờ sông Angara", [
          "Hãy bắt đầu ngày mới ở tu viện Znamensky, một trong những công trình tôn giáo lâu đời của thành phố với mái vòm xanh đặc trưng. Không gian yên tĩnh buổi sáng rất hợp để chụp ảnh và cảm nhận nhịp sống chậm.",
          "Từ đây, đi bộ dọc bờ kè sông Angara về phía trung tâm. Dòng sông chảy ra từ hồ Baikal nên nước rất trong và mùa đông thường không đóng băng ở đoạn này.",
        ], [
          "Tu viện Znamensky",
          "Bờ kè sông Angara",
          "Quảng trường Kirov và khu nhà thờ cổ",
        ]),
        sec("Buổi trưa: trung tâm thành phố", [
          "Quảng trường Kirov là trung tâm hành chính, xung quanh có nhà thờ cổ và công viên nhỏ. Phố đi bộ Karl Marx và Uritskogo có nhiều quán ăn, cửa hàng và kiến trúc thế kỷ 19.",
          "Đây là lúc thích hợp để ăn trưa với các món Nga như súp borscht, pelmeni hoặc bánh mì nhân thịt. Nếu trời lạnh, một ly trà nóng với mứt quả mọng sẽ giúp bạn hồi sức.",
        ]),
        sec("Buổi chiều: tàu phá băng và Khu 130", [
          "Tàu phá băng Angara là con tàu lịch sử từng phục vụ trên hồ Baikal, nay trở thành bảo tàng. Bạn sẽ biết thêm về thời kỳ đường sắt xuyên Siberia phải chở tàu hỏa qua hồ trước khi có tuyến ven hồ.",
          "Cuối ngày, ghé Khu 130 để ngắm nhà gỗ lên đèn và ăn tối. Đây là kết thúc nhẹ nhàng trước khi bạn lên đường ra Baikal vào sáng hôm sau.",
        ], [
          "Bảo tàng tàu phá băng Angara",
          "Khu 130 lúc lên đèn",
          "Ăn tối với món Siberia",
        ]),
        sec("Lưu ý khi tự đi bộ", [
          "Trung tâm Irkutsk khá nhỏ gọn, nhưng một số điểm như tàu phá băng nằm xa hơn và nên đi taxi. Hãy cài ứng dụng bản đồ ngoại tuyến và lưu sẵn địa chỉ bằng chữ Nga.",
          "Nếu muốn nghe kể chuyện lịch sử chi tiết hơn, bạn có thể đặt một buổi đi bộ cùng hướng dẫn viên. Mùa đông, hãy rút ngắn lịch trình và nghỉ trong quán ấm thường xuyên hơn.",
        ]),
      ],
    },
    en: null,
  },
  {
    slug: "irkutsk-mua-dong-co-gi-choi",
    category: "irkutsk",
    cover: "irkutsk",
    daysAgo: 5,
    status: "pending",
    views: 120,
    vi: {
      title: "Irkutsk mùa đông có gì chơi? Gợi ý cho du khách Việt",
      excerpt: "Mùa đông Irkutsk lạnh sâu nhưng đầy sắc màu: phố nhà gỗ phủ tuyết, tượng băng, chợ lễ hội và những chuyến đi ngắn ra hồ Baikal đóng băng.",
      coverAlt: "Phố Irkutsk phủ tuyết với đèn lễ hội và nhà gỗ vào buổi tối mùa đông",
      sections: [
        sec("Cảm nhận mùa đông ở Irkutsk", [
          "Mùa đông ở Irkutsk thường kéo dài từ tháng 11 đến tháng 3, với những ngày lạnh sâu nhưng nhiều nắng và trời xanh. Không khí khô nên cái lạnh dễ chịu hơn nhiều người nghĩ nếu mặc đúng cách.",
          "Thành phố trang trí lộng lẫy dịp cuối năm, với đèn, cây thông và tượng băng ở các quảng trường. Đây là thời điểm lý tưởng để cảm nhận một mùa đông Nga đúng nghĩa.",
        ]),
        sec("Những hoạt động trong thành phố", [
          "Dạo Khu 130 và phố nhà gỗ phủ tuyết vào buổi tối là trải nghiệm rất đáng nhớ. Bạn cũng có thể ghé bảo tàng, nhà hát hoặc các quán cà phê ấm cúng để nghỉ chân.",
          "Bờ sông Angara mùa đông thường có hơi nước bốc lên tạo thành sương giá phủ trắng hàng cây. Buổi sáng lạnh nhất cũng là lúc cảnh này đẹp nhất.",
        ], [
          "Khu 130 lúc lên đèn",
          "Sương giá trên bờ sông Angara",
          "Bảo tàng và nhà hát",
          "Chợ lễ hội cuối năm",
        ]),
        sec("Đi ngắn từ Irkutsk", [
          "Listvyanka chỉ cách khoảng một giờ lái xe, nơi bạn có thể đi trên mặt hồ đóng băng ven bờ khi đã an toàn. Bảo tàng Taltsy trên đường đi cũng rất đẹp khi tuyết phủ.",
          "Từ tháng 2, nếu có thêm vài ngày, hãy ra Olkhon để ngắm băng xanh và hang băng. Lịch trình nên được điều chỉnh theo thời tiết thực tế cùng hướng dẫn viên.",
        ], [
          "Listvyanka và mặt hồ đóng băng",
          "Bảo tàng Taltsy phủ tuyết",
          "Olkhon và băng xanh từ tháng 2",
        ]),
        sec("Lưu ý cho du khách Việt", [
          "Mặc theo nguyên tắc nhiều lớp, đặc biệt chú ý giữ ấm tay, chân và tai. Nên chia thời gian ngoài trời thành nhiều đợt ngắn, xen kẽ với nghỉ ngơi trong nhà.",
          "Đường phố có thể trơn trượt, vì vậy hãy chọn giày đế bám tốt. Một hướng dẫn viên nói tiếng Việt sẽ giúp bạn chủ động hơn khi thời tiết thay đổi bất ngờ.",
        ]),
      ],
    },
    en: {
      title: "Irkutsk in Winter: What to Do on Your First Visit",
      excerpt: "Winter in Irkutsk is deeply cold but full of colour: snowy wooden streets, ice sculptures, festive markets and short trips to frozen Lake Baikal.",
      coverAlt: "Snowy Irkutsk street with festive lights and wooden houses on a winter evening",
      sections: [
        sec("Winter in Irkutsk", [
          "Winter in Irkutsk usually runs from November to March, with deep cold but plenty of sunshine and blue skies. The air is dry, so the cold is more bearable than many expect if you dress properly.",
          "The city is beautifully decorated around the New Year, with lights, fir trees and ice sculptures in the squares. It is the perfect time to experience a true Russian winter.",
        ]),
        sec("Things to do in the city", [
          "Walking through the 130th Quarter and snowy wooden streets in the evening is unforgettable. You can also warm up in museums, theatres or cosy cafés.",
          "In winter the Angara often steams, coating the trees along the embankment with white frost. The coldest mornings are when this scene looks its best.",
        ], [
          "The 130th Quarter after dark",
          "Hoarfrost along the Angara",
          "Museums and theatres",
          "End-of-year festive markets",
        ]),
        sec("Short trips from Irkutsk", [
          "Listvyanka is about an hour's drive away, where you can walk on the frozen lake near the shore once it is safe. The Taltsy museum on the way is lovely under snow.",
          "From February, if you have a few more days, head to Olkhon for blue ice and ice caves. Adjust the plan to the actual weather together with your guide.",
        ], [
          "Listvyanka and the frozen shoreline",
          "Snow-covered Taltsy museum",
          "Olkhon and blue ice from February",
        ]),
        sec("Tips for Vietnamese travellers", [
          "Dress in layers and pay special attention to keeping your hands, feet and ears warm. Split your time outdoors into short spells with breaks indoors.",
          "Streets can be icy, so choose shoes with good grip. A Vietnamese-speaking guide helps you adapt quickly when the weather changes unexpectedly.",
        ]),
      ],
    },
  },
  // ───────────────────────────── ALTAI ─────────────────────────────
  {
    slug: "cung-duong-chuysky-trakt-altai",
    category: "altai",
    cover: "altai-mountains",
    daysAgo: 27,
    status: "published",
    views: 4870,
    vi: {
      title: "Cung đường Chuysky Trakt: hành trình đẹp nhất xuyên Altai",
      excerpt: "Chuysky Trakt băng qua đèo núi, thung lũng sông và thảo nguyên Altai. Gợi ý những điểm dừng đẹp nhất và kinh nghiệm cho chuyến road trip đáng nhớ.",
      coverAlt: "Con đường uốn lượn qua thung lũng và dãy núi tuyết của Altai trên Chuysky Trakt",
      sections: [
        sec("Chuysky Trakt là gì?", [
          "Chuysky Trakt là tuyến đường bộ huyền thoại nối vùng đồng bằng Siberia với biên giới Mông Cổ, đi xuyên qua Cộng hòa Altai. Con đường men theo sông Katun rồi sông Chuya, vượt qua nhiều đèo núi cao.",
          "Nhiều tạp chí du lịch xếp đây vào nhóm những cung đường đẹp nhất nước Nga. Chỉ trong vài trăm cây số, cảnh quan thay đổi từ rừng thông xanh đến thảo nguyên khô và núi tuyết.",
        ]),
        sec("Những điểm dừng không thể bỏ qua", [
          "Đèo Seminsky và đèo Chike-Taman cho tầm nhìn bao quát những dãy núi trùng điệp. Nơi hợp lưu sông Katun và sông Chuya là khung cảnh đặc biệt với hai dòng nước khác màu chảy vào nhau.",
          "Xa hơn về phía đông, thảo nguyên Kurai mở ra trước dãy núi tuyết Bắc Chuya, đẹp nhất khi trời quang. Khu vực Kyzyl-Chin với những sườn đồi nhiều màu được nhiều người gọi vui là sao Hỏa của Altai.",
        ], [
          "Đèo Seminsky",
          "Đèo Chike-Taman",
          "Hợp lưu sông Katun và Chuya",
          "Thảo nguyên Kurai và dãy Bắc Chuya",
          "Đồi nhiều màu Kyzyl-Chin",
        ]),
        sec("Thời điểm lý tưởng", [
          "Cuối tháng 6 đến tháng 9 là mùa đẹp nhất để đi trọn cung đường, khi trời ấm và đường thuận lợi. Tháng 9 rừng thông rụng lá chuyển vàng, tạo nên sắc thu rực rỡ.",
          "Mùa đông vẫn có thể đi một số đoạn, nhưng thời tiết khắc nghiệt và ngày ngắn. Hãy kiểm tra điều kiện đường với hướng dẫn viên trước khi lên kế hoạch.",
        ]),
        sec("Kinh nghiệm cho chuyến road trip", [
          "Quãng đường dài và ít trạm dịch vụ ở phía đông, vì vậy nên đi xe có tài xế quen đường. Hãy chia hành trình thành nhiều ngày để có thời gian dừng chụp ảnh và đi bộ ngắn.",
          "Thời tiết trên núi thay đổi nhanh, ngay cả mùa hè cũng nên mang áo ấm và áo mưa. Sóng điện thoại có thể yếu ở nhiều đoạn, nên tải bản đồ ngoại tuyến trước khi đi.",
        ], [
          "Đi xe có tài xế địa phương",
          "Chia lộ trình thành 3–5 ngày",
          "Mang áo ấm và áo mưa",
          "Tải bản đồ ngoại tuyến",
        ]),
      ],
    },
    en: {
      title: "The Chuysky Trakt: Altai's Most Beautiful Road Trip",
      excerpt: "The Chuysky Trakt crosses mountain passes, river valleys and the Altai steppe. The best stops and practical tips for an unforgettable road trip.",
      coverAlt: "A winding road through valleys and snowy peaks of Altai on the Chuysky Trakt",
      sections: [
        sec("What is the Chuysky Trakt?", [
          "The Chuysky Trakt is a legendary road linking the Siberian lowlands with the Mongolian border through the Altai Republic. It follows the Katun and then the Chuya rivers, climbing over several high passes.",
          "Many travel magazines rank it among Russia's most scenic roads. Within a few hundred kilometres, the landscape shifts from green pine forest to dry steppe and snowy peaks.",
        ]),
        sec("Stops you shouldn't miss", [
          "The Seminsky and Chike-Taman passes offer sweeping views over endless ridges. The confluence of the Katun and Chuya is striking, with two differently coloured rivers flowing together.",
          "Further east, the Kurai steppe opens up beneath the snowy North Chuya range, best on a clear day. The colourful hills of Kyzyl-Chin are often jokingly called the Mars of Altai.",
        ], [
          "Seminsky Pass",
          "Chike-Taman Pass",
          "Katun and Chuya confluence",
          "Kurai steppe and the North Chuya range",
          "The colourful hills of Kyzyl-Chin",
        ]),
        sec("When to go", [
          "Late June to September is the best time to drive the whole route, with warm weather and good roads. In September the larches turn gold, creating a brilliant autumn palette.",
          "Some sections can be driven in winter, but conditions are harsh and days are short. Check road conditions with your guide before you make plans.",
        ]),
        sec("Road-trip tips", [
          "Distances are long and services are sparse in the east, so travel with a driver who knows the road. Spread the trip over several days to leave time for photos and short walks.",
          "Mountain weather changes quickly, so bring warm layers and a raincoat even in summer. Phone signal can be weak in many places, so download offline maps beforehand.",
        ], [
          "Travel with a local driver",
          "Plan 3–5 days for the route",
          "Pack warm layers and rain gear",
          "Download offline maps",
        ]),
      ],
    },
  },
  {
    slug: "ho-teletskoye-vien-ngoc-xanh-altai",
    category: "altai",
    cover: "altai-lake",
    daysAgo: 49,
    status: "published",
    views: 3360,
    vi: {
      title: "Hồ Teletskoye: viên ngọc xanh giữa núi rừng Altai",
      excerpt: "Teletskoye là hồ lớn nhất Altai, nằm giữa núi rừng taiga hoang sơ. Đi thuyền ngắm thác Korbu, ở nhà gỗ ven hồ và tận hưởng không khí trong lành.",
      coverAlt: "Mặt hồ Teletskoye xanh thẫm giữa những sườn núi phủ rừng taiga Altai",
      sections: [
        sec("Giới thiệu hồ Teletskoye", [
          "Teletskoye là hồ lớn nhất của vùng Altai, kéo dài giữa hai sườn núi phủ rừng taiga. Nước hồ sâu, lạnh và trong, đổi màu theo ánh sáng từ xanh lục đến xanh thẫm.",
          "Một phần bờ hồ thuộc khu bảo tồn thiên nhiên Altai, một phần của di sản thế giới Dãy núi Vàng Altai. Vì vậy, thiên nhiên ở đây vẫn giữ được vẻ hoang sơ hiếm có.",
        ]),
        sec("Đi thuyền khám phá hồ", [
          "Cách phổ biến nhất để ngắm hồ là đi thuyền từ các làng ven bờ phía bắc. Điểm dừng nổi tiếng là thác Korbu, chỉ đến được bằng đường thủy và một đoạn đi bộ ngắn trong rừng.",
          "Những chuyến dài hơn đi sâu về phía nam hồ, nơi núi cao hơn và ít người hơn. Thời gian và lịch thuyền phụ thuộc vào thời tiết, nên hãy hỏi trước với hướng dẫn viên.",
        ], [
          "Thác Korbu – điểm dừng phổ biến nhất",
          "Các vịnh nhỏ ven rừng",
          "Mũi đá ngắm toàn cảnh hồ",
        ]),
        sec("Lưu trú và trải nghiệm", [
          "Hai làng Artybash và Iogach ở đầu bắc hồ có nhiều nhà gỗ và khu nghỉ dưỡng nhỏ. Buổi tối, bạn có thể xông hơi banya, ngắm sao và nghe tiếng sóng vỗ nhẹ.",
          "Mùa hè hợp với đi bộ, câu cá và chèo thuyền, mùa thu có rừng đổi màu rất đẹp. Mùa đông, khung cảnh hồ tuyết trắng yên tĩnh nhưng nhiều dịch vụ có thể tạm nghỉ.",
        ], [
          "Ở nhà gỗ ven hồ",
          "Xông hơi banya kiểu Nga",
          "Đi bộ ngắn trong rừng taiga",
          "Ngắm sao đêm quang mây",
        ]),
        sec("Lưu ý khi đến Teletskoye", [
          "Thời tiết trên hồ có thể đổi nhanh, gió lớn khiến thuyền phải hủy chuyến. Hãy để dư ít nhất một ngày trong lịch trình để không bị gấp gáp.",
          "Mang theo thuốc chống côn trùng vào mùa hè và áo ấm cho chuyến đi thuyền. Tôn trọng các quy định của khu bảo tồn và không để lại rác trong rừng.",
        ]),
      ],
    },
    en: {
      title: "Lake Teletskoye: The Blue Jewel of the Altai Mountains",
      excerpt: "Teletskoye is Altai's largest lake, set among wild taiga. Take a boat to Korbu waterfall, stay in a lakeside cabin and breathe the clean mountain air.",
      coverAlt: "Deep blue Lake Teletskoye between taiga-covered slopes in Altai",
      sections: [
        sec("About Lake Teletskoye", [
          "Teletskoye is the largest lake in the Altai region, stretching between two forested mountain slopes. Its water is deep, cold and clear, shifting from green to dark blue with the light.",
          "Part of its shore belongs to the Altai Nature Reserve, which is included in the Golden Mountains of Altai World Heritage site. As a result, nature here remains remarkably wild.",
        ]),
        sec("Exploring by boat", [
          "The most popular way to see the lake is by boat from the villages on the northern shore. A classic stop is Korbu waterfall, reachable only by water and a short forest walk.",
          "Longer trips head further south, where the mountains are higher and there are fewer people. Boat times depend on the weather, so check with your guide beforehand.",
        ], [
          "Korbu waterfall – the most popular stop",
          "Quiet forest-lined bays",
          "Rocky capes with panoramic views",
        ]),
        sec("Where to stay and what to do", [
          "The villages of Artybash and Iogach at the northern end have many cabins and small lodges. In the evening you can enjoy a banya, stargaze and listen to the gentle waves.",
          "Summer is ideal for hiking, fishing and boating, while autumn brings beautiful changing forests. Winter is quiet and snowy, though many services may close for the season.",
        ], [
          "Stay in a lakeside cabin",
          "Try a Russian banya",
          "Take short walks in the taiga",
          "Stargaze on clear nights",
        ]),
        sec("Things to know", [
          "The weather on the lake can change fast, and strong winds sometimes cancel boat trips. Build at least one spare day into your itinerary so you are not rushed.",
          "Bring insect repellent in summer and warm clothes for boat trips. Respect the nature reserve's rules and leave no rubbish in the forest.",
        ]),
      ],
    },
  },
  {
    slug: "song-katun-va-chemal-altai",
    category: "altai",
    cover: "altai-lake",
    daysAgo: 88,
    status: "published",
    views: 2580,
    vi: {
      title: "Sông Katun và Chemal: dòng sông ngọc lam của Altai",
      excerpt: "Sông Katun nổi tiếng với màu ngọc lam rực rỡ vào mùa hè. Khám phá Chemal, đảo Patmos, cầu treo và trải nghiệm chèo bè vượt ghềnh ở Altai.",
      coverAlt: "Dòng sông Katun màu ngọc lam chảy giữa vách đá và rừng thông ở Altai",
      sections: [
        sec("Dòng sông màu ngọc lam", [
          "Sông Katun bắt nguồn từ các sông băng trên núi Belukha, đỉnh cao nhất Siberia, và chảy qua nhiều thung lũng đẹp của Altai. Mùa hè, nước băng tan mang theo khoáng chất làm sông có màu ngọc lam rất đặc trưng.",
          "Đây là một trong những dòng sông quan trọng và linh thiêng với người Altai. Dọc hai bờ là làng mạc, khu nghỉ dưỡng và những con đường mòn ven sông.",
        ]),
        sec("Khám phá vùng Chemal", [
          "Chemal là khu du lịch nổi tiếng bên sông Katun, dễ tiếp cận từ Gorno-Altaysk. Điểm nhấn là đảo Patmos nhỏ với nhà thờ gỗ trên đỉnh đá, nối với bờ bằng cầu treo.",
          "Gần đó còn có nhà máy thủy điện Chemal cũ, nay là điểm ngắm cảnh, và nhiều con đường đi bộ lên các mỏm đá cao. Buổi chiều, ánh nắng xiên làm màu nước càng thêm rực rỡ.",
        ], [
          "Đảo Patmos và nhà thờ trên đá",
          "Cầu treo bắc qua sông Katun",
          "Nhà máy thủy điện Chemal cũ",
          "Các điểm ngắm cảnh trên vách đá",
        ]),
        sec("Chèo bè vượt ghềnh trên Katun", [
          "Katun là điểm đến quen thuộc của dân chèo bè với nhiều đoạn ghềnh ở các cấp độ khác nhau. Người mới có thể chọn đoạn sông nhẹ nhàng cùng huấn luyện viên có kinh nghiệm.",
          "Luôn mặc áo phao, đội mũ bảo hiểm và lắng nghe kỹ hướng dẫn an toàn trước khi xuống nước. Nước sông rất lạnh dù là giữa mùa hè, vì vậy nên mặc đồ chuyên dụng do đơn vị tổ chức cung cấp.",
        ], [
          "Chọn đoạn sông phù hợp trình độ",
          "Luôn mặc áo phao và mũ bảo hiểm",
          "Chỉ đi cùng đơn vị có huấn luyện viên",
        ]),
        sec("Thời điểm và kinh nghiệm", [
          "Tháng 7 và tháng 8 là lúc sông có màu đẹp nhất và thời tiết ấm áp. Sang thu, nước trong hơn, rừng đổi màu vàng và ít khách hơn.",
          "Vùng Chemal khá đông vào cuối tuần mùa hè, nên đặt chỗ sớm hoặc đi vào ngày thường. Kết hợp Chemal với Chuysky Trakt sẽ cho bạn một hành trình Altai trọn vẹn.",
        ]),
      ],
    },
    en: {
      title: "The Katun River and Chemal: Altai's Turquoise River",
      excerpt: "The Katun River is famous for its brilliant turquoise colour in summer. Discover Chemal, Patmos Island, suspension bridges and rafting in Altai.",
      coverAlt: "Turquoise Katun River flowing between cliffs and pine forest in Altai",
      sections: [
        sec("A turquoise river", [
          "The Katun rises from the glaciers of Mount Belukha, Siberia's highest peak, and flows through many of Altai's finest valleys. In summer, glacial meltwater carries minerals that give the river its signature turquoise colour.",
          "It is one of the most important and sacred rivers for the Altai people. Villages, lodges and riverside trails line both banks.",
        ]),
        sec("Exploring Chemal", [
          "Chemal is a popular resort area on the Katun, easy to reach from Gorno-Altaysk. Its highlight is little Patmos Island, crowned with a wooden church and linked to the bank by a suspension bridge.",
          "Nearby, the old Chemal hydroelectric station is now a viewpoint, and trails lead up to high rocky outcrops. In the late afternoon, slanting sunlight makes the water glow even brighter.",
        ], [
          "Patmos Island and its clifftop church",
          "Suspension bridges over the Katun",
          "The old Chemal hydroelectric station",
          "Clifftop viewpoints",
        ]),
        sec("Rafting the Katun", [
          "The Katun is a well-known rafting river, with rapids of varying difficulty. Beginners can choose a gentler stretch with experienced instructors.",
          "Always wear a life jacket and helmet, and listen carefully to the safety briefing. The water is very cold even in midsummer, so wear the specialist gear provided by the operator.",
        ], [
          "Choose a section that matches your level",
          "Always wear a life jacket and helmet",
          "Go only with operators who provide instructors",
        ]),
        sec("When to go and tips", [
          "July and August bring the best river colour and warm weather. In autumn the water clears, the forests turn gold and there are fewer visitors.",
          "Chemal gets busy on summer weekends, so book early or visit on weekdays. Combine Chemal with the Chuysky Trakt for a complete Altai journey.",
        ]),
      ],
    },
  },
  {
    slug: "altai-mua-thu-sac-vang-rung-thong",
    category: "altai",
    cover: "altai-mountains",
    daysAgo: 110,
    status: "published",
    views: 1920,
    vi: {
      title: "Altai mùa thu: sắc vàng rừng thông rụng lá và núi tuyết",
      excerpt: "Tháng 9 là thời điểm Altai đẹp như tranh với rừng thông rụng lá vàng rực dưới chân núi tuyết. Gợi ý thời gian, điểm ngắm và trang phục phù hợp.",
      coverAlt: "Rừng thông rụng lá vàng rực trên sườn núi Altai dưới nền trời xanh",
      sections: [
        sec("Vì sao nên đến Altai vào mùa thu?", [
          "Vào khoảng giữa đến cuối tháng 9, rừng thông rụng lá ở Altai chuyển sang màu vàng óng, nổi bật trên nền núi đá và đỉnh núi phủ tuyết mới. Trời thu thường trong xanh, không khí khô ráo và mát mẻ.",
          "Lượng khách giảm hẳn so với mùa hè, các cung đường yên tĩnh hơn và dễ đặt chỗ hơn. Với người mê nhiếp ảnh, đây có lẽ là thời điểm đẹp nhất trong năm.",
        ]),
        sec("Những nơi ngắm thu đẹp nhất", [
          "Dọc Chuysky Trakt, đoạn qua đèo Seminsky và Chike-Taman có những sườn núi vàng trải dài. Thảo nguyên Kurai với dãy Bắc Chuya phủ tuyết phía sau là khung cảnh kinh điển của mùa thu Altai.",
          "Khu vực hồ Teletskoye cũng rất đẹp khi rừng hai bên bờ đổi màu và soi bóng xuống mặt nước. Vùng hồ Geyser nhỏ gần Aktash với những vân màu dưới đáy hồ là điểm dừng thú vị.",
        ], [
          "Đèo Seminsky và Chike-Taman",
          "Thảo nguyên Kurai",
          "Hồ Teletskoye",
          "Hồ Geyser gần Aktash",
        ]),
        sec("Chuẩn bị gì cho chuyến đi?", [
          "Biên độ nhiệt ngày đêm lớn, buổi trưa có thể ấm nhưng sáng sớm và đêm xuống dưới 0 độ ở vùng cao. Hãy mặc nhiều lớp, mang áo lông vũ mỏng, mũ len và găng tay.",
          "Ngày ngắn dần, nên lên lịch xuất phát sớm để tận dụng ánh sáng. Tuyết có thể rơi sớm trên đèo, hãy theo dõi thời tiết cùng hướng dẫn viên.",
        ], [
          "Áo lông vũ mỏng và áo gió",
          "Mũ len, găng tay",
          "Giày đi bộ chống nước",
          "Kem dưỡng ẩm cho không khí khô",
        ]),
        sec("Gợi ý lịch trình ngắn", [
          "Với 5 đến 6 ngày, bạn có thể đi dọc Chuysky Trakt đến Kurai, nghỉ vài đêm ở các làng ven đường rồi quay về qua Chemal. Nếu có thêm thời gian, hãy thêm hồ Teletskoye.",
          "Một hướng dẫn viên nói tiếng Việt quen thuộc vùng Altai sẽ giúp bạn chọn đúng điểm ngắm vào đúng giờ đẹp. Mùa thu ngắn, nên đặt kế hoạch sớm để không lỡ thời điểm rừng vàng.",
        ]),
      ],
    },
    en: {
      title: "Altai in Autumn: Golden Larches and Snowy Peaks",
      excerpt: "September is when Altai looks like a painting, with golden larch forests beneath fresh snow on the peaks. When to go, where to look and what to wear.",
      coverAlt: "Golden larch forest on an Altai mountainside under a blue sky",
      sections: [
        sec("Why visit Altai in autumn?", [
          "From mid to late September, Altai's larch forests turn a brilliant gold against rocky slopes and freshly snow-capped peaks. Autumn skies are often clear, with dry, cool air.",
          "There are far fewer visitors than in summer, so roads are quieter and bookings easier. For photographers, it may be the most beautiful time of year.",
        ]),
        sec("Best places to see autumn colours", [
          "Along the Chuysky Trakt, the Seminsky and Chike-Taman passes reveal long golden slopes. The Kurai steppe with the snowy North Chuya range behind it is the classic Altai autumn view.",
          "Lake Teletskoye is also lovely when the forests on both shores change colour and reflect in the water. The small Geyser Lake near Aktash, with its swirling patterns on the bottom, is a fun stop.",
        ], [
          "Seminsky and Chike-Taman passes",
          "The Kurai steppe",
          "Lake Teletskoye",
          "Geyser Lake near Aktash",
        ]),
        sec("What to pack", [
          "Temperatures swing widely: midday can be warm, while early mornings and nights drop below freezing in the highlands. Dress in layers and bring a light down jacket, a wool hat and gloves.",
          "Days are getting shorter, so start early to make the most of the light. Snow can arrive early on the passes, so keep an eye on the forecast with your guide.",
        ], [
          "Light down jacket and windbreaker",
          "Wool hat and gloves",
          "Waterproof hiking shoes",
          "Moisturiser for the dry air",
        ]),
        sec("A short itinerary idea", [
          "With 5–6 days you can drive the Chuysky Trakt to Kurai, spend a few nights in roadside villages and return via Chemal. With more time, add Lake Teletskoye.",
          "A Vietnamese-speaking guide who knows Altai well will help you reach the right viewpoints at the right time of day. The golden season is short, so plan early so you do not miss it.",
        ]),
      ],
    },
  },
  {
    slug: "cach-di-chuyen-den-altai",
    category: "altai",
    cover: "altai-mountains",
    daysAgo: 195,
    status: "published",
    views: 760,
    vi: {
      title: "Cách di chuyển đến Altai: hướng dẫn cho du khách Việt",
      excerpt: "Altai rộng lớn và nằm xa các thành phố lớn. Tổng hợp các cách di chuyển phổ biến qua Novosibirsk, Barnaul hay Gorno-Altaysk để bạn lên kế hoạch dễ dàng hơn.",
      coverAlt: "Xe địa hình đỗ bên đường núi Altai với thung lũng rộng phía dưới",
      sections: [
        sec("Altai nằm ở đâu?", [
          "Vùng núi Altai nằm ở phía nam Siberia, gần nơi giáp ranh của Nga, Mông Cổ, Trung Quốc và Kazakhstan. Phía Nga gồm Cộng hòa Altai và vùng Altai Krai với thủ phủ Barnaul.",
          "Phần lớn cảnh đẹp nổi tiếng như Chuysky Trakt, sông Katun hay hồ Teletskoye thuộc Cộng hòa Altai. Vì địa hình núi non, việc di chuyển chủ yếu bằng đường bộ.",
        ]),
        sec("Các cửa ngõ phổ biến", [
          "Novosibirsk là thành phố lớn với nhiều kết nối hàng không, từ đây có thể đi xe về phía nam vào Altai. Barnaul và Gorno-Altaysk gần vùng núi hơn, giúp rút ngắn quãng đường bộ.",
          "Lựa chọn cửa ngõ phụ thuộc vào lịch bay và lộ trình bạn muốn đi. Hãy kiểm tra các chuyến bay và nối chuyến hiện hành cùng đơn vị tổ chức tour.",
        ], [
          "Novosibirsk – nhiều chuyến bay, đường bộ dài hơn",
          "Barnaul – trung điểm thuận tiện",
          "Gorno-Altaysk – gần vùng núi nhất",
        ]),
        sec("Di chuyển trong Altai", [
          "Trong vùng núi, cách thuận tiện nhất là đi xe riêng có tài xế địa phương hoặc xe theo tour. Xe buýt có tồn tại trên các tuyến chính nhưng không linh hoạt để dừng ngắm cảnh.",
          "Một số đoạn đường hẹp và quanh co, đòi hỏi tài xế quen đường. Nên tránh lái xe đêm vì đường núi tối và có thể có gia súc đi lại.",
        ], [
          "Xe riêng có tài xế địa phương",
          "Xe tour theo nhóm",
          "Xe buýt trên một số tuyến chính",
        ]),
        sec("Kết hợp Altai với hồ Baikal", [
          "Nhiều du khách muốn đi cả Altai và Baikal trong một chuyến. Hai vùng cách nhau khá xa, vì vậy thường cần một chặng bay hoặc một đoạn tàu dài nối giữa.",
          "Với lịch trình 10 ngày trở lên, việc kết hợp là khả thi nếu được sắp xếp hợp lý. Hướng dẫn viên có thể giúp bạn cân đối thời gian để không quá mệt.",
        ]),
      ],
    },
    en: null,
  },
  {
    slug: "trekking-altai-cho-nguoi-moi-bat-dau",
    category: "altai",
    cover: "altai-mountains",
    daysAgo: 8,
    status: "draft",
    views: 95,
    vi: {
      title: "Trekking Altai cho người mới: chuẩn bị gì và đi đâu?",
      excerpt: "Altai có nhiều cung trekking đẹp phù hợp cả người mới. Gợi ý cung đường dễ, cách chuẩn bị thể lực, hành lý và lưu ý an toàn khi đi núi.",
      coverAlt: "Nhóm người đi bộ trên đường mòn giữa đồng cỏ và núi đá Altai",
      sections: [
        sec("Altai có hợp với người mới trekking?", [
          "Altai có rất nhiều cung đường với độ khó khác nhau, từ đi bộ nửa ngày đến hành trình nhiều ngày qua đèo cao. Người mới hoàn toàn có thể bắt đầu với những cung ngắn, có đường mòn rõ ràng.",
          "Điều quan trọng là chọn cung đường phù hợp với thể lực và đi cùng người dẫn đường có kinh nghiệm. Thời tiết núi thay đổi nhanh nên sự chuẩn bị luôn cần kỹ lưỡng.",
        ]),
        sec("Một số cung đường dễ", [
          "Quanh Chemal có nhiều đường mòn ngắn lên các mỏm đá ngắm sông Katun. Khu vực hồ Teletskoye có những tuyến đi bộ trong rừng kết hợp đi thuyền.",
          "Với người đã quen đi bộ, các tuyến quanh thung lũng gần Aktash là bước tiếp theo hợp lý. Hãy luôn hỏi tình trạng đường mòn trước khi xuất phát.",
        ], [
          "Đường mòn quanh Chemal",
          "Tuyến rừng ven hồ Teletskoye",
          "Các thung lũng gần Aktash",
        ]),
        sec("Chuẩn bị thể lực và hành lý", [
          "Trước chuyến đi vài tuần, hãy tập đi bộ đường dài, leo cầu thang hoặc chạy nhẹ để làm quen. Một đôi giày trekking đã đi quen sẽ giúp bạn tránh phồng chân.",
          "Ba lô nên gọn nhẹ với áo mưa, áo ấm, nước, đồ ăn nhẹ và bộ sơ cứu cơ bản. Đừng quên kem chống nắng và thuốc chống côn trùng.",
        ], [
          "Giày trekking đã đi quen",
          "Áo mưa và áo giữ nhiệt",
          "Nước, đồ ăn nhẹ giàu năng lượng",
          "Bộ sơ cứu cơ bản",
        ]),
        sec("An toàn khi đi núi", [
          "Luôn thông báo lộ trình cho người khác và không tách đoàn. Sóng điện thoại thường yếu, vì vậy hãy tải bản đồ ngoại tuyến và mang pin dự phòng.",
          "Nếu thấy mệt hoặc thời tiết xấu đi, hãy sẵn sàng quay lại. Đi núi an toàn quan trọng hơn mọi bức ảnh đẹp.",
        ]),
      ],
    },
    en: null,
  },
  // ───────────────────────────── TÀU XUYÊN SIBERIA ─────────────────────────────
  {
    slug: "tau-xuyen-siberia-chang-moscow-irkutsk",
    category: "tau-xuyen-siberia",
    cover: "train",
    daysAgo: 16,
    status: "published",
    views: 7340,
    vi: {
      title: "Tàu xuyên Siberia chặng Moscow – Irkutsk: kinh nghiệm thực tế",
      excerpt: "Chặng Moscow – Irkutsk kéo dài nhiều ngày đêm, băng qua dãy Ural và những cánh rừng taiga bất tận. Kinh nghiệm chuẩn bị để hành trình thật trọn vẹn.",
      coverAlt: "Đoàn tàu xuyên Siberia chạy qua rừng bạch dương dưới bầu trời xanh",
      sections: [
        sec("Tổng quan chặng Moscow – Irkutsk", [
          "Tuyến đường sắt xuyên Siberia nối Moscow với Vladivostok, là một trong những tuyến đường sắt dài nhất thế giới. Chặng Moscow – Irkutsk chiếm hơn một nửa hành trình và thường mất khoảng ba đến bốn ngày tùy chuyến.",
          "Bạn sẽ đi qua dãy Ural, ranh giới giữa châu Âu và châu Á, rồi xuyên qua các thành phố lớn như Yekaterinburg, Novosibirsk và Krasnoyarsk. Lịch tàu và thời gian chạy cụ thể nên kiểm tra với hướng dẫn viên vì có thể thay đổi theo mùa.",
        ]),
        sec("Cảnh sắc dọc đường", [
          "Phần lớn hành trình là những cánh rừng bạch dương, thông và thảo nguyên trải dài đến tận chân trời. Thỉnh thoảng tàu băng qua những cây cầu lớn bắc qua các con sông như Ob hay Yenisei.",
          "Những ngôi làng nhà gỗ nhỏ, nhà ga cổ và cảnh hoàng hôn trên đồng cỏ khiến nhiều người ngồi bên cửa sổ hàng giờ liền. Mỗi mùa mang lại một bức tranh khác nhau, từ xanh mướt mùa hè đến trắng xóa mùa đông.",
        ], [
          "Dãy Ural – ranh giới Âu Á",
          "Cầu sông Ob gần Novosibirsk",
          "Sông Yenisei ở Krasnoyarsk",
          "Rừng taiga bất tận",
        ]),
        sec("Có nên dừng chân giữa đường?", [
          "Đi thẳng một mạch là trải nghiệm đặc biệt, nhưng chia chặng giúp bạn đỡ mệt và khám phá thêm thành phố. Yekaterinburg, Novosibirsk và Krasnoyarsk đều là những điểm dừng thú vị.",
          "Nếu dừng chân, bạn sẽ cần đặt vé từng đoạn và sắp xếp chỗ ở tại mỗi thành phố. Hướng dẫn viên có thể giúp tính toán lịch trình để các chặng nối với nhau hợp lý.",
        ], [
          "Yekaterinburg – thành phố bên dãy Ural",
          "Novosibirsk – thành phố lớn nhất Siberia",
          "Krasnoyarsk – khu bảo tồn Stolby",
        ]),
        sec("Kinh nghiệm cho người đi lần đầu", [
          "Hãy chuẩn bị tinh thần cho việc ở trên tàu nhiều ngày với không gian nhỏ. Mang theo sách, phim tải sẵn, đồ ăn nhẹ và một chiếc cốc riêng để pha trà.",
          "Múi giờ thay đổi liên tục khi tàu đi về phía đông, nên hãy để ý giờ ghi trên vé và giờ địa phương. Đến Irkutsk, bạn sẽ thấy mọi mệt mỏi đều xứng đáng khi đứng trước hồ Baikal.",
        ]),
      ],
    },
    en: {
      title: "Trans-Siberian Railway, Moscow to Irkutsk: A Practical Guide",
      excerpt: "The Moscow–Irkutsk leg takes several days and nights, crossing the Urals and endless taiga. Here is how to prepare for a smooth, rewarding journey.",
      coverAlt: "A Trans-Siberian train passing through birch forest under a blue sky",
      sections: [
        sec("The Moscow–Irkutsk leg at a glance", [
          "The Trans-Siberian Railway links Moscow with Vladivostok and is one of the longest railway lines in the world. The Moscow–Irkutsk leg covers more than half of the route and usually takes about three to four days, depending on the train.",
          "You cross the Ural Mountains, the boundary between Europe and Asia, and pass through big cities such as Yekaterinburg, Novosibirsk and Krasnoyarsk. Check exact schedules and journey times with your guide, as they can change by season.",
        ]),
        sec("Scenery along the way", [
          "Most of the trip is birch and pine forest and steppe stretching to the horizon. Now and then the train crosses huge bridges over rivers like the Ob and the Yenisei.",
          "Little wooden villages, old stations and sunsets over the grasslands keep many passengers glued to the window for hours. Each season paints a different picture, from lush summer green to winter white.",
        ], [
          "The Urals – Europe meets Asia",
          "The Ob bridge near Novosibirsk",
          "The Yenisei at Krasnoyarsk",
          "Endless taiga",
        ]),
        sec("Should you stop along the way?", [
          "Riding straight through is a unique experience, but breaking the journey makes it less tiring and lets you see more cities. Yekaterinburg, Novosibirsk and Krasnoyarsk all make interesting stops.",
          "If you stop, you will need separate tickets for each leg and accommodation in each city. Your guide can help plan the timing so the connections work smoothly.",
        ], [
          "Yekaterinburg – a city in the Urals",
          "Novosibirsk – Siberia's largest city",
          "Krasnoyarsk – the Stolby nature reserve",
        ]),
        sec("Tips for first-timers", [
          "Prepare yourself for several days in a small space. Bring books, downloaded films, snacks and your own mug for tea.",
          "Time zones keep changing as you head east, so pay attention to the time printed on your ticket and the local time. When you reach Irkutsk and stand before Lake Baikal, every tired moment will feel worth it.",
        ]),
      ],
    },
  },
  {
    slug: "chon-hang-giuong-tau-xuyen-siberia",
    category: "tau-xuyen-siberia",
    cover: "train",
    daysAgo: 42,
    status: "published",
    views: 5610,
    vi: {
      title: "Chọn hạng giường tàu xuyên Siberia: platskart, kupe hay SV?",
      excerpt: "Tàu xuyên Siberia có nhiều hạng giường với mức riêng tư và tiện nghi khác nhau. So sánh platskart, kupe và SV để chọn chỗ phù hợp nhất cho bạn.",
      coverAlt: "Khoang giường nằm bốn chỗ trên tàu xuyên Siberia với bàn nhỏ cạnh cửa sổ",
      sections: [
        sec("Platskart – toa giường nằm mở", [
          "Platskart là toa giường nằm không có cửa ngăn, các giường xếp thành từng cụm mở dọc theo toa. Đây là lựa chọn tiết kiệm và cũng là nơi bạn dễ trò chuyện, giao lưu với người dân địa phương nhất.",
          "Bù lại, không gian riêng tư hạn chế và toa có thể khá ồn vào ban ngày. Platskart hợp với du khách trẻ, đi chặng ngắn hoặc muốn trải nghiệm đời sống thường ngày trên tàu.",
        ], [
          "Ưu điểm: tiết kiệm, nhiều cơ hội giao lưu",
          "Nhược điểm: ít riêng tư, ồn hơn",
          "Phù hợp: chặng ngắn, người thích trải nghiệm",
        ]),
        sec("Kupe – khoang bốn giường", [
          "Kupe là khoang có cửa đóng với bốn giường, hai tầng mỗi bên. Đây là lựa chọn phổ biến nhất của du khách quốc tế vì cân bằng giữa riêng tư và chi phí.",
          "Nếu đi nhóm bốn người, bạn có thể đặt trọn một khoang để thoải mái như phòng riêng. Giường tầng dưới tiện ngồi ngắm cảnh hơn, còn giường tầng trên yên tĩnh hơn vào ban đêm.",
        ], [
          "Ưu điểm: riêng tư, khóa cửa được",
          "Phù hợp: gia đình, nhóm bạn bốn người",
          "Mẹo: nhóm bốn người nên đặt trọn khoang",
        ]),
        sec("SV và các hạng cao cấp", [
          "SV là khoang hai giường, rộng rãi và yên tĩnh hơn, phù hợp với cặp đôi hoặc người lớn tuổi. Một số đoàn tàu còn có hạng cao cấp hơn với tiện nghi riêng.",
          "Tiện nghi cụ thể khác nhau giữa các đoàn tàu và toa. Hãy hỏi hướng dẫn viên về loại toa của chuyến bạn chọn trước khi đặt vé.",
        ]),
        sec("Nên chọn hạng nào?", [
          "Với hành trình nhiều ngày như Moscow – Irkutsk, phần lớn du khách Việt chọn kupe để vừa thoải mái vừa hợp lý về chi phí. Người lớn tuổi hoặc cần nghỉ ngơi nhiều nên cân nhắc SV.",
          "Nếu bạn chỉ đi chặng ngắn vài giờ, platskart là cách tuyệt vời để cảm nhận không khí tàu Nga. Giá vé thay đổi theo mùa và thời điểm đặt, vì vậy hãy kiểm tra giá hiện hành trước khi quyết định.",
        ]),
      ],
    },
    en: {
      title: "Choosing a Trans-Siberian Berth: Platskart, Kupe or SV?",
      excerpt: "Trans-Siberian trains offer several berth classes with different levels of privacy and comfort. Compare platskart, kupe and SV to find the best fit.",
      coverAlt: "A four-berth Trans-Siberian compartment with a small table by the window",
      sections: [
        sec("Platskart – open sleeper carriage", [
          "Platskart is an open sleeper carriage without doors, with bunks arranged in open bays along the car. It is the budget option and the easiest place to chat with local travellers.",
          "On the downside, privacy is limited and the carriage can be noisy during the day. Platskart suits younger travellers, short legs or anyone wanting to see everyday life on board.",
        ], [
          "Pros: affordable, plenty of social contact",
          "Cons: little privacy, noisier",
          "Best for: short legs and curious travellers",
        ]),
        sec("Kupe – four-berth compartment", [
          "Kupe is a closed compartment with four berths, two upper and two lower. It is the most popular choice among international travellers, balancing privacy and cost.",
          "If you are a group of four, book the whole compartment and treat it like a private room. Lower berths are better for sitting and watching the view, while upper berths are quieter at night.",
        ], [
          "Pros: private and lockable",
          "Best for: families and groups of four",
          "Tip: groups of four should book the whole compartment",
        ]),
        sec("SV and premium classes", [
          "SV is a two-berth compartment, more spacious and quieter, ideal for couples or older travellers. Some trains also offer higher classes with private facilities.",
          "Amenities vary between trains and carriages. Ask your guide about the carriage type on your chosen train before booking.",
        ]),
        sec("Which class should you choose?", [
          "For multi-day journeys like Moscow–Irkutsk, most Vietnamese travellers choose kupe for comfort at a reasonable cost. Older travellers or those needing more rest should consider SV.",
          "For a short leg of a few hours, platskart is a great way to soak up the atmosphere of a Russian train. Fares change with the season and booking time, so check current prices before you decide.",
        ]),
      ],
    },
  },
  {
    slug: "cuoc-song-tren-tau-xuyen-siberia",
    category: "tau-xuyen-siberia",
    cover: "train-winter",
    daysAgo: 73,
    status: "published",
    views: 4090,
    vi: {
      title: "Cuộc sống trên tàu xuyên Siberia: ăn, ngủ và giết thời gian",
      excerpt: "Nhiều ngày trên tàu xuyên Siberia sẽ thế nào? Từ bình nước nóng samovar, toa ăn, những lần dừng ga đến cách giết thời gian – tất cả có trong bài này.",
      coverAlt: "Cốc trà trong giá đỡ kim loại đặt trên bàn cạnh cửa sổ tàu nhìn ra rừng tuyết",
      sections: [
        sec("Người phụ trách toa và bình nước nóng", [
          "Mỗi toa có người phụ trách, thường gọi là provodnik hoặc provodnitsa, lo vé, chăn ga và giữ toa sạch sẽ. Họ là người bạn nên hỏi khi cần thông tin về ga dừng hay thời gian dừng.",
          "Ở đầu toa luôn có bình nước nóng lớn, gần giống samovar, để hành khách pha trà, mì hay cháo ăn liền. Những chiếc cốc thủy tinh đặt trong giá đỡ kim loại là hình ảnh kinh điển của tàu Nga.",
        ]),
        sec("Ăn uống trên tàu", [
          "Phần lớn tàu đường dài có toa ăn phục vụ các món Nga đơn giản như súp, thịt hầm hay salad. Tuy nhiên, nhiều hành khách chọn tự mang đồ ăn để tiết kiệm và linh hoạt hơn.",
          "Tại các ga dừng lâu, đôi khi có quầy bán bánh, nước và đồ ăn vặt. Hãy luôn hỏi người phụ trách toa thời gian dừng để không bị lỡ tàu.",
        ], [
          "Mì, cháo, súp ăn liền",
          "Bánh mì, phô mai, xúc xích",
          "Trái cây và hạt khô",
          "Trà, cà phê gói và cốc riêng",
        ]),
        sec("Giết thời gian thế nào?", [
          "Ngắm cảnh qua cửa sổ là hoạt động chính, nhưng bạn cũng nên chuẩn bị sách, phim, nhạc tải sẵn vì sóng điện thoại không ổn định. Chơi bài, viết nhật ký hay học vài câu tiếng Nga cũng giúp thời gian trôi nhanh.",
          "Hành khách Nga thường thân thiện và sẵn lòng chia sẻ đồ ăn, câu chuyện. Một nụ cười và vài lời chào đơn giản có thể mở ra những cuộc trò chuyện đáng nhớ.",
        ], [
          "Tải sẵn phim, nhạc, sách điện tử",
          "Mang bộ bài hoặc trò chơi nhỏ",
          "Học vài câu tiếng Nga cơ bản",
        ]),
        sec("Vệ sinh và giấc ngủ", [
          "Mỗi toa có nhà vệ sinh ở hai đầu, nhưng thường không có phòng tắm ở các hạng phổ thông. Khăn ướt, dầu gội khô và dép đi trong toa sẽ giúp bạn thoải mái hơn nhiều.",
          "Toa tàu mùa đông khá ấm, đôi khi hơi nóng, nên mặc đồ mỏng bên trong và giữ áo ấm cho lúc xuống ga. Bịt mắt và nút tai là hai món nhỏ giúp bạn ngủ ngon hơn.",
        ]),
      ],
    },
    en: {
      title: "Life on the Trans-Siberian: Eating, Sleeping and Passing Time",
      excerpt: "What are several days on the Trans-Siberian really like? From the hot-water boiler and dining car to station stops and ways to pass the time.",
      coverAlt: "A glass of tea in a metal holder on a train table overlooking snowy forest",
      sections: [
        sec("Carriage attendants and the hot-water boiler", [
          "Each carriage has an attendant, known as a provodnik or provodnitsa, who checks tickets, hands out bedding and keeps the car clean. They are the person to ask about upcoming stations and stop times.",
          "At the end of every carriage there is a large hot-water boiler, a little like a samovar, for tea, instant noodles or porridge. Glasses in metal holders are a classic image of Russian trains.",
        ]),
        sec("Eating on board", [
          "Most long-distance trains have a dining car serving simple Russian dishes like soup, stew or salad. Still, many passengers bring their own food to save money and stay flexible.",
          "At longer stops there are sometimes kiosks selling pastries, drinks and snacks. Always ask the attendant how long the stop is so you do not miss the train.",
        ], [
          "Instant noodles, porridge and soup",
          "Bread, cheese and sausage",
          "Fruit and nuts",
          "Tea, coffee sachets and your own mug",
        ]),
        sec("How to pass the time", [
          "Watching the scenery is the main activity, but bring books, films and music downloaded in advance, as mobile signal is patchy. Card games, journaling or learning some Russian also make time fly.",
          "Russian passengers are often friendly and happy to share food and stories. A smile and a simple greeting can lead to memorable conversations.",
        ], [
          "Download films, music and e-books",
          "Bring a deck of cards or a small game",
          "Learn a few basic Russian phrases",
        ]),
        sec("Washing and sleeping", [
          "Each carriage has toilets at both ends, but standard classes usually have no shower. Wet wipes, dry shampoo and slippers will make you much more comfortable.",
          "Carriages are warm in winter, sometimes even hot, so wear light clothes inside and keep a warm jacket for platform stops. An eye mask and earplugs are two small items that greatly improve sleep.",
        ]),
      ],
    },
  },
  {
    slug: "chang-irkutsk-ulan-ude-tau-xuyen-siberia",
    category: "tau-xuyen-siberia",
    cover: "train",
    daysAgo: 102,
    status: "published",
    views: 2330,
    vi: {
      title: "Chặng Irkutsk – Ulan-Ude: đoạn đẹp nhất tàu xuyên Siberia",
      excerpt: "Từ Irkutsk đến Ulan-Ude, tàu xuyên Siberia men theo bờ nam hồ Baikal suốt nhiều giờ. Kinh nghiệm chọn chỗ ngồi và khám phá thủ phủ Buryatia.",
      coverAlt: "Đường ray chạy sát bờ hồ Baikal với mặt nước xanh và núi phía xa",
      sections: [
        sec("Vì sao chặng này đặc biệt?", [
          "Sau khi rời Irkutsk, tàu vượt qua vùng đồi núi rồi đổ xuống Slyudyanka ở mũi nam hồ Baikal. Từ đây, đường ray chạy sát mép nước suốt nhiều giờ, mang lại những khung cảnh hồ tuyệt đẹp ngay bên cửa sổ.",
          "Nhiều người coi đây là đoạn đẹp nhất của toàn tuyến xuyên Siberia. Chặng đi không quá dài nên rất hợp để thử cảm giác đi tàu Nga nếu bạn không có nhiều thời gian.",
        ]),
        sec("Mẹo chọn chỗ và chụp ảnh", [
          "Khi đi từ Irkutsk về phía Ulan-Ude, hồ Baikal nằm ở phía bên trái theo hướng tàu chạy trong phần lớn hành trình. Hãy hỏi kỹ khi đặt vé để chọn được chỗ phía cửa sổ nhìn ra hồ.",
          "Đi tàu ban ngày là điều bắt buộc nếu bạn muốn ngắm cảnh. Cửa sổ tàu có thể phản chiếu, vì vậy hãy áp sát ống kính vào kính và tắt đèn flash.",
        ], [
          "Chọn chuyến chạy ban ngày",
          "Hỏi chỗ ngồi phía hồ khi đặt vé",
          "Áp ống kính sát kính cửa sổ khi chụp",
        ]),
        sec("Khám phá Ulan-Ude", [
          "Ulan-Ude là thủ phủ của Cộng hòa Buryatia, nơi văn hóa Nga và Buryat hòa quyện. Quảng trường trung tâm có tượng đầu Lenin khổng lồ, một biểu tượng quen thuộc của thành phố.",
          "Cách thành phố không xa là thiền viện Ivolginsky, trung tâm Phật giáo quan trọng của nước Nga. Bạn cũng có thể thăm bảo tàng dân tộc học ngoài trời và thưởng thức ẩm thực Buryat.",
        ], [
          "Quảng trường trung tâm và tượng đầu Lenin",
          "Thiền viện Ivolginsky",
          "Bảo tàng dân tộc học ngoài trời",
          "Ẩm thực Buryat: buuzy, trà sữa",
        ]),
        sec("Lên kế hoạch cho chặng đi", [
          "Bạn có thể đi một chiều bằng tàu rồi quay về Irkutsk bằng xe hoặc tiếp tục hành trình về phía đông. Nhiều du khách kết hợp chặng này với tuyến Circum-Baikal để có thêm góc nhìn khác về hồ.",
          "Lịch tàu thay đổi theo mùa, hãy kiểm tra với hướng dẫn viên để chọn chuyến phù hợp nhất. Ở lại Ulan-Ude ít nhất một đêm sẽ giúp chuyến đi thong thả hơn.",
        ]),
      ],
    },
    en: {
      title: "Irkutsk to Ulan-Ude: The Most Scenic Trans-Siberian Leg",
      excerpt: "Between Irkutsk and Ulan-Ude, the Trans-Siberian hugs Lake Baikal's southern shore for hours. How to pick your seat and what to see in the Buryat capital.",
      coverAlt: "Railway tracks running along the shore of Lake Baikal with mountains in the distance",
      sections: [
        sec("Why this leg is special", [
          "After leaving Irkutsk, the train crosses hilly country and descends to Slyudyanka at Baikal's southern tip. From there, the line runs right along the water's edge for hours, with stunning lake views from the window.",
          "Many consider it the most beautiful part of the entire Trans-Siberian. The journey is not too long, making it perfect for trying a Russian train when time is short.",
        ]),
        sec("Seat and photo tips", [
          "Travelling from Irkutsk towards Ulan-Ude, the lake is on the left-hand side in the direction of travel for most of the way. Ask carefully when booking so you get a window on the lake side.",
          "A daytime train is a must if you want the views. Train windows reflect, so press your lens against the glass and turn off the flash.",
        ], [
          "Choose a daytime departure",
          "Ask for the lake side when booking",
          "Press your lens to the glass when shooting",
        ]),
        sec("Exploring Ulan-Ude", [
          "Ulan-Ude is the capital of the Republic of Buryatia, where Russian and Buryat cultures blend. Its main square features a giant Lenin head, one of the city's best-known landmarks.",
          "Not far from the city is the Ivolginsky Datsan, an important centre of Buddhism in Russia. You can also visit the open-air ethnographic museum and enjoy Buryat cuisine.",
        ], [
          "Main square and the giant Lenin head",
          "Ivolginsky Datsan",
          "Open-air ethnographic museum",
          "Buryat food: buuzy and milk tea",
        ]),
        sec("Planning the leg", [
          "You can take the train one way and return to Irkutsk by road, or continue east. Many travellers pair this leg with the Circum-Baikal line for another perspective on the lake.",
          "Schedules change by season, so check with your guide to pick the best train. Staying at least one night in Ulan-Ude makes the trip much more relaxed.",
        ]),
      ],
    },
  },
  {
    slug: "tau-xuyen-siberia-mua-dong-trai-nghiem",
    category: "tau-xuyen-siberia",
    cover: "train-winter",
    daysAgo: 156,
    status: "published",
    views: 1450,
    vi: {
      title: "Tàu xuyên Siberia mùa đông: hành trình qua xứ sở tuyết trắng",
      excerpt: "Đi tàu xuyên Siberia mùa đông là trải nghiệm có một không hai: rừng tuyết, nhà ga đóng băng và trà nóng bên cửa sổ. Những điều cần biết trước khi đi.",
      coverAlt: "Đoàn tàu phủ sương giá dừng ở nhà ga Siberia giữa trời tuyết",
      sections: [
        sec("Vẻ đẹp mùa đông qua khung cửa sổ", [
          "Mùa đông, những cánh rừng bạch dương và thông phủ tuyết trắng trải dài suốt hàng nghìn cây số. Ánh nắng thấp chiếu qua lớp sương giá tạo nên những khung cảnh lấp lánh khó quên.",
          "Sông ngòi đóng băng, làng mạc khói bếp bay lên từ mái nhà gỗ, tất cả như một bộ phim chậm. Đây là lúc tuyến xuyên Siberia mang đúng vẻ đẹp mà nhiều người vẫn hình dung.",
        ]),
        sec("Bên trong toa tàu mùa đông", [
          "Toa tàu được sưởi ấm nên bên trong thường dễ chịu, đôi khi khá nóng. Bạn chỉ cần mặc đồ mỏng thoải mái, còn áo khoác dày để dành cho lúc xuống sân ga.",
          "Không khí trong toa khá khô, vì vậy hãy uống nhiều nước và mang kem dưỡng ẩm, son dưỡng môi. Một chiếc khăn nhỏ làm ẩm treo cạnh giường cũng giúp bạn dễ chịu hơn khi ngủ.",
        ], [
          "Đồ mặc trong toa: áo thun, quần mềm, dép",
          "Áo khoác dày, mũ, găng để xuống ga",
          "Kem dưỡng ẩm và son dưỡng",
          "Bình nước cá nhân",
        ]),
        sec("Xuống ga khi trời lạnh sâu", [
          "Những lần dừng ga dài là dịp để hít thở không khí lạnh và chụp ảnh đoàn tàu phủ sương giá. Hãy mặc đủ ấm, đi giày đế bám và không đi xa khỏi toa.",
          "Luôn hỏi người phụ trách toa thời gian dừng chính xác. Ở nhiệt độ rất thấp, ngay cả vài phút đứng ngoài trời cũng đủ khiến tay chân tê cóng nếu không được bảo vệ.",
        ], [
          "Hỏi rõ thời gian dừng ga",
          "Mặc đủ ấm, đội mũ, đeo găng",
          "Không đi xa khỏi toa",
        ]),
        sec("Kết hợp với hồ Baikal mùa băng", [
          "Nếu đi vào tháng 2 hoặc tháng 3, bạn có thể kết thúc hành trình tàu ở Irkutsk rồi ra hồ Baikal ngắm băng xanh. Đây là sự kết hợp được nhiều du khách Việt yêu thích.",
          "Hãy để dư thời gian vì thời tiết mùa đông có thể gây chậm trễ. Hướng dẫn viên sẽ giúp bạn điều chỉnh lịch trình linh hoạt khi cần.",
        ]),
      ],
    },
    en: {
      title: "The Trans-Siberian in Winter: A Journey Through a Snowy World",
      excerpt: "Riding the Trans-Siberian in winter is one of a kind: snowy forests, frozen stations and hot tea by the window. What to know before you go.",
      coverAlt: "A frost-covered train stopped at a Siberian station in falling snow",
      sections: [
        sec("Winter beauty through the window", [
          "In winter, snow-covered birch and pine forests stretch for thousands of kilometres. Low sunlight shining through the frost creates sparkling scenes you will not forget.",
          "Frozen rivers and villages with smoke curling from wooden roofs roll past like a slow film. This is the Trans-Siberian as many people imagine it.",
        ]),
        sec("Inside a winter carriage", [
          "Carriages are heated, so it is usually comfortable inside and sometimes quite hot. Light, comfortable clothes are enough on board; save the heavy coat for the platform.",
          "The air is dry, so drink plenty of water and bring moisturiser and lip balm. A small damp towel hung by your berth also helps you sleep more comfortably.",
        ], [
          "On board: T-shirt, soft trousers, slippers",
          "For the platform: thick coat, hat and gloves",
          "Moisturiser and lip balm",
          "A personal water bottle",
        ]),
        sec("Platform stops in deep cold", [
          "Longer stops are a chance to breathe the crisp air and photograph the frosted train. Dress warmly, wear shoes with grip and stay close to your carriage.",
          "Always ask the attendant exactly how long the stop is. In extreme cold, even a few minutes outside can numb your hands and feet if they are not protected.",
        ], [
          "Confirm how long each stop lasts",
          "Wear a hat and gloves and dress warmly",
          "Stay close to your carriage",
        ]),
        sec("Pair it with Baikal's ice season", [
          "If you travel in February or March, you can end your train journey in Irkutsk and head to Lake Baikal for the blue ice. It is a combination many Vietnamese travellers love.",
          "Leave spare time, as winter weather can cause delays. Your guide will help you adjust the itinerary flexibly when needed.",
        ]),
      ],
    },
  },
  {
    slug: "chuan-bi-hanh-ly-di-tau-xuyen-siberia",
    category: "tau-xuyen-siberia",
    cover: "train-winter",
    daysAgo: 2,
    status: "pending",
    views: 75,
    vi: {
      title: "Chuẩn bị hành lý đi tàu xuyên Siberia: danh sách đầy đủ",
      excerpt: "Nhiều ngày trên tàu xuyên Siberia cần hành lý gọn mà đủ. Danh sách đồ dùng, đồ ăn và vật dụng nhỏ giúp hành trình của bạn thoải mái hơn hẳn.",
      coverAlt: "Va li nhỏ, cốc trà và đồ dùng cá nhân sắp xếp gọn trên giường tàu",
      sections: [
        sec("Nguyên tắc chung: gọn và dễ lấy", [
          "Không gian để hành lý trên tàu có hạn, thường là ngăn dưới giường tầng dưới và kệ phía trên cửa khoang. Một va li cỡ vừa kèm một túi nhỏ đựng đồ dùng hằng ngày là lựa chọn hợp lý.",
          "Hãy tách riêng những gì cần dùng thường xuyên như bàn chải, khăn, đồ ăn nhẹ để không phải mở va li liên tục. Túi zip và túi lưới giúp sắp xếp gọn gàng hơn.",
        ]),
        sec("Đồ dùng cá nhân", [
          "Dép đi trong toa, quần áo mặc nhà thoải mái và một áo khoác dày để xuống ga là những món cần có. Khăn ướt, dầu gội khô và khăn nhỏ giúp bạn giữ vệ sinh khi không có phòng tắm.",
          "Bịt mắt, nút tai và gối hơi nhỏ sẽ giúp bạn ngủ ngon hơn. Đừng quên sạc dự phòng vì ổ cắm trên tàu thường rất ít.",
        ], [
          "Dép và quần áo mặc nhà",
          "Khăn ướt, dầu gội khô, khăn nhỏ",
          "Bịt mắt, nút tai",
          "Sạc dự phòng và ổ chia điện nhỏ",
        ]),
        sec("Đồ ăn và dụng cụ", [
          "Mang theo cốc riêng, thìa, dao nhỏ và hộp đựng thức ăn để dùng với nước nóng trên tàu. Mì, cháo, súp ăn liền, bánh quy, trái cây và hạt khô là những món dễ bảo quản.",
          "Nếu nhớ hương vị quê nhà, một ít cà phê gói hoặc gia vị yêu thích sẽ là niềm vui nhỏ trên chặng dài. Hãy chọn đồ ăn ít mùi để tôn trọng những hành khách khác.",
        ], [
          "Cốc, thìa, dao nhỏ, hộp đựng",
          "Mì, cháo, súp ăn liền",
          "Trái cây, hạt khô, bánh quy",
          "Cà phê gói, trà túi lọc",
        ]),
        sec("Giấy tờ và giải trí", [
          "Luôn giữ hộ chiếu và vé ở nơi dễ lấy, vì người phụ trách toa có thể kiểm tra khi lên tàu. Nên chụp ảnh lưu bản sao các giấy tờ quan trọng trên điện thoại.",
          "Tải sẵn phim, sách và bản đồ ngoại tuyến vì sóng điện thoại không ổn định. Một cuốn sổ nhỏ để ghi lại hành trình cũng là kỷ niệm rất đáng giữ.",
        ]),
      ],
    },
    en: {
      title: "Packing for the Trans-Siberian Railway: The Complete List",
      excerpt: "Several days on the Trans-Siberian call for compact but complete luggage. Here are the clothes, food and small items that make the journey far more comfortable.",
      coverAlt: "A small suitcase, tea mug and toiletries neatly arranged on a train berth",
      sections: [
        sec("General rule: compact and easy to reach", [
          "Luggage space on board is limited, usually under the lower berths and on the shelf above the door. A medium suitcase plus a small bag for daily essentials is a sensible combination.",
          "Keep things you use often, like a toothbrush, towel and snacks, separate so you do not keep opening your suitcase. Zip bags and mesh pouches help you stay organised.",
        ]),
        sec("Personal items", [
          "Slippers, comfortable loungewear and a thick jacket for platform stops are essentials. Wet wipes, dry shampoo and a small towel help you stay fresh without a shower.",
          "An eye mask, earplugs and a small inflatable pillow will help you sleep better. Do not forget a power bank, as sockets on board are usually scarce.",
        ], [
          "Slippers and loungewear",
          "Wet wipes, dry shampoo and a small towel",
          "Eye mask and earplugs",
          "Power bank and a small power strip",
        ]),
        sec("Food and utensils", [
          "Bring your own mug, spoon, small knife and a food container to use with the hot water on board. Instant noodles, porridge, soup, biscuits, fruit and nuts all keep well.",
          "If you miss the taste of home, a few coffee sachets or your favourite seasoning are small joys on a long journey. Choose foods without strong smells out of respect for other passengers.",
        ], [
          "Mug, spoon, small knife and container",
          "Instant noodles, porridge and soup",
          "Fruit, nuts and biscuits",
          "Coffee sachets and tea bags",
        ]),
        sec("Documents and entertainment", [
          "Keep your passport and ticket somewhere handy, as the attendant may check them when you board. It is wise to keep photos of important documents on your phone.",
          "Download films, books and offline maps beforehand, as mobile signal is unreliable. A small notebook to record the journey also makes a lovely keepsake.",
        ]),
      ],
    },
  },
  // ───────────────────────────── KINH NGHIỆM ─────────────────────────────
  {
    slug: "chuan-bi-quan-ao-du-lich-siberia-am-30-do",
    category: "kinh-nghiem",
    cover: "taiga",
    daysAgo: 9,
    status: "published",
    views: 8950,
    vi: {
      title: "Mặc gì khi du lịch Siberia −30°C? Bí quyết giữ ấm cho người Việt",
      excerpt: "Siberia mùa đông có thể xuống −30°C, nhưng nếu mặc đúng cách bạn vẫn thoải mái vui chơi. Hướng dẫn mặc nhiều lớp và giữ ấm tay chân cho du khách Việt.",
      coverAlt: "Rừng taiga phủ tuyết trắng dưới nắng sớm mùa đông Siberia",
      sections: [
        sec("Nguyên tắc mặc nhiều lớp", [
          "Bí quyết giữ ấm ở Siberia không phải là một chiếc áo thật dày, mà là nhiều lớp phối hợp đúng cách. Không khí giữa các lớp áo giữ nhiệt rất hiệu quả, đồng thời bạn dễ cởi bớt khi vào nhà.",
          "Lớp trong cùng là đồ giữ nhiệt ôm sát, giúp thoát ẩm. Lớp giữa là áo nỉ, len hoặc lông vũ mỏng, còn lớp ngoài cùng là áo khoác chắn gió, đủ dài để che hông.",
        ], [
          "Lớp trong: đồ giữ nhiệt bằng len merino hoặc sợi tổng hợp",
          "Lớp giữa: áo nỉ, áo len hoặc lông vũ mỏng",
          "Lớp ngoài: áo khoác lông vũ dày, chắn gió",
          "Quần: quần giữ nhiệt bên trong và quần chống gió bên ngoài",
        ]),
        sec("Giữ ấm tay, chân và đầu", [
          "Tay, chân, tai và mặt là những bộ phận mất nhiệt nhanh nhất. Hãy đeo găng hai lớp, đội mũ len trùm tai và quấn khăn che kín cổ, cằm.",
          "Giày nên rộng hơn bình thường một chút để đi được tất len dày mà vẫn lưu thông máu tốt. Miếng dán giữ nhiệt đặt trong găng hoặc giày sẽ hữu ích trong những ngày lạnh sâu.",
        ], [
          "Găng tay hai lớp: lớp mỏng bên trong, lớp dày bên ngoài",
          "Mũ len trùm tai và khăn ống",
          "Tất len dày, mang thêm đôi dự phòng",
          "Giày đi tuyết đế dày, chống trơn",
        ]),
        sec("Những sai lầm thường gặp", [
          "Nhiều người mặc áo cotton bên trong, nhưng cotton giữ mồ hôi và khiến bạn lạnh hơn khi ra ngoài. Mang giày quá chật cũng là sai lầm phổ biến vì làm chân nhanh tê cóng.",
          "Một sai lầm khác là mặc quá nhiều khi ở trong nhà hoặc trên xe, khiến cơ thể đổ mồ hôi. Hãy cởi bớt lớp ngoài khi vào nơi ấm và mặc lại trước khi bước ra.",
        ]),
        sec("Mua đồ ở đâu?", [
          "Bạn có thể chuẩn bị đồ giữ nhiệt và áo lông vũ tại Việt Nam, nhưng giày tuyết và găng tay chuyên dụng đôi khi dễ mua hơn ở nơi có khí hậu lạnh. Một số đơn vị tour có hỗ trợ cho thuê đồ mùa đông.",
          "Trước chuyến đi, hướng dẫn viên nói tiếng Việt có thể gửi bạn danh sách đồ cần mang phù hợp với lịch trình cụ thể. Như vậy, bạn sẽ không mang thừa mà cũng không thiếu món quan trọng.",
        ]),
      ],
    },
    en: {
      title: "What to Wear in Siberia at −30°C: Staying Warm in Deep Cold",
      excerpt: "Siberian winters can drop to −30°C, but with the right clothes you can still enjoy every day outdoors. A practical guide to layering and keeping hands and feet warm.",
      coverAlt: "Snow-covered taiga forest in early morning winter sun in Siberia",
      sections: [
        sec("The layering principle", [
          "The secret to staying warm in Siberia is not one very thick coat but several layers that work together. Air trapped between layers holds heat well, and you can easily remove some indoors.",
          "The base layer is snug thermal wear that wicks moisture. The mid layer is fleece, wool or a light down jacket, and the outer layer is a windproof coat long enough to cover your hips.",
        ], [
          "Base: merino wool or synthetic thermals",
          "Mid: fleece, wool sweater or light down",
          "Outer: thick, windproof down coat",
          "Legs: thermal leggings under windproof trousers",
        ]),
        sec("Keeping hands, feet and head warm", [
          "Hands, feet, ears and face lose heat fastest. Wear two layers of gloves, a wool hat that covers your ears and a scarf that wraps your neck and chin.",
          "Choose boots slightly larger than usual so thick wool socks fit without restricting circulation. Heat packs in your gloves or boots are a great help on the coldest days.",
        ], [
          "Two pairs of gloves: thin liners and thick outer gloves",
          "A wool hat covering the ears and a neck gaiter",
          "Thick wool socks, plus a spare pair",
          "Thick-soled, non-slip snow boots",
        ]),
        sec("Common mistakes", [
          "Many people wear cotton underneath, but cotton holds sweat and makes you colder outside. Boots that are too tight are another common mistake, as they make your feet go numb quickly.",
          "Another mistake is staying fully bundled up indoors or in the car, which makes you sweat. Take off your outer layer when somewhere warm and put it back on before stepping out.",
        ]),
        sec("Where to buy gear", [
          "You can buy thermals and a down jacket before leaving home, but snow boots and specialist gloves are sometimes easier to find in colder places. Some tour operators can help you rent winter gear.",
          "Before your trip, a Vietnamese-speaking guide can send you a packing list tailored to your itinerary. That way you will not overpack or forget anything important.",
        ]),
      ],
    },
  },
  {
    slug: "sim-dien-thoai-thanh-toan-tien-mat-khi-du-lich-nga",
    category: "kinh-nghiem",
    cover: "market",
    daysAgo: 31,
    status: "published",
    views: 6720,
    vi: {
      title: "SIM, thanh toán và tiền mặt khi du lịch Nga: lưu ý cho người Việt",
      excerpt: "Chuẩn bị SIM điện thoại, phương án thanh toán và tiền mặt là việc nên làm trước khi đến Siberia. Những lưu ý chung giúp bạn chủ động hơn trong chuyến đi.",
      coverAlt: "Quầy hàng nhỏ ở chợ Siberia với bảng giá viết tay và tiền mặt",
      sections: [
        sec("SIM điện thoại và Internet", [
          "Mua SIM địa phương là cách tiện lợi để có Internet trong suốt hành trình. Bạn thường cần mang hộ chiếu đến cửa hàng chính hãng của nhà mạng để đăng ký.",
          "Ở thành phố, sóng điện thoại khá tốt, nhưng trên tàu, ven hồ Baikal hay vùng núi Altai có thể chập chờn. Hãy tải bản đồ ngoại tuyến và ứng dụng dịch trước khi rời khu vực có sóng mạnh.",
        ], [
          "Mua SIM tại cửa hàng chính hãng, mang theo hộ chiếu",
          "Tải bản đồ ngoại tuyến cho từng vùng",
          "Cài sẵn ứng dụng dịch có chế độ ngoại tuyến",
        ]),
        sec("Thanh toán bằng thẻ", [
          "Nhiều thẻ ngân hàng phát hành ở nước ngoài có thể không thanh toán được tại Nga. Trước chuyến đi, hãy liên hệ ngân hàng của bạn và hỏi hướng dẫn viên về các phương án thanh toán hiện hành.",
          "Tình hình có thể thay đổi theo thời gian, vì vậy đừng dựa hoàn toàn vào một phương thức duy nhất. Chuẩn bị ít nhất hai phương án sẽ giúp bạn yên tâm hơn.",
        ]),
        sec("Tiền mặt vẫn rất quan trọng", [
          "Tiền mặt hữu ích ở chợ, quầy hàng nhỏ, khu du lịch vùng xa hay khi mua quà lưu niệm. Ở những nơi như Olkhon hay vùng núi Altai, việc rút tiền có thể không thuận tiện.",
          "Nên đổi tiền tại ngân hàng hoặc điểm đổi tiền chính thức và giữ lại biên lai. Tỷ giá và quy định thay đổi thường xuyên, hãy kiểm tra thông tin mới nhất trước khi đi.",
        ], [
          "Mang tiền mặt mệnh giá nhỏ cho chợ và quầy hàng",
          "Chỉ đổi tiền ở nơi chính thức",
          "Chia tiền ra nhiều chỗ, không để chung một ví",
          "Giữ biên lai đổi tiền",
        ]),
        sec("An toàn tài chính khi đi du lịch", [
          "Không mang theo toàn bộ tiền trong người khi đi tham quan, hãy để một phần trong két an toàn của khách sạn. Cẩn thận với túi xách ở nơi đông người như nhà ga, chợ.",
          "Lưu số điện thoại khẩn cấp của ngân hàng và của hướng dẫn viên trong điện thoại lẫn trên giấy. Nếu gặp sự cố, hướng dẫn viên nói tiếng Việt sẽ giúp bạn xử lý nhanh hơn.",
        ]),
      ],
    },
    en: {
      title: "SIM Cards, Payments and Cash in Russia: Practical Tips",
      excerpt: "Sorting out a SIM card, payment options and cash before arriving in Siberia makes the trip much smoother. General tips to help you stay in control.",
      coverAlt: "A small market stall in Siberia with handwritten price tags and cash",
      sections: [
        sec("SIM cards and internet", [
          "A local SIM is the easiest way to stay online throughout your trip. You usually need to bring your passport to an official carrier store to register it.",
          "Signal is good in cities, but can be patchy on trains, around Lake Baikal or in the Altai mountains. Download offline maps and a translation app before leaving areas with strong coverage.",
        ], [
          "Buy a SIM at an official store and bring your passport",
          "Download offline maps for each region",
          "Install a translation app with offline mode",
        ]),
        sec("Paying by card", [
          "Many bank cards issued abroad may not work for payments in Russia. Before you travel, contact your bank and ask your guide about the payment options currently available.",
          "The situation can change over time, so do not rely on a single method. Having at least two options gives you peace of mind.",
        ]),
        sec("Cash still matters", [
          "Cash is handy at markets, small stalls, remote tourist areas and for souvenirs. In places like Olkhon or the Altai mountains, withdrawing money may not be convenient.",
          "Exchange money only at banks or official exchange offices and keep your receipts. Rates and rules change often, so check the latest information before you go.",
        ], [
          "Carry small notes for markets and stalls",
          "Exchange only at official places",
          "Split your cash; do not keep it all in one wallet",
          "Keep your exchange receipts",
        ]),
        sec("Staying financially safe", [
          "Do not carry all your money while sightseeing; leave some in the hotel safe. Watch your bags in crowded places such as stations and markets.",
          "Save your bank's emergency number and your guide's number both on your phone and on paper. If anything goes wrong, a Vietnamese-speaking guide can help you sort it out quickly.",
        ]),
      ],
    },
  },
  {
    slug: "am-thuc-buryat-mon-ngon-quanh-ho-baikal",
    category: "kinh-nghiem",
    cover: "market",
    daysAgo: 55,
    status: "published",
    views: 3740,
    vi: {
      title: "Ẩm thực Buryat quanh hồ Baikal: món ngon nhất định phải thử",
      excerpt: "Từ bánh buuzy nóng hổi đến trà sữa mặn và cá omul, ẩm thực Buryat mang hương vị thảo nguyên đặc trưng. Gợi ý món ăn và cách thưởng thức đúng điệu.",
      coverAlt: "Đĩa bánh buuzy hấp nóng hổi bên ly trà sữa trong quán ăn Buryat",
      sections: [
        sec("Đôi nét về ẩm thực Buryat", [
          "Người Buryat là dân tộc bản địa sinh sống quanh hồ Baikal, có văn hóa gần gũi với Mông Cổ. Ẩm thực của họ gắn liền với đời sống du mục, sử dụng nhiều thịt cừu, thịt bò và các sản phẩm từ sữa.",
          "Món ăn thường đơn giản, đậm đà và giàu năng lượng để chống chọi với mùa đông dài. Với người Việt, nhiều món có hương vị khá dễ ăn, đặc biệt là các loại bánh hấp.",
        ]),
        sec("Những món nhất định phải thử", [
          "Buuzy, còn gọi là pozy, là bánh hấp nhân thịt băm có lỗ nhỏ trên đỉnh, bên trong có nước dùng nóng. Cách ăn đúng điệu là cầm bánh bằng tay, cắn một miếng nhỏ và hút phần nước trước.",
          "Ngoài buuzy, bạn nên thử súp thịt cừu, bánh chiên khushuur và cá omul của hồ Baikal. Trà sữa Buryat có vị hơi mặn, thường được dùng kèm bữa ăn.",
        ], [
          "Buuzy – bánh hấp nhân thịt có nước",
          "Khushuur – bánh nhân thịt chiên",
          "Súp thịt cừu nấu với rau thơm",
          "Cá omul hun khói hoặc nướng",
          "Trà sữa Buryat vị mặn",
        ]),
        sec("Ăn ở đâu?", [
          "Ở Irkutsk và Ulan-Ude có nhiều quán chuyên món Buryat, từ quán bình dân đến nhà hàng trang trí theo phong cách truyền thống. Trên đảo Olkhon, các nhà nghỉ thường phục vụ bữa ăn gia đình với món địa phương.",
          "Hãy để ý những quán đông khách địa phương vào giờ trưa, đó thường là nơi có buuzy ngon và giá hợp lý. Hướng dẫn viên có thể giới thiệu quán quen để bạn yên tâm thưởng thức.",
        ], [
          "Quán ăn Buryat ở Irkutsk và Ulan-Ude",
          "Bữa cơm gia đình tại nhà nghỉ trên Olkhon",
          "Quầy buuzy đông khách địa phương giờ trưa",
        ]),
        sec("Lưu ý cho thực khách Việt", [
          "Thịt cừu có mùi đặc trưng, nếu chưa quen bạn có thể chọn bánh nhân bò hoặc nhân hỗn hợp. Món ăn thường ít rau, vì vậy nên gọi thêm salad hoặc mang trái cây theo.",
          "Khi được mời dùng trà sữa hay đồ ăn ở nhà người Buryat, hãy nhận bằng hai tay như một cách thể hiện sự tôn trọng. Thử một chút món lạ cũng là cách tuyệt vời để hiểu hơn về văn hóa nơi bạn đến.",
        ]),
      ],
    },
    en: {
      title: "Buryat Food Around Lake Baikal: Dishes You Must Try",
      excerpt: "From piping hot buuzy to salty milk tea and omul, Buryat cuisine carries the flavours of the steppe. What to order and how to eat it the local way.",
      coverAlt: "A plate of steaming buuzy dumplings with milk tea in a Buryat café",
      sections: [
        sec("About Buryat cuisine", [
          "The Buryats are an indigenous people living around Lake Baikal, with a culture close to that of Mongolia. Their food reflects a nomadic heritage, with plenty of mutton, beef and dairy.",
          "Dishes are usually simple, hearty and high in energy to cope with long winters. Many are easy for Vietnamese palates, especially the steamed dumplings.",
        ]),
        sec("Dishes you must try", [
          "Buuzy, also called pozy, are steamed dumplings filled with minced meat, with a small opening on top and hot broth inside. The proper way is to hold one in your hand, take a small bite and sip the broth first.",
          "Besides buuzy, try mutton soup, fried khushuur pastries and Baikal omul. Buryat milk tea is slightly salty and usually served with meals.",
        ], [
          "Buuzy – juicy steamed meat dumplings",
          "Khushuur – fried meat pastries",
          "Mutton soup with herbs",
          "Smoked or grilled omul",
          "Salty Buryat milk tea",
        ]),
        sec("Where to eat", [
          "Irkutsk and Ulan-Ude have many Buryat eateries, from simple canteens to restaurants with traditional decor. On Olkhon, guesthouses often serve home-style meals with local dishes.",
          "Look for places busy with locals at lunchtime; they usually have great buuzy at fair prices. Your guide can recommend trusted spots so you can eat with confidence.",
        ], [
          "Buryat eateries in Irkutsk and Ulan-Ude",
          "Home-style meals at Olkhon guesthouses",
          "Buuzy counters busy with locals at lunchtime",
        ]),
        sec("Tips for Vietnamese diners", [
          "Mutton has a distinctive taste, so if you are not used to it, choose beef or mixed fillings. Meals tend to have few vegetables, so order a salad or bring some fruit.",
          "When offered milk tea or food in a Buryat home, accept it with both hands as a sign of respect. Trying something new is a wonderful way to understand the culture you are visiting.",
        ]),
      ],
    },
  },
  {
    slug: "trai-nghiem-tam-banya-kieu-nga-o-siberia",
    category: "kinh-nghiem",
    cover: "village",
    daysAgo: 76,
    status: "published",
    views: 2870,
    vi: {
      title: "Trải nghiệm tắm banya kiểu Nga ở Siberia: từ A đến Z",
      excerpt: "Banya là nét văn hóa không thể thiếu của người Nga. Hướng dẫn cách xông hơi, dùng chổi lá venik và lăn tuyết đúng cách cho người lần đầu thử.",
      coverAlt: "Nhà tắm banya bằng gỗ phủ tuyết bên bìa rừng Siberia",
      sections: [
        sec("Banya là gì?", [
          "Banya là nhà tắm hơi truyền thống của người Nga, thường được xây bằng gỗ và sưởi bằng lò đốt củi. Không chỉ để làm sạch cơ thể, banya còn là nơi thư giãn, trò chuyện và gắn kết bạn bè, gia đình.",
          "Ở Siberia, nhiều nhà nghỉ ven hồ Baikal và vùng Altai có banya riêng cho khách. Sau một ngày dài ngoài trời lạnh, đây là cách tuyệt vời để làm ấm cơ thể và ngủ ngon hơn.",
        ]),
        sec("Các bước tắm banya", [
          "Đầu tiên, bạn tắm sơ và vào phòng xông hơi nóng trong vài phút để cơ thể quen dần. Sau đó ra phòng nghỉ, uống nước hoặc trà thảo mộc trước khi vào lại.",
          "Phần đặc biệt nhất là dùng chổi lá venik, thường làm từ cành bạch dương hoặc sồi, quất nhẹ lên người để tăng tuần hoàn. Người dân địa phương thường lặp lại vài lượt xông hơi và làm mát xen kẽ.",
        ], [
          "Tắm sơ và làm quen với hơi nóng",
          "Xông hơi vài phút rồi ra nghỉ",
          "Dùng chổi lá venik để massage",
          "Làm mát bằng nước lạnh, hồ hoặc tuyết",
          "Lặp lại vài lượt tùy sức khỏe",
        ]),
        sec("Lăn tuyết và ngâm hồ lạnh", [
          "Mùa đông, nhiều người lao ra khỏi banya để lăn trong tuyết hoặc ngâm mình nhanh trong hố nước lạnh. Cảm giác sốc nhiệt mạnh nhưng sảng khoái khó tả.",
          "Đây là trải nghiệm không bắt buộc, chỉ nên thử khi bạn khỏe mạnh và có người hướng dẫn. Nếu chưa sẵn sàng, chỉ cần dội nước mát là đủ.",
        ]),
        sec("Lưu ý sức khỏe", [
          "Người có bệnh tim mạch, huyết áp hoặc đang mang thai nên hỏi ý kiến bác sĩ trước khi xông hơi. Không uống rượu trước và trong khi tắm banya.",
          "Hãy uống nhiều nước, nghe theo cơ thể và ra ngoài ngay khi cảm thấy chóng mặt. Đội mũ nỉ khi xông hơi sẽ giúp bảo vệ đầu khỏi nhiệt độ quá cao.",
        ], [
          "Hỏi bác sĩ nếu có bệnh nền",
          "Không uống rượu khi tắm banya",
          "Uống đủ nước giữa các lượt",
          "Đội mũ nỉ để bảo vệ đầu",
        ]),
      ],
    },
    en: null,
  },
  {
    slug: "dat-huong-dan-vien-noi-tieng-viet-tai-siberia",
    category: "kinh-nghiem",
    cover: "taiga",
    daysAgo: 132,
    status: "published",
    views: 2050,
    vi: {
      title: "Có nên đặt hướng dẫn viên nói tiếng Việt khi du lịch Siberia?",
      excerpt: "Rào cản ngôn ngữ, thời tiết khắc nghiệt và khoảng cách lớn khiến Siberia khó tự túc. Lợi ích của hướng dẫn viên nói tiếng Việt và cách đặt dịch vụ hiệu quả.",
      coverAlt: "Hướng dẫn viên đang giới thiệu cảnh rừng taiga cho nhóm du khách mặc áo ấm",
      sections: [
        sec("Những thách thức khi tự túc ở Siberia", [
          "Ở Siberia, tiếng Anh không phổ biến ngoài khách sạn lớn và một số khu du lịch. Biển báo, thực đơn và lịch tàu xe phần lớn chỉ có tiếng Nga.",
          "Bên cạnh đó, khoảng cách giữa các điểm đến rất xa và thời tiết mùa đông có thể thay đổi đột ngột. Những điều này khiến việc tự lên kế hoạch tốn nhiều thời gian và dễ gặp rủi ro.",
        ]),
        sec("Lợi ích của hướng dẫn viên nói tiếng Việt", [
          "Một hướng dẫn viên nói tiếng Việt giúp bạn hiểu sâu về lịch sử, văn hóa và câu chuyện của từng nơi mà không bị rào cản ngôn ngữ. Họ cũng là cầu nối khi bạn cần giao tiếp với người địa phương.",
          "Quan trọng hơn, họ nắm rõ điều kiện thực tế như băng hồ, đường đèo hay lịch tàu để điều chỉnh lịch trình kịp thời. Khi có sự cố về sức khỏe hay giấy tờ, bạn có người hỗ trợ ngay lập tức.",
        ], [
          "Giải thích văn hóa, lịch sử bằng tiếng mẹ đẻ",
          "Hỗ trợ giao tiếp, gọi món, mua sắm",
          "Điều chỉnh lịch trình theo thời tiết thực tế",
          "Hỗ trợ khi có sự cố",
        ]),
        sec("Cách đặt dịch vụ hiệu quả", [
          "Hãy liên hệ sớm, nhất là nếu bạn đi vào mùa băng tháng 2, tháng 3 hoặc mùa hè cao điểm. Chia sẻ rõ số người, độ tuổi, sở thích và thể lực để được tư vấn lịch trình phù hợp.",
          "Đừng ngại hỏi chi tiết về những gì đã bao gồm, phương tiện di chuyển và phương án dự phòng khi thời tiết xấu. Một cuộc trao đổi kỹ trước chuyến đi sẽ giúp mọi thứ suôn sẻ hơn nhiều.",
        ], [
          "Số người và độ tuổi trong đoàn",
          "Thời gian dự kiến và điểm đến mong muốn",
          "Sở thích: chụp ảnh, ẩm thực, đi bộ",
          "Yêu cầu đặc biệt về sức khỏe, ăn uống",
        ]),
        sec("Kết hợp tự túc và có hướng dẫn", [
          "Bạn không nhất thiết phải đi cùng hướng dẫn viên suốt hành trình. Nhiều du khách chọn tự do ở thành phố và chỉ đặt hướng dẫn cho những chặng khó như Olkhon mùa băng hay Altai.",
          "Cách kết hợp này vừa linh hoạt vừa an toàn ở những nơi cần kinh nghiệm địa phương. Hãy trao đổi với đơn vị tổ chức để tìm phương án hợp lý nhất.",
        ]),
      ],
    },
    en: {
      title: "Should You Book a Vietnamese-Speaking Guide in Siberia?",
      excerpt: "Language barriers, harsh weather and vast distances make independent travel in Siberia challenging. The benefits of a Vietnamese-speaking guide and how to book well.",
      coverAlt: "A guide pointing out the taiga landscape to a group of warmly dressed travellers",
      sections: [
        sec("The challenges of travelling independently", [
          "In Siberia, English is not widely spoken outside large hotels and some tourist spots. Signs, menus and timetables are mostly in Russian only.",
          "On top of that, distances are huge and winter weather can change suddenly. Planning everything yourself takes a lot of time and carries more risk.",
        ]),
        sec("Why a Vietnamese-speaking guide helps", [
          "A Vietnamese-speaking guide helps you truly understand the history, culture and stories of each place without a language barrier. They also bridge the gap when you need to talk with locals.",
          "More importantly, they know real conditions such as lake ice, mountain passes and train schedules, and can adjust plans in time. If a health or document issue arises, you have someone to help right away.",
        ], [
          "Culture and history explained in your own language",
          "Help with communicating, ordering and shopping",
          "Plans adjusted to actual weather",
          "Support when problems arise",
        ]),
        sec("How to book effectively", [
          "Get in touch early, especially for the February–March ice season or the peak summer months. Share the group size, ages, interests and fitness levels so the itinerary fits you.",
          "Do not hesitate to ask what is included, how you will get around and what the backup plan is in bad weather. A thorough conversation before the trip makes everything run more smoothly.",
        ], [
          "Group size and ages",
          "Travel dates and preferred destinations",
          "Interests: photography, food, hiking",
          "Special health or dietary needs",
        ]),
        sec("Mixing independent and guided travel", [
          "You do not need a guide for the whole trip. Many travellers explore cities on their own and book a guide only for harder sections like Olkhon in ice season or Altai.",
          "This mix is flexible and keeps you safe where local experience matters most. Talk to the organiser to find the best balance for you.",
        ]),
      ],
    },
  },
  {
    slug: "nen-du-lich-siberia-mua-nao-dep-nhat",
    category: "kinh-nghiem",
    cover: "aurora",
    daysAgo: 6,
    status: "draft",
    views: 140,
    vi: {
      title: "Nên du lịch Siberia mùa nào? So sánh bốn mùa cho người Việt",
      excerpt: "Mỗi mùa ở Siberia mang một vẻ đẹp riêng, từ băng xanh mùa đông đến rừng vàng mùa thu. So sánh ưu nhược điểm để chọn thời điểm phù hợp với bạn.",
      coverAlt: "Bầu trời đêm mùa đông Siberia với dải sáng xanh phía trên rừng tuyết",
      sections: [
        sec("Mùa đông: băng xanh và tuyết trắng", [
          "Từ tháng 12 đến tháng 3 là mùa đông đặc trưng với tuyết trắng và nhiệt độ rất thấp. Tháng 2 và tháng 3 là thời điểm vàng để ngắm băng xanh hồ Baikal.",
          "Mùa đông đòi hỏi chuẩn bị trang phục kỹ và lịch trình linh hoạt. Đổi lại, bạn sẽ có những trải nghiệm khó tìm ở nơi nào khác như đi trên mặt hồ đóng băng hay tắm banya rồi lăn tuyết.",
        ], [
          "Ưu điểm: băng xanh, cảnh tuyết, trải nghiệm độc đáo",
          "Nhược điểm: rất lạnh, ngày ngắn",
          "Phù hợp: người thích khám phá, chụp ảnh",
        ]),
        sec("Mùa xuân: giao mùa yên tĩnh", [
          "Tháng 4 và tháng 5 là giai đoạn băng tan, thời tiết thất thường và một số dịch vụ tạm nghỉ. Việc ra đảo Olkhon có thể bị gián đoạn khi băng không còn đủ an toàn mà phà chưa chạy.",
          "Bù lại, đây là lúc ít khách và giá dịch vụ thường dễ chịu hơn. Mùa xuân phù hợp với những ai thích sự yên tĩnh và chủ yếu tham quan thành phố.",
        ]),
        sec("Mùa hè: xanh mát và nhiều hoạt động", [
          "Tháng 6 đến tháng 8 là mùa du lịch cao điểm với thời tiết dễ chịu và ngày dài. Bạn có thể đi bộ, chèo kayak, đi thuyền trên hồ Baikal hay khám phá trọn cung Chuysky Trakt ở Altai.",
          "Do đông khách, hãy đặt chỗ ở và vé tàu sớm. Mang theo thuốc chống côn trùng và áo khoác nhẹ cho buổi tối.",
        ], [
          "Ưu điểm: thời tiết đẹp, nhiều hoạt động ngoài trời",
          "Nhược điểm: đông khách, cần đặt sớm",
          "Phù hợp: gia đình, người thích trekking",
        ]),
        sec("Mùa thu: sắc vàng rực rỡ", [
          "Tháng 9 mang đến rừng thông rụng lá vàng óng ở Altai và quanh hồ Baikal. Trời trong, không khí mát và số du khách giảm đáng kể.",
          "Cuối tháng 10 trời lạnh nhanh và có thể có tuyết sớm. Nếu yêu nhiếp ảnh và muốn tránh đám đông, mùa thu có thể là lựa chọn lý tưởng nhất.",
        ]),
      ],
    },
    en: null,
  },
  // ───────────────────────────── LỊCH TRÌNH ─────────────────────────────
  {
    slug: "lich-trinh-5-ngay-irkutsk-ho-baikal",
    category: "lich-trinh",
    cover: "baikal-summer",
    daysAgo: 14,
    status: "published",
    views: 7980,
    vi: {
      title: "Lịch trình 5 ngày Irkutsk – hồ Baikal cho người đi lần đầu",
      excerpt: "Năm ngày đủ để khám phá Irkutsk, Listvyanka và đảo Olkhon mà không quá vội. Lịch trình chi tiết từng ngày kèm mẹo cho du khách Việt.",
      coverAlt: "Du khách đứng trên vách đá nhìn xuống mặt hồ Baikal xanh biếc",
      sections: [
        sec("Ngày 1: Đến Irkutsk và dạo phố", [
          "Sau khi đến Irkutsk, nhận phòng và nghỉ ngơi để lấy lại sức sau chuyến bay. Buổi chiều, đi dạo bờ sông Angara, quảng trường Kirov và kết thúc ở Khu 130.",
          "Bữa tối đầu tiên nên thử buuzy và cá omul để làm quen với ẩm thực địa phương. Đi ngủ sớm để chuẩn bị cho hành trình ra hồ vào sáng hôm sau.",
        ]),
        sec("Ngày 2: Taltsy và Listvyanka", [
          "Buổi sáng ghé bảo tàng kiến trúc gỗ Taltsy để tìm hiểu đời sống Siberia xưa. Buổi chiều đến Listvyanka, thăm bảo tàng Baikal và lên đá Chersky ngắm toàn cảnh nơi sông Angara bắt nguồn.",
          "Bạn có thể nghỉ đêm tại Listvyanka để ngắm bình minh trên hồ hoặc quay lại Irkutsk. Đừng quên mua cá omul hun khói ở chợ ven hồ.",
        ], [
          "Bảo tàng Taltsy",
          "Bảo tàng Baikal và hải cẩu nerpa",
          "Đá Chersky",
          "Chợ cá Listvyanka",
        ]),
        sec("Ngày 3–4: Đảo Olkhon", [
          "Khởi hành sớm ra Olkhon, qua phà vào mùa hè hoặc đường băng vào giữa mùa đông. Chiều ngắm hoàng hôn tại mỏm đá Shaman, biểu tượng linh thiêng của hồ Baikal.",
          "Ngày thứ tư dành trọn cho tour bắc đảo đến mũi Khoboy, ăn trưa súp cá ngoài trời. Buổi tối thư giãn với banya tại nhà nghỉ.",
        ], [
          "Mỏm đá Shaman lúc hoàng hôn",
          "Tour bắc đảo và mũi Khoboy",
          "Banya buổi tối",
        ]),
        sec("Ngày 5: Trở về Irkutsk", [
          "Buổi sáng rời Olkhon về Irkutsk, trên đường có thể dừng chân ngắm thảo nguyên Tazheran. Nếu còn thời gian, ghé chợ trung tâm mua quà như hạt thông, mật ong, trà thảo mộc.",
          "Lịch trình có thể điều chỉnh theo mùa và lịch phà, vì vậy hãy xác nhận với hướng dẫn viên trước ngày khởi hành. Với nhóm có người lớn tuổi, nên thêm một ngày nghỉ ở Olkhon.",
        ]),
      ],
    },
    en: {
      title: "5-Day Irkutsk and Lake Baikal Itinerary for First-Timers",
      excerpt: "Five days is enough to explore Irkutsk, Listvyanka and Olkhon Island without rushing. A day-by-day plan with practical tips.",
      coverAlt: "A traveller standing on a cliff overlooking the blue water of Lake Baikal",
      sections: [
        sec("Day 1: Arrive in Irkutsk and stroll the city", [
          "After arriving in Irkutsk, check in and rest after your flight. In the afternoon, walk along the Angara embankment and Kirov Square, finishing at the 130th Quarter.",
          "For your first dinner, try buuzy and omul to get a feel for local food. Go to bed early to be ready for the lake the next morning.",
        ]),
        sec("Day 2: Taltsy and Listvyanka", [
          "In the morning, visit the Taltsy wooden architecture museum to learn about old Siberian life. In the afternoon, head to Listvyanka, visit the Baikal Museum and climb Chersky Stone for a view of the Angara's source.",
          "You can stay overnight in Listvyanka to watch sunrise over the lake, or return to Irkutsk. Do not forget to buy smoked omul at the lakeside market.",
        ], [
          "Taltsy museum",
          "Baikal Museum and nerpa seals",
          "Chersky Stone",
          "Listvyanka fish market",
        ]),
        sec("Days 3–4: Olkhon Island", [
          "Leave early for Olkhon, crossing by ferry in summer or by ice road in mid-winter. In the afternoon, watch the sunset at Shaman Rock, the sacred symbol of Baikal.",
          "Spend day four on the northern island tour to Cape Khoboy, with fish soup cooked outdoors for lunch. Relax in the evening with a banya at your guesthouse.",
        ], [
          "Shaman Rock at sunset",
          "Northern tour to Cape Khoboy",
          "An evening banya",
        ]),
        sec("Day 5: Back to Irkutsk", [
          "In the morning, return from Olkhon to Irkutsk, stopping to admire the Tazheran steppe on the way. If there is time, visit the central market for gifts like pine nuts, honey and herbal tea.",
          "The plan can change with the season and ferry schedules, so confirm it with your guide before departure. For groups with older travellers, consider adding an extra day on Olkhon.",
        ]),
      ],
    },
  },
  {
    slug: "lich-trinh-7-ngay-ho-baikal-mua-dong",
    category: "lich-trinh",
    cover: "baikal-ice",
    daysAgo: 38,
    status: "published",
    views: 6040,
    vi: {
      title: "Lịch trình 7 ngày hồ Baikal mùa đông: săn băng xanh trọn vẹn",
      excerpt: "Bảy ngày mùa đông để săn băng xanh, khám phá hang băng ở Olkhon và trải nghiệm mùa đông Siberia. Lịch trình chi tiết cho tháng 2 và tháng 3.",
      coverAlt: "Xe địa hình chạy trên mặt băng hồ Baikal giữa những khối băng xanh",
      sections: [
        sec("Ngày 1–2: Irkutsk và làm quen giá lạnh", [
          "Ngày đầu đến Irkutsk, nghỉ ngơi và dạo Khu 130 lên đèn vào buổi tối. Đây cũng là lúc kiểm tra lại trang phục, mua thêm giày đinh hoặc găng tay nếu cần.",
          "Ngày thứ hai đi Listvyanka, đi bộ trên mặt băng ven bờ và ghé bảo tàng Taltsy phủ tuyết. Cơ thể sẽ dần quen với cái lạnh trước khi ra những vùng hoang sơ hơn.",
        ], [
          "Khu 130 lên đèn",
          "Mặt băng ven bờ Listvyanka",
          "Bảo tàng Taltsy mùa tuyết",
        ]),
        sec("Ngày 3–5: Olkhon và băng xanh", [
          "Ra Olkhon bằng xe, đi qua đường băng chính thức khi điều kiện cho phép. Ba ngày ở đảo cho bạn thời gian khám phá cả phía nam và phía bắc với những hang băng, vách đá phủ băng nhũ.",
          "Một ngày dành cho tour bắc đảo đến mũi Khoboy, một ngày khám phá eo Maloye More và các đảo nhỏ. Thời gian còn lại để nghỉ ngơi, banya và chụp ảnh hoàng hôn ở Shamanka.",
        ], [
          "Hang băng và băng nhũ ven vách đá",
          "Mũi Khoboy",
          "Eo Maloye More",
          "Hoàng hôn ở Shamanka",
        ]),
        sec("Ngày 6: Trở về Irkutsk", [
          "Rời Olkhon vào buổi sáng để về Irkutsk trước khi trời tối. Buổi chiều tự do mua sắm quà lưu niệm hoặc nghỉ ngơi tại khách sạn.",
          "Bữa tối chia tay nên chọn một nhà hàng ấm cúng với món Siberia và Buryat. Đây là dịp để cả nhóm ôn lại những khoảnh khắc đáng nhớ.",
        ]),
        sec("Ngày 7 và lưu ý quan trọng", [
          "Ngày cuối dành cho việc ra sân bay hoặc tiếp tục hành trình. Nếu có thêm thời gian, bạn có thể kết hợp chặng tàu Irkutsk – Ulan-Ude ngắm hồ đóng băng.",
          "Tình trạng băng và đường băng thay đổi theo từng năm, thậm chí từng tuần. Hãy giữ lịch trình linh hoạt và nghe theo tư vấn của hướng dẫn viên địa phương về an toàn.",
        ]),
      ],
    },
    en: {
      title: "7-Day Lake Baikal Winter Itinerary: Chasing the Blue Ice",
      excerpt: "Seven winter days to chase blue ice, explore Olkhon's ice caves and experience a real Siberian winter. A detailed plan for February and March.",
      coverAlt: "An off-road van driving across Baikal's frozen surface among blue ice slabs",
      sections: [
        sec("Days 1–2: Irkutsk and getting used to the cold", [
          "On day one, arrive in Irkutsk, rest and stroll the lit-up 130th Quarter in the evening. It is also the time to check your gear and buy ice grips or gloves if needed.",
          "On day two, go to Listvyanka, walk on the ice near the shore and visit the snow-covered Taltsy museum. Your body will gradually adjust to the cold before you head somewhere wilder.",
        ], [
          "The 130th Quarter after dark",
          "Shoreline ice at Listvyanka",
          "Taltsy museum in the snow",
        ]),
        sec("Days 3–5: Olkhon and the blue ice", [
          "Drive to Olkhon, crossing on the official ice road when conditions allow. Three days on the island give you time to explore both south and north, with ice caves and icicle-draped cliffs.",
          "Spend one day on the northern tour to Cape Khoboy and another exploring the Maloye More strait and its small islands. Use the rest for relaxing, a banya and sunset photos at Shamanka.",
        ], [
          "Ice caves and icicles on the cliffs",
          "Cape Khoboy",
          "The Maloye More strait",
          "Sunset at Shamanka",
        ]),
        sec("Day 6: Back to Irkutsk", [
          "Leave Olkhon in the morning to reach Irkutsk before dark. The afternoon is free for souvenir shopping or resting at the hotel.",
          "For your farewell dinner, choose a cosy restaurant serving Siberian and Buryat dishes. It is a great chance for the group to relive the best moments.",
        ]),
        sec("Day 7 and important notes", [
          "The last day is for heading to the airport or continuing your journey. With extra time, add the Irkutsk–Ulan-Ude train to see the frozen lake from the window.",
          "Ice and ice-road conditions vary from year to year, even week to week. Keep the itinerary flexible and follow your local guide's safety advice.",
        ]),
      ],
    },
  },
  {
    slug: "lich-trinh-10-ngay-ho-baikal-va-altai",
    category: "lich-trinh",
    cover: "altai-mountains",
    daysAgo: 67,
    status: "published",
    views: 3530,
    vi: {
      title: "Lịch trình 10 ngày hồ Baikal và Altai: hai viên ngọc Siberia",
      excerpt: "Mười ngày kết hợp hồ Baikal và núi rừng Altai, hai vùng đẹp nhất Siberia. Gợi ý lịch trình mùa hè và mùa thu với chặng bay nối giữa hai vùng.",
      coverAlt: "Thung lũng Altai với dòng sông uốn lượn và núi tuyết phía xa",
      sections: [
        sec("Ngày 1–4: Irkutsk và hồ Baikal", [
          "Bắt đầu tại Irkutsk với một buổi dạo phố, rồi ra Listvyanka và đảo Olkhon. Bốn ngày đầu cho bạn đủ thời gian ngắm mỏm đá Shaman, đi tour bắc đảo và thư giãn bên hồ.",
          "Mùa hè, bạn có thể đi thuyền hoặc đi bộ đường mòn ven hồ. Mùa thu, cảnh rừng đổi màu quanh hồ cũng rất đáng để chiêm ngưỡng.",
        ], [
          "Irkutsk và Khu 130",
          "Listvyanka",
          "Đảo Olkhon và mỏm đá Shaman",
        ]),
        sec("Ngày 5: Di chuyển sang Altai", [
          "Hai vùng cách nhau khá xa, vì vậy cách hợp lý là bay từ Irkutsk đến một thành phố cửa ngõ như Novosibirsk, Barnaul hoặc Gorno-Altaysk. Lịch bay và nối chuyến thay đổi theo mùa, cần kiểm tra trước.",
          "Ngày di chuyển nên để nhẹ nhàng, nghỉ đêm tại thành phố cửa ngõ hoặc vùng Chemal. Đây cũng là dịp nghỉ ngơi giữa hai nửa hành trình.",
        ]),
        sec("Ngày 6–9: Khám phá Altai", [
          "Đi dọc Chuysky Trakt qua đèo Seminsky, Chike-Taman đến hợp lưu sông Katun và Chuya. Tiếp tục về thảo nguyên Kurai và vùng đồi màu Kyzyl-Chin nếu thời gian cho phép.",
          "Trên đường về, dừng chân ở Chemal để ngắm sông Katun màu ngọc lam và đảo Patmos. Nghỉ đêm tại các nhà gỗ ven đường để cảm nhận không khí núi rừng.",
        ], [
          "Đèo Seminsky và Chike-Taman",
          "Hợp lưu sông Katun và Chuya",
          "Thảo nguyên Kurai",
          "Chemal và đảo Patmos",
        ]),
        sec("Ngày 10: Kết thúc hành trình", [
          "Ngày cuối trở về thành phố cửa ngõ để bay về hoặc nối chuyến. Nếu có thêm một ngày, bạn có thể ghé hồ Teletskoye hoặc nghỉ ngơi trước chuyến bay dài.",
          "Lịch trình này khá nhiều di chuyển, phù hợp với người có sức khỏe tốt. Với gia đình có trẻ nhỏ, nên tách thành hai chuyến hoặc rút bớt điểm đến ở Altai.",
        ]),
      ],
    },
    en: {
      title: "10-Day Lake Baikal and Altai Itinerary: Two Siberian Gems",
      excerpt: "Ten days combining Lake Baikal and the Altai mountains, Siberia's two most beautiful regions. A summer and autumn plan with a flight in between.",
      coverAlt: "An Altai valley with a winding river and snowy peaks in the distance",
      sections: [
        sec("Days 1–4: Irkutsk and Lake Baikal", [
          "Start in Irkutsk with a city walk, then head to Listvyanka and Olkhon Island. The first four days give you time for Shaman Rock, the northern island tour and relaxing by the lake.",
          "In summer you can take boat trips or hike lakeside trails. In autumn, the changing forests around the lake are a sight in themselves.",
        ], [
          "Irkutsk and the 130th Quarter",
          "Listvyanka",
          "Olkhon Island and Shaman Rock",
        ]),
        sec("Day 5: Travel to Altai", [
          "The two regions are far apart, so the sensible option is to fly from Irkutsk to a gateway city such as Novosibirsk, Barnaul or Gorno-Altaysk. Flight schedules and connections change by season, so check in advance.",
          "Keep this travel day light and spend the night in the gateway city or the Chemal area. It is a welcome rest between the two halves of the trip.",
        ]),
        sec("Days 6–9: Exploring Altai", [
          "Drive the Chuysky Trakt over the Seminsky and Chike-Taman passes to the Katun–Chuya confluence. Continue to the Kurai steppe and the colourful hills of Kyzyl-Chin if time allows.",
          "On the way back, stop in Chemal to see the turquoise Katun and Patmos Island. Stay in roadside cabins to soak up the mountain atmosphere.",
        ], [
          "Seminsky and Chike-Taman passes",
          "Katun and Chuya confluence",
          "The Kurai steppe",
          "Chemal and Patmos Island",
        ]),
        sec("Day 10: Wrapping up", [
          "On the final day, return to the gateway city to fly home or connect onward. With an extra day, visit Lake Teletskoye or simply rest before the long flight.",
          "This itinerary involves a lot of travel and suits travellers in good health. Families with young children may prefer two separate trips or fewer stops in Altai.",
        ]),
      ],
    },
  },
  {
    slug: "lich-trinh-14-ngay-tau-xuyen-siberia",
    category: "lich-trinh",
    cover: "train",
    daysAgo: 92,
    status: "published",
    views: 2960,
    vi: {
      title: "Lịch trình 14 ngày tàu xuyên Siberia: từ Moscow đến hồ Baikal",
      excerpt: "Hai tuần trên tuyến tàu xuyên Siberia, dừng chân ở các thành phố lớn và kết thúc bên hồ Baikal. Gợi ý cách chia chặng hợp lý và những điều cần chuẩn bị.",
      coverAlt: "Đoàn tàu dài chạy qua thảo nguyên Siberia lúc hoàng hôn",
      sections: [
        sec("Ngày 1–3: Moscow", [
          "Dành vài ngày đầu khám phá Moscow với Quảng trường Đỏ, Điện Kremlin và hệ thống ga tàu điện ngầm nổi tiếng. Đây cũng là thời gian để làm quen múi giờ và chuẩn bị đồ dùng cho chuyến tàu dài.",
          "Hãy mua sẵn đồ ăn nhẹ, mì, trà và một chiếc cốc riêng trước khi lên tàu. Kiểm tra lại vé và giờ khởi hành với hướng dẫn viên.",
        ], [
          "Quảng trường Đỏ và Điện Kremlin",
          "Ga tàu điện ngầm Moscow",
          "Mua đồ ăn và vật dụng cho chuyến tàu",
        ]),
        sec("Ngày 4–7: Yekaterinburg và Novosibirsk", [
          "Chặng đầu tiên đưa bạn qua dãy Ural đến Yekaterinburg, nơi có cột mốc ranh giới Âu Á. Sau một ngày tham quan, tiếp tục lên tàu đến Novosibirsk, thành phố lớn nhất Siberia.",
          "Tại Novosibirsk, bạn có thể dạo bờ sông Ob, thăm nhà hát lớn và nghỉ ngơi trước chặng tiếp theo. Chia nhỏ hành trình giúp bạn đỡ mệt và thấy được nhiều khía cạnh của nước Nga.",
        ]),
        sec("Ngày 8–10: Krasnoyarsk và chặng đến Irkutsk", [
          "Krasnoyarsk bên dòng Yenisei nổi tiếng với khu bảo tồn Stolby có những cột đá granite giữa rừng taiga. Đây là điểm dừng lý tưởng cho người yêu thiên nhiên.",
          "Từ Krasnoyarsk, chặng tàu cuối đưa bạn đến Irkutsk. Ngắm cảnh rừng taiga qua cửa sổ và chuẩn bị tinh thần cho phần đẹp nhất của chuyến đi.",
        ], [
          "Khu bảo tồn Stolby",
          "Bờ sông Yenisei",
          "Chặng tàu đêm đến Irkutsk",
        ]),
        sec("Ngày 11–14: Irkutsk và hồ Baikal", [
          "Bốn ngày cuối dành cho Irkutsk, Listvyanka và đảo Olkhon. Nếu đi vào tháng 2, tháng 3, đây là lúc ngắm băng xanh, còn mùa hè thì tận hưởng làn nước trong vắt.",
          "Lịch tàu cụ thể và thời gian từng chặng cần được kiểm tra trước khi đặt vé. Hướng dẫn viên nói tiếng Việt có thể giúp bạn sắp xếp vé, chỗ ở và đón tiễn tại mỗi điểm dừng.",
        ]),
      ],
    },
    en: {
      title: "14-Day Trans-Siberian Itinerary: From Moscow to Lake Baikal",
      excerpt: "Two weeks on the Trans-Siberian, stopping in major cities and finishing at Lake Baikal. How to split the journey sensibly and what to prepare.",
      coverAlt: "A long train crossing the Siberian steppe at sunset",
      sections: [
        sec("Days 1–3: Moscow", [
          "Spend the first few days exploring Moscow's Red Square, the Kremlin and the famous metro stations. It is also time to adjust to the time zone and prepare for the long train ride.",
          "Buy snacks, noodles, tea and your own mug before boarding. Double-check your tickets and departure times with your guide.",
        ], [
          "Red Square and the Kremlin",
          "Moscow metro stations",
          "Stocking up on food and supplies for the train",
        ]),
        sec("Days 4–7: Yekaterinburg and Novosibirsk", [
          "The first leg crosses the Urals to Yekaterinburg, home to a Europe–Asia boundary marker. After a day of sightseeing, take the train on to Novosibirsk, Siberia's largest city.",
          "In Novosibirsk you can walk along the Ob, visit the grand opera house and rest before the next leg. Breaking the journey makes it less tiring and shows you more sides of Russia.",
        ]),
        sec("Days 8–10: Krasnoyarsk and on to Irkutsk", [
          "Krasnoyarsk on the Yenisei is famous for the Stolby reserve, with granite pillars rising from the taiga. It is an ideal stop for nature lovers.",
          "From Krasnoyarsk, the final train leg takes you to Irkutsk. Watch the taiga roll by and get ready for the most beautiful part of the trip.",
        ], [
          "Stolby nature reserve",
          "Yenisei embankment",
          "Overnight train to Irkutsk",
        ]),
        sec("Days 11–14: Irkutsk and Lake Baikal", [
          "The last four days are for Irkutsk, Listvyanka and Olkhon Island. In February or March, this is your chance to see blue ice; in summer, enjoy the crystal-clear water.",
          "Check exact train schedules and journey times before booking. A Vietnamese-speaking guide can help arrange tickets, accommodation and transfers at every stop.",
        ]),
      ],
    },
  },
  {
    slug: "du-lich-siberia-cung-tre-em-va-nguoi-lon-tuoi",
    category: "lich-trinh",
    cover: "village",
    daysAgo: 238,
    status: "published",
    views: 410,
    vi: {
      title: "Du lịch Siberia cùng trẻ em và người lớn tuổi: lịch trình nhẹ nhàng",
      excerpt: "Đưa cả gia đình đến Siberia hoàn toàn khả thi nếu lịch trình đủ thong thả. Gợi ý điểm đến, nhịp độ và lưu ý sức khỏe cho trẻ nhỏ và ông bà.",
      coverAlt: "Gia đình nhiều thế hệ đi dạo giữa những ngôi nhà gỗ trong làng Siberia",
      sections: [
        sec("Chọn mùa phù hợp cho gia đình", [
          "Mùa hè là lựa chọn dễ dàng nhất với thời tiết ôn hòa, ngày dài và nhiều hoạt động ngoài trời nhẹ nhàng. Trẻ nhỏ có thể chơi ven hồ, còn ông bà thoải mái dạo bộ mà không lo lạnh.",
          "Mùa đông vẫn có thể đi nhưng cần chuẩn bị trang phục rất kỹ và rút ngắn thời gian ngoài trời. Với trẻ dưới năm tuổi hoặc người lớn tuổi sức khỏe yếu, nên cân nhắc kỹ trước khi chọn mùa đông.",
        ]),
        sec("Gợi ý lịch trình 6 ngày thong thả", [
          "Hai ngày đầu ở Irkutsk với Khu 130, bờ sông Angara và tàu phá băng Angara, xen kẽ thời gian nghỉ trưa. Ngày thứ ba đi Taltsy và Listvyanka, nghỉ đêm ven hồ.",
          "Ba ngày còn lại có thể ra Olkhon nếu cả nhà chịu được đường xa, hoặc ở lại Listvyanka đi thuyền và dạo bộ ngắn. Điều quan trọng là không nhồi nhét quá nhiều điểm đến trong một ngày.",
        ], [
          "Ngày 1–2: Irkutsk, nghỉ trưa mỗi ngày",
          "Ngày 3: Taltsy và Listvyanka",
          "Ngày 4–5: Olkhon hoặc thư giãn ở Listvyanka",
          "Ngày 6: Trở về Irkutsk",
        ]),
        sec("Lưu ý sức khỏe và di chuyển", [
          "Đường ra Olkhon khá xa và có đoạn đường đất xóc, vì vậy hãy cho người lớn tuổi nghỉ giữa chặng. Mang theo thuốc cá nhân đầy đủ cùng đơn thuốc ghi rõ tên hoạt chất.",
          "Trẻ nhỏ dễ mệt và lạnh hơn người lớn, nên luôn có sẵn áo ấm, đồ ăn nhẹ và nước uống. Bảo hiểm du lịch có chi trả y tế là điều không nên bỏ qua.",
        ], [
          "Thuốc cá nhân và đơn thuốc",
          "Áo ấm dự phòng cho trẻ",
          "Đồ ăn nhẹ quen thuộc",
          "Bảo hiểm du lịch có chi trả y tế",
        ]),
        sec("Vì sao nên có hướng dẫn viên riêng?", [
          "Đi theo gia đình nhiều thế hệ, nhịp độ cần linh hoạt hơn so với tour đoàn thông thường. Hướng dẫn viên riêng nói tiếng Việt có thể điều chỉnh lịch trình theo sức khỏe từng người.",
          "Họ cũng giúp gọi món phù hợp khẩu vị trẻ em và người lớn tuổi, tìm nhà vệ sinh hay hỗ trợ khi cần đến cơ sở y tế. Nhờ vậy, cả nhà có thể tận hưởng chuyến đi mà không lo lắng.",
        ]),
      ],
    },
    en: null,
  },
  {
    slug: "lich-trinh-6-ngay-dao-olkhon-ho-baikal-mua-he",
    category: "lich-trinh",
    cover: "olkhon",
    daysAgo: 1,
    status: "pending",
    views: 50,
    vi: {
      title: "Lịch trình 6 ngày đảo Olkhon mùa hè: chậm rãi bên hồ Baikal",
      excerpt: "Sáu ngày mùa hè sống chậm trên đảo Olkhon: hoàng hôn ở Shamanka, tour bắc đảo, đi thuyền và dạo thảo nguyên. Lịch trình cho người muốn nghỉ dưỡng thật sự.",
      coverAlt: "Thảo nguyên đảo Olkhon nhìn ra mặt hồ Baikal xanh vào mùa hè",
      sections: [
        sec("Ngày 1: Irkutsk đến Olkhon", [
          "Khởi hành sớm từ Irkutsk, đi xe vài giờ qua thảo nguyên rồi lên phà ra đảo. Vào mùa cao điểm có thể phải xếp hàng chờ phà, vì vậy hãy chuẩn bị đồ ăn nhẹ và kiên nhẫn.",
          "Chiều nhận phòng ở Khuzhir và đi bộ ra mỏm đá Shaman ngắm hoàng hôn. Một bữa tối với cá omul nướng là khởi đầu tuyệt vời.",
        ]),
        sec("Ngày 2–3: Bắc đảo và nam đảo", [
          "Ngày thứ hai đi tour bắc đảo đến mũi Khoboy, qua các vách đá và bãi cát hoang sơ. Ngày thứ ba khám phá phía nam đảo với thảo nguyên rộng và những vịnh nhỏ yên bình.",
          "Mỗi tour kéo dài gần cả ngày trên xe địa hình, nên chuẩn bị áo gió, kem chống nắng và nước uống. Bữa trưa thường là súp cá nấu ngoài trời.",
        ], [
          "Mũi Khoboy và vách đá phía bắc",
          "Thảo nguyên và vịnh nhỏ phía nam",
          "Súp cá nấu ngoài trời",
        ]),
        sec("Ngày 4–5: Đi thuyền và sống chậm", [
          "Một chuyến thuyền trên hồ cho bạn góc nhìn khác về Olkhon và có thể ghé các đảo nhỏ quanh eo Maloye More. Thời gian còn lại dành cho dạo bộ, đọc sách bên hồ hoặc tắm banya.",
          "Đây là những ngày không cần lịch trình cố định, hãy để bản thân hòa vào nhịp sống chậm của đảo. Nếu thời tiết đẹp, đừng bỏ lỡ bầu trời sao đêm rất trong.",
        ], [
          "Đi thuyền quanh eo Maloye More",
          "Dạo bộ trên các đồi ven hồ",
          "Banya và tắm hồ nhanh",
          "Ngắm sao đêm",
        ]),
        sec("Ngày 6: Trở về Irkutsk", [
          "Rời đảo vào buổi sáng để tránh xếp hàng phà buổi chiều. Trên đường về, có thể dừng chân ở một làng Buryat nhỏ để thưởng thức buuzy.",
          "Lịch phà và tình trạng đường thay đổi theo mùa, cần kiểm tra với hướng dẫn viên trước chuyến đi. Nên đặt chỗ ở sớm vì mùa hè trên đảo rất đông khách.",
        ]),
      ],
    },
    en: null,
  },
];
