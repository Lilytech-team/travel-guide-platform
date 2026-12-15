/**
 * Ảnh thật cho bài demo: ảnh miễn phí từ Unsplash (Unsplash License), đã tải về
 * public/images/demo/<tên>.jpg. Nguồn từng ảnh xem public/images/demo/CREDITS.md.
 *
 * Mỗi bài có một ảnh bìa riêng và một ảnh minh hoạ chèn giữa bài, chọn theo chủ đề.
 */

type Photo = { unsplash: string; en: string; ru: string };

export const DEMO_PHOTOS = {
  // Hồ Baikal
  "baikal-clear-ice-cracks": { unsplash: "photo-1553785063-9e892a3f15b6", en: "Clear ice with long cracks on Lake Baikal", ru: "Прозрачный лёд с длинными трещинами на Байкале" },
  "baikal-ice-cracks-night": { unsplash: "photo-1553964125-e5327de9cb79", en: "White cracks in the dark blue ice of Lake Baikal", ru: "Белые трещины в тёмно-синем льду Байкала" },
  "baikal-ice-sunset": { unsplash: "photo-1602256976419-c82585fe73a7", en: "Ice formations on the Baikal shore at sunset", ru: "Ледяные торосы на берегу Байкала на закате" },
  "baikal-ice-cave": { unsplash: "photo-1614000531712-0cb05134239c", en: "A traveller photographing an ice grotto on Lake Baikal", ru: "Путешественник фотографирует ледяной грот на Байкале" },
  "baikal-rock-cape-ice": { unsplash: "photo-1617835594990-7cd5a9b5d153", en: "A rocky cape above frozen Lake Baikal", ru: "Скалистый мыс над замёрзшим Байкалом" },
  "baikal-island-ice-dusk": { unsplash: "photo-1501675423372-9bfa95849e62", en: "A rocky island on the Baikal ice at dusk", ru: "Скалистый остров во льдах Байкала в сумерках" },
  "baikal-summer-bay": { unsplash: "photo-1548130516-2ca6aaeb84b9", en: "A turquoise bay and cliffs on Lake Baikal in summer", ru: "Бирюзовая бухта и скалы на Байкале летом" },
  "baikal-coast-pines": { unsplash: "photo-1571649425554-e94518844c37", en: "Lake Baikal seen through pines on the shore", ru: "Байкал сквозь сосны на берегу" },
  "baikal-frozen-shore-aerial": { unsplash: "photo-1645886113555-1fba484d4034", en: "A lakeside town on Baikal from above in winter", ru: "Посёлок на берегу Байкала с высоты зимой" },
  // Đảo Olkhon
  "olkhon-summer-coast": { unsplash: "photo-1548130729-90d4d11826f8", en: "Olkhon Island's coast and clear water in summer", ru: "Берег острова Ольхон и прозрачная вода летом" },
  "olkhon-shaman-rock-bay": { unsplash: "photo-1605639743310-db006cc1b95a", en: "Shaman Rock and its curved beach on Olkhon Island", ru: "Скала Шаманка и изогнутый пляж на острове Ольхон" },
  "olkhon-shaman-rock-reflection": { unsplash: "photo-1605639766836-ec48fae34fa5", en: "Shaman Rock reflected in still water", ru: "Скала Шаманка отражается в неподвижной воде" },
  "olkhon-shaman-rock-green": { unsplash: "photo-1630165614250-6c9fa477bc83", en: "Shaman Rock seen from a green hillside", ru: "Скала Шаманка с зелёного склона холма" },
  "olkhon-shaman-rock-winter": { unsplash: "photo-1579524948985-4d2797bd2b58", en: "Shaman Rock surrounded by winter ice", ru: "Скала Шаманка среди зимнего льда" },
  "olkhon-ice-starry-night": { unsplash: "photo-1575297274481-1273a176f028", en: "A starry sky over the ice near Olkhon", ru: "Звёздное небо над льдом у Ольхона" },
  "olkhon-evening-shore": { unsplash: "photo-1711822814943-0d28b7c69af3", en: "Olkhon's rocky shore in the late evening", ru: "Скалистый берег Ольхона поздним вечером" },
  // Irkutsk
  "irkutsk-green-carved-windows": { unsplash: "photo-1635179163801-7d0eae0327bf", en: "Carved wooden window frames on an old Irkutsk house", ru: "Резные деревянные наличники на старом иркутском доме" },
  "irkutsk-carved-window": { unsplash: "photo-1680432611033-51aa83b1daf6", en: "A Siberian-style carved wooden window", ru: "Резное деревянное окно в сибирском стиле" },
  "irkutsk-carved-house-rowan": { unsplash: "photo-1571140783048-86a80dd63ce8", en: "A carved wooden house beside a rowan tree", ru: "Резной деревянный дом рядом с рябиной" },
  "irkutsk-old-window": { unsplash: "photo-1635301339551-eb8922710f6d", en: "An old window in a green-painted wooden wall", ru: "Старое окно в стене из дерева, окрашенной в зелёный цвет" },
  "irkutsk-wooden-church": { unsplash: "photo-1554639360-a0e66819445b", en: "The domes of a traditional Russian wooden church", ru: "Купола традиционной русской деревянной церкви" },
  "taltsy-wooden-church": { unsplash: "photo-1615529684309-2f17f7bc71e5", en: "A wooden church in an open-air architecture museum", ru: "Деревянная церковь в музее архитектуры под открытым небом" },
  "irkutsk-red-brick-building": { unsplash: "photo-1638702091627-862328ec79f2", en: "A historic red-brick building in central Irkutsk", ru: "Историческое здание из красного кирпича в центре Иркутска" },
  "irkutsk-street-signs": { unsplash: "photo-1598892484366-9c2081b7634b", en: "Signposts on an Irkutsk street", ru: "Указатели на иркутской улице" },
  "irkutsk-rainy-street": { unsplash: "photo-1566279849693-0ac3c9b11654", en: "An Irkutsk street on a rainy day", ru: "Иркутская улица в дождливый день" },
  // Altai
  "chuysky-valley-river": { unsplash: "photo-1641555128422-12a08a5028f1", en: "A river winding through a valley along the Chuysky Trakt", ru: "Река, петляющая по долине вдоль Чуйского тракта" },
  "altai-river-valley": { unsplash: "photo-1635499829006-f18084159cd7", en: "A river valley between Altai's rocky mountains", ru: "Речная долина среди скалистых гор Алтая" },
  "altai-turquoise-lake": { unsplash: "photo-1635538367564-c49985fb8df2", en: "A turquoise lake in the Altai pine forest", ru: "Бирюзовое озеро в алтайском хвойном лесу" },
  "katun-turquoise-river": { unsplash: "photo-1635499829690-47846948b60b", en: "The turquoise Katun rushing over rocks", ru: "Бирюзовая Катунь, бегущая по камням" },
  "altai-suspension-bridge": { unsplash: "photo-1628534795682-94f707b4ce9e", en: "A suspension bridge over a river in Altai", ru: "Подвесной мост через реку на Алтае" },
  "altai-autumn-larch": { unsplash: "photo-1641555130479-473595f33bd2", en: "Larch forest turning gold in an Altai autumn", ru: "Лиственничный лес золотится алтайской осенью" },
  "altai-golden-steppe": { unsplash: "photo-1720192651180-3793b3d74098", en: "Golden steppe below Altai's snowy ridges", ru: "Золотая степь под заснеженными хребтами Алтая" },
  "altai-green-valley": { unsplash: "photo-1619426288206-e678b4d09d2d", en: "Green meadows below Altai's snowy peaks", ru: "Зелёные луга под заснеженными вершинами Алтая" },
  "altai-meadow-mountains": { unsplash: "photo-1635233995033-d17b2c6a6463", en: "A flower meadow and distant mountains in Altai", ru: "Цветущий луг и далёкие горы на Алтае" },
  "altai-camp-glacier": { unsplash: "photo-1649257937502-9802dd59a3ad", en: "Trekkers' tents below an Altai glacier", ru: "Палатки туристов под алтайским ледником" },
  "altai-flowers-snow-peaks": { unsplash: "photo-1615364989603-7c575b346199", en: "Wildflowers in front of Altai's snowy range", ru: "Полевые цветы на фоне заснеженного хребта Алтая" },
  "altai-snow-peaks": { unsplash: "photo-1631157397211-a22f2466a3e4", en: "Altai's snowy peaks under a blue sky", ru: "Заснеженные вершины Алтая под голубым небом" },
  // Tàu và đường sắt
  "circum-baikal-tunnel": { unsplash: "photo-1706217858880-741d37f28a83", en: "Rails and a stone tunnel on the Baikal shore", ru: "Рельсы и каменный тоннель на берегу Байкала" },
  "railway-mountain-forest": { unsplash: "photo-1662220435347-af2e45f1dea2", en: "A railway line below mountains and taiga", ru: "Железная дорога у подножия гор и тайги" },
  "russian-train-platform": { unsplash: "photo-1652267032788-3e8050bca2ea", en: "A long-distance train waiting at the platform", ru: "Поезд дальнего следования ждёт на платформе" },
  "train-corridor": { unsplash: "photo-1732654796459-136e0368ad56", en: "A sleeper-car corridor with sunlight through the windows", ru: "Коридор спального вагона с солнцем из окон" },
  "train-window-view": { unsplash: "photo-1535728699252-b064f980e8db", en: "Forest scenery passing the train window", ru: "Лесные пейзажи за окном поезда" },
  "railway-winter-forest": { unsplash: "photo-1693732601878-ebb00620bd39", en: "A railway through snowy winter forest", ru: "Железная дорога через заснеженный зимний лес" },
  "railway-snow-curve": { unsplash: "photo-1639841959939-f4b5b2d26bfe", en: "Rails curving across snowy Siberian hills", ru: "Рельсы изгибаются среди заснеженных сибирских холмов" },
  "samovar-tea": { unsplash: "photo-1601836282661-e8285c9aff74", en: "A samovar with pastries for tea", ru: "Самовар и выпечка к чаю" },
  // Mùa đông, rừng, làng
  "snowy-spruce-road": { unsplash: "photo-1666563824867-876ac8874ca4", en: "A road through snow-covered spruce forest", ru: "Дорога через заснеженный еловый лес" },
  "ice-fishing-lake": { unsplash: "photo-1642947804373-5841e14ef048", en: "An ice fisher on a frozen lake", ru: "Рыбак на замёрзшем озере" },
  "winter-fence-sunset": { unsplash: "photo-1602191173720-465f76d5e238", en: "A snow-capped wooden fence in winter evening light", ru: "Деревянный забор в снегу в свете зимнего вечера" },
  "siberia-snowy-highway": { unsplash: "photo-1635315980505-0e5147f3cb81", en: "A highway through Siberia's snowy hills", ru: "Шоссе среди заснеженных сибирских холмов" },
  "winter-foggy-road": { unsplash: "photo-1611311219004-b231162365e1", en: "A forest road in winter fog", ru: "Лесная дорога в зимнем тумане" },
  "winter-forest-stairs": { unsplash: "photo-1604952143206-e6f24c8dca75", en: "Wooden steps leading into a snowy forest", ru: "Деревянные ступени, ведущие в заснеженный лес" },
  "aurora-green-mountain": { unsplash: "photo-1631265806136-63070e32c9b0", en: "Green aurora above mountains at night", ru: "Зелёное полярное сияние над горами ночью" },
  "taiga-lake": { unsplash: "photo-1623029504879-7199b8f300e2", en: "A lake in the taiga on a sunny day", ru: "Озеро в тайге в солнечный день" },
  "birch-forest-path": { unsplash: "photo-1696604646570-f6586361d373", en: "A path through a birch forest", ru: "Тропинка в берёзовом лесу" },
  "village-house-lights": { unsplash: "photo-1739598772507-5451b17141ac", en: "A village house lit up on a snowy evening", ru: "Деревенский дом с огнями снежным вечером" },
  // Ẩm thực, chợ, banya
  "matryoshka-stall": { unsplash: "photo-1667238099424-fff238aa6557", en: "A stall of colourful matryoshka dolls", ru: "Прилавок с разноцветными матрёшками" },
  "matryoshka-dolls": { unsplash: "photo-1526578410734-17a617547636", en: "Hand-painted matryoshka dolls", ru: "Матрёшки ручной росписи" },
  "russian-table-spread": { unsplash: "photo-1548940740-204726a19be3", en: "A table of soup, bread and side dishes", ru: "Стол с супом, хлебом и закусками" },
  "dumplings-handmade": { unsplash: "photo-1589047133481-02b4a5327d89", en: "Hand-folded meat dumplings before steaming", ru: "Пельмени ручной лепки перед варкой на пару" },
  "pelmeni": { unsplash: "photo-1581515092908-42bae9a80350", en: "A bowl of hot pelmeni", ru: "Тарелка горячих пельменей" },
  "banya-wooden-room": { unsplash: "photo-1713270176394-3f9f91f43905", en: "A wooden banya steam room", ru: "Деревянная парная в бане" },
  "banya-steam-stones": { unsplash: "photo-1660735698223-23a4edefa264", en: "Steam rising from the stove stones in a banya", ru: "Пар поднимается от камней печи в бане" },
  "hikers-group": { unsplash: "photo-1539635278303-d4002c07eae3", en: "A group of travellers hiking together", ru: "Группа путешественников в совместном походе" },
} satisfies Record<string, Photo>;

