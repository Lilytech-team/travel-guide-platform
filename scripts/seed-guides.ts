/**
 * Nạp 3 hồ sơ hướng dẫn viên mẫu để xem thử trang /huong-dan-vien. Hồ sơ mẫu
 * không có ảnh (site hiện chữ cái đầu của tên); thay bằng hồ sơ thật trong
 * "Hướng dẫn viên" ở trang quản trị rồi xoá mẫu đi.
 *
 *   npm run db:seed-guides            # thêm / cập nhật hồ sơ mẫu
 *   npm run db:seed-guides -- --reset # xoá hồ sơ mẫu
 *
 * Mọi dòng mẫu có id bắt đầu bằng "demo-guide-", nên --reset không đụng hồ sơ thật.
 */
import "./env";
import { like } from "drizzle-orm";
import { db, pool, schema } from "@/lib/db";

const { tourGuide } = schema;

const GUIDES: (typeof tourGuide.$inferInsert)[] = [
  {
    id: "demo-guide-minh-anh",
    slug: "nguyen-minh-anh",
    name: "Nguyễn Minh Anh",
    title: "Hướng dẫn viên chính tại Irkutsk",
    languages: "Tiếng Việt, Tiếng Nga, Tiếng Anh",
    regions: "Irkutsk, Hồ Baikal, Đảo Olkhon",
    experienceYears: 8,
    summary:
      "Sống ở Irkutsk từ thời du học, Minh Anh đã dẫn hơn 200 đoàn khách Việt đi Baikal cả mùa băng lẫn mùa hè.",
    bio: [
      "Minh Anh sang Irkutsk du học ngành địa lý năm 2012 rồi ở lại làm hướng dẫn viên. Chị thuộc từng bến xe, quán ăn và homestay quanh hồ Baikal, nên lịch trình luôn linh hoạt theo thời tiết.",
      "Mùa đông, chị đưa khách ngắm băng xanh ở Listvyanka và mũi Khoboy; mùa hè là trekking trên đảo Olkhon và đi thuyền dọc bờ hồ. Khách hay nhớ nhất những buổi tối nghe chị kể chuyện văn hoá Buryat bên bếp lửa.",
    ].join("\n\n"),
    en: {
      title: "Lead guide in Irkutsk",
      languages: "Vietnamese, Russian, English",
      regions: "Irkutsk, Lake Baikal, Olkhon Island",
      summary:
        "Based in Irkutsk since her student days, Minh Anh has guided more than 200 Vietnamese groups around Baikal in both winter and summer.",
      bio: [
        "Minh Anh moved to Irkutsk to study geography in 2012 and stayed on as a guide. She knows every bus stop, café and guesthouse around Lake Baikal, so itineraries can change with the weather.",
        "In winter she takes guests to the blue ice at Listvyanka and Cape Khoboy; in summer it is hiking on Olkhon Island and boat trips along the shore. Guests often remember her evening stories about Buryat culture by the fire.",
      ].join("\n\n"),
    },
    position: 0,
  },
  {
    id: "demo-guide-quoc-huy",
    slug: "tran-quoc-huy",
    name: "Trần Quốc Huy",
    title: "Chuyên tuyến tàu xuyên Siberia",
    languages: "Tiếng Việt, Tiếng Nga",
    regions: "Tàu xuyên Siberia, Novosibirsk, Krasnoyarsk",
    experienceYears: 6,
    summary: "Huy đã đi trọn tuyến Moskva – Vladivostok bảy lần và lo trọn vé tàu, chỗ nghỉ cho đoàn.",
    bio: [
      "Huy làm kỹ sư đường sắt ở Novosibirsk trước khi chuyển sang dẫn tour. Anh hiểu cách chọn toa, giờ tàu và các ga nên dừng lại để chuyến đi không quá mệt.",
      "Đi cùng Huy, khách được hướng dẫn cách gọi món trên tàu, mua đồ ở ga và trò chuyện với người bản địa bằng vài câu tiếng Nga đơn giản.",
    ].join("\n\n"),
    en: {
      title: "Trans-Siberian Railway specialist",
      languages: "Vietnamese, Russian",
      regions: "Trans-Siberian Railway, Novosibirsk, Krasnoyarsk",
      summary: "Huy has travelled the full Moscow – Vladivostok line seven times and handles train tickets and stays for the group.",
      bio: [
        "Huy worked as a railway engineer in Novosibirsk before becoming a guide. He knows which carriages to book, which trains to take and which stations are worth a stop so the journey never gets too tiring.",
        "Travelling with Huy, guests learn how to order food on board, shop at the stations and chat with locals using a few simple Russian phrases.",
      ].join("\n\n"),
    },
    position: 1,
  },
  {
    id: "demo-guide-thu-ha",
    slug: "le-thu-ha",
    name: "Lê Thu Hà",
    title: "Hướng dẫn viên vùng Altai",
    languages: "Tiếng Việt, Tiếng Nga, Tiếng Anh",
    regions: "Altai, Barnaul, Hồ Teletskoye",
    experienceYears: 5,
    summary: "Thu Hà dẫn các tuyến trekking và lái xe đường Chuysky, hợp với nhóm thích thiên nhiên hoang sơ.",
    bio: [
      "Thu Hà lớn lên ở Hà Nội và chuyển đến Barnaul sau khi lập gia đình. Chị mê leo núi nên dành mọi mùa hè khám phá các thung lũng và hồ nước ở Altai.",
      "Chị lên lịch trình theo sức khoẻ từng nhóm, chuẩn bị đồ ăn Việt cho những ngày ở xa thị trấn và luôn có phương án dự phòng khi trời đổi gió.",
    ].join("\n\n"),
    en: {
      title: "Altai region guide",
      languages: "Vietnamese, Russian, English",
      regions: "Altai, Barnaul, Lake Teletskoye",
      summary: "Thu Hà leads hiking routes and drives along the Chuysky Tract, ideal for groups who love wild nature.",
      bio: [
        "Thu Hà grew up in Hanoi and moved to Barnaul after getting married. A keen hiker, she spends every summer exploring the valleys and lakes of Altai.",
        "She plans each itinerary around the group's fitness, packs Vietnamese food for the days far from town and always has a backup plan when the weather turns.",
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
