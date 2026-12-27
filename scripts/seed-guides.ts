/**
 * Nạp 3 hồ sơ hướng dẫn viên mẫu để xem thử trang /guides. Hồ sơ mẫu
 * không có ảnh (site hiện chữ cái đầu của tên); thay bằng hồ sơ thật trong
 * "Hướng dẫn viên" ở trang quản trị rồi xoá mẫu đi.
 *
 *   npm run db:seed-guides            # thêm / cập nhật hồ sơ mẫu
 *   npm run db:seed-guides -- --reset # xoá hồ sơ mẫu
 *
 * Mọi dòng mẫu có id bắt đầu bằng "demo-guide-", nên --reset không đụng hồ sơ thật.
 */
import "./env";
import { and, like, notInArray } from "drizzle-orm";
import { db, pool, schema } from "@/lib/db";

const { tourGuide } = schema;

const GUIDES: (typeof tourGuide.$inferInsert)[] = [
  {
    id: "demo-guide-anna",
    slug: "anna-volkova",
    name: "Anna Volkova",
    title: "Lead guide in Irkutsk",
    languages: "English, Russian, German",
    regions: "Irkutsk, Lake Baikal, Olkhon Island",
    experienceYears: 9,
    summary:
      "Born and raised in Irkutsk, Anna has guided more than 200 groups around Baikal in both the ice season and summer.",
    bio: [
      "Anna studied geography at Irkutsk State University and started guiding on Lake Baikal straight after graduating. She knows every bus stop, café and guesthouse around the lake, so itineraries can change with the weather.",
      "In winter she takes guests to the blue ice at Listvyanka and Cape Khoboy; in summer it is hiking on Olkhon Island and boat trips along the shore. Guests often remember her evening stories about Buryat culture by the fire.",
    ].join("\n\n"),
    sr: {
      title: "Glavni vodič u Irkutsku",
      languages: "engleski, ruski, nemački",
      regions: "Irkutsk, Bajkalsko jezero, ostrvo Oljhon",
      summary:
        "Anna je rođena i odrasla u Irkutsku i do sada je povela više od 200 grupa oko Bajkala, i u sezoni leda i leti.",
      bio: [
        "Anna je završila geografiju na Državnom univerzitetu u Irkutsku i odmah posle studija počela da vodi ture po Bajkalu. Zna svaku autobusku stanicu, kafe i pansion oko jezera, pa se plan puta lako prilagođava vremenu.",
        "Zimi goste vodi na plavi led kod Listvjanke i na rt Hoboj, a leti na planinarenje po ostrvu Oljhon i vožnju brodom duž obale. Gosti često pamte njene večernje priče o burjatskoj kulturi pored vatre.",
      ].join("\n\n"),
    },
    position: 0,
  },
  {
    id: "demo-guide-dmitry",
    slug: "dmitry-sokolov",
    name: "Dmitry Sokolov",
    title: "Trans-Siberian Railway specialist",
    languages: "English, Russian",
    regions: "Trans-Siberian Railway, Novosibirsk, Krasnoyarsk",
    experienceYears: 7,
    summary: "Dmitry has travelled the full Moscow – Vladivostok line seven times and handles train tickets and stays for the group.",
    bio: [
      "Dmitry worked as a railway engineer in Novosibirsk before becoming a guide. He knows which carriages to book, which trains to take and which stations are worth a stop so the journey never gets too tiring.",
      "Travelling with Dmitry, guests learn how to order food on board, shop at the stations and chat with locals using a few simple Russian phrases.",
    ].join("\n\n"),
    sr: {
      title: "Stručnjak za Transsibirsku železnicu",
      languages: "engleski, ruski",
      regions: "Transsibirska železnica, Novosibirsk, Krasnojarsk",
      summary:
        "Dmitry je sedam puta prošao celu prugu Moskva – Vladivostok i brine o kartama za voz i smeštaju za grupu.",
      bio: [
        "Pre nego što je postao vodič, Dmitry je radio kao železnički inženjer u Novosibirsku. Zna koja kola rezervisati, kojim vozovima ići i na kojim stanicama vredi stati da put ne bude naporan.",
        "Uz njega gosti nauče da naruče hranu u vozu, kupuju na stanicama i popričaju sa meštanima uz nekoliko jednostavnih ruskih fraza.",
      ].join("\n\n"),
    },
    position: 1,
  },
  {
    id: "demo-guide-elena",
    slug: "elena-morozova",
    name: "Elena Morozova",
    title: "Altai region guide",
    languages: "English, Russian",
    regions: "Altai, Barnaul, Lake Teletskoye",
    experienceYears: 5,
    summary: "Elena leads hiking routes and road trips along the Chuysky Trakt, ideal for groups who love wild nature.",
    bio: [
      "Elena grew up in Barnaul and has spent every summer since her teens exploring the valleys and lakes of Altai. A qualified mountain instructor, she plans each route around the group's fitness.",
      "She packs hearty local food for the days far from town and always has a backup plan when the weather turns.",
    ].join("\n\n"),
    sr: {
      title: "Vodič za Altaj",
      languages: "engleski, ruski",
      regions: "Altaj, Barnaul, Telecko jezero",
      summary:
        "Elena vodi planinarske ture i putovanja kolima duž Čujskog trakta, što je idealno za grupe koje vole divlju prirodu.",
      bio: [
        "Elena je odrasla u Barnaulu i od tinejdžerskih dana svako leto istražuje doline i jezera Altaja. Licencirani je planinski instruktor i svaku rutu prilagođava kondiciji grupe.",
        "Za dane daleko od naselja nosi obilnu domaću hranu i uvek ima rezervni plan ako se vreme pokvari.",
      ].join("\n\n"),
    },
    position: 2,
  },
];

async function main() {
  if (process.argv.includes("--reset")) {
    const deleted = await db.delete(tourGuide).where(like(tourGuide.id, "demo-guide-%")).returning({ id: tourGuide.id });
    console.log(`Đã xoá ${deleted.length} hồ sơ mẫu.`);
    return;
  }
  // Hồ sơ mẫu cũ không còn trong danh sách thì xoá
  const keep = GUIDES.map((g) => g.id as string);
  await db.delete(tourGuide).where(and(like(tourGuide.id, "demo-guide-%"), notInArray(tourGuide.id, keep)));
  for (const guide of GUIDES) {
    await db
      .insert(tourGuide)
      .values(guide)
      .onConflictDoUpdate({ target: tourGuide.id, set: { ...guide, id: undefined, updatedAt: new Date() } });
  }
  console.log(`Đã nạp ${GUIDES.length} hồ sơ hướng dẫn viên mẫu.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
