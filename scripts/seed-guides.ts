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
    ru: {
      title: "Ведущий гид в Иркутске",
      languages: "английский, русский, немецкий",
      regions: "Иркутск, Байкал, остров Ольхон",
      summary:
        "Анна родилась и выросла в Иркутске и провела по Байкалу более 200 групп — и в сезон льда, и летом.",
      bio: [
        "Анна окончила географический факультет Иркутского университета и сразу начала водить экскурсии по Байкалу. Она знает каждую остановку, кафе и гостевой дом вокруг озера, поэтому маршрут легко меняется под погоду.",
        "Зимой она возит гостей к голубому льду у Листвянки и на мыс Хобой, летом — походы по Ольхону и прогулки на лодке вдоль берега. Многим запоминаются её вечерние рассказы о бурятской культуре у костра.",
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
    ru: {
      title: "Специалист по Транссибу",
      languages: "английский, русский",
      regions: "Транссибирская магистраль, Новосибирск, Красноярск",
      summary: "Дмитрий семь раз проехал весь путь Москва – Владивосток и берёт на себя билеты и проживание для группы.",
      bio: [
        "До того как стать гидом, Дмитрий работал инженером-железнодорожником в Новосибирске. Он знает, какие вагоны выбрать, на какие поезда садиться и на каких станциях стоит остановиться, чтобы дорога не утомляла.",
        "С Дмитрием гости учатся заказывать еду в поезде, делать покупки на станциях и общаться с местными жителями.",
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
    ru: {
      title: "Гид по Алтаю",
      languages: "английский, русский",
      regions: "Алтай, Барнаул, Телецкое озеро",
      summary: "Елена водит походы и автомаршруты по Чуйскому тракту — идеально для тех, кто любит дикую природу.",
      bio: [
        "Елена выросла в Барнауле и с юности каждое лето исследует долины и озёра Алтая. Она инструктор по горному туризму и подбирает маршрут под физическую подготовку группы.",
        "Она берёт с собой сытную местную еду для дней вдали от посёлков и всегда держит запасной план на случай непогоды.",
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