export type DemoPhoto = keyof typeof DEMO_PHOTOS;

/** Ảnh bìa và ảnh minh hoạ giữa bài, theo slug. */
export const POST_PHOTOS: Record<string, { cover: DemoPhoto; inline: DemoPhoto }> = {
  "kinh-nghiem-ngam-bang-xanh-ho-baikal": { cover: "baikal-clear-ice-cracks", inline: "baikal-ice-cracks-night" },
  "dao-olkhon-va-mom-da-shaman-ho-baikal": { cover: "olkhon-shaman-rock-bay", inline: "olkhon-shaman-rock-green" },
  "listvyanka-thi-tran-ben-ho-baikal": { cover: "baikal-coast-pines", inline: "baikal-frozen-shore-aerial" },
  "duong-sat-circum-baikal-ven-ho-baikal": { cover: "circum-baikal-tunnel", inline: "railway-mountain-forest" },
  "ho-baikal-mua-he-nen-lam-gi": { cover: "baikal-summer-bay", inline: "olkhon-evening-shore" },
  "meo-chup-anh-dep-tren-bang-ho-baikal": { cover: "baikal-ice-sunset", inline: "baikal-ice-cave" },
  "khu-130-irkutsk-pho-nha-go": { cover: "irkutsk-green-carved-windows", inline: "irkutsk-carved-window" },
  "nha-go-co-irkutsk-cung-duong-di-bo": { cover: "irkutsk-carved-house-rowan", inline: "irkutsk-old-window" },
  "bao-tang-kien-truc-go-taltsy-irkutsk": { cover: "taltsy-wooden-church", inline: "irkutsk-wooden-church" },
  "cho-trung-tam-irkutsk-am-thuc-dia-phuong": { cover: "matryoshka-stall", inline: "russian-table-spread" },
  "mot-ngay-dao-bo-trung-tam-irkutsk": { cover: "irkutsk-red-brick-building", inline: "irkutsk-street-signs" },
  "irkutsk-mua-dong-co-gi-choi": { cover: "winter-fence-sunset", inline: "siberia-snowy-highway" },
  "cung-duong-chuysky-trakt-altai": { cover: "chuysky-valley-river", inline: "altai-river-valley" },
  "ho-teletskoye-vien-ngoc-xanh-altai": { cover: "altai-turquoise-lake", inline: "taiga-lake" },
  "song-katun-va-chemal-altai": { cover: "katun-turquoise-river", inline: "altai-suspension-bridge" },
  "altai-mua-thu-sac-vang-rung-thong": { cover: "altai-autumn-larch", inline: "altai-golden-steppe" },
  "cach-di-chuyen-den-altai": { cover: "altai-green-valley", inline: "altai-meadow-mountains" },
  "trekking-altai-cho-nguoi-moi-bat-dau": { cover: "altai-camp-glacier", inline: "altai-flowers-snow-peaks" },
  "tau-xuyen-siberia-chang-moscow-irkutsk": { cover: "russian-train-platform", inline: "train-window-view" },
  "chon-hang-giuong-tau-xuyen-siberia": { cover: "train-corridor", inline: "train-window-view" },
  "cuoc-song-tren-tau-xuyen-siberia": { cover: "samovar-tea", inline: "train-corridor" },
  "chang-irkutsk-ulan-ude-tau-xuyen-siberia": { cover: "railway-mountain-forest", inline: "olkhon-evening-shore" },
  "tau-xuyen-siberia-mua-dong-trai-nghiem": { cover: "railway-winter-forest", inline: "winter-foggy-road" },
  "chuan-bi-hanh-ly-di-tau-xuyen-siberia": { cover: "train-window-view", inline: "winter-forest-stairs" },
  "chuan-bi-quan-ao-du-lich-siberia-am-30-do": { cover: "snowy-spruce-road", inline: "ice-fishing-lake" },
  "sim-dien-thoai-thanh-toan-tien-mat-khi-du-lich-nga": { cover: "irkutsk-rainy-street", inline: "matryoshka-dolls" },
  "am-thuc-buryat-mon-ngon-quanh-ho-baikal": { cover: "dumplings-handmade", inline: "pelmeni" },
  "trai-nghiem-tam-banya-kieu-nga-o-siberia": { cover: "banya-wooden-room", inline: "banya-steam-stones" },
  "dat-huong-dan-vien-noi-tieng-viet-tai-siberia": { cover: "hikers-group", inline: "olkhon-shaman-rock-reflection" },
  "nen-du-lich-siberia-mua-nao-dep-nhat": { cover: "aurora-green-mountain", inline: "olkhon-shaman-rock-winter" },
  "lich-trinh-5-ngay-irkutsk-ho-baikal": { cover: "olkhon-shaman-rock-reflection", inline: "irkutsk-carved-house-rowan" },
  "lich-trinh-7-ngay-ho-baikal-mua-dong": { cover: "baikal-rock-cape-ice", inline: "olkhon-ice-starry-night" },
  "lich-trinh-10-ngay-ho-baikal-va-altai": { cover: "altai-snow-peaks", inline: "baikal-island-ice-dusk" },
  "lich-trinh-14-ngay-tau-xuyen-siberia": { cover: "railway-snow-curve", inline: "circum-baikal-tunnel" },
  "du-lich-siberia-cung-tre-em-va-nguoi-lon-tuoi": { cover: "village-house-lights", inline: "birch-forest-path" },
  "lich-trinh-6-ngay-dao-olkhon-ho-baikal-mua-he": { cover: "olkhon-summer-coast", inline: "olkhon-shaman-rock-green" },
};

export const photoSrc = (name: DemoPhoto) => `/images/demo/${name}.jpg`;
