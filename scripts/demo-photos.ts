/**
 * Ảnh thật cho bài demo: ảnh miễn phí từ Unsplash (Unsplash License), đã tải về
 * public/images/demo/<tên>.jpg. Nguồn từng ảnh xem public/images/demo/CREDITS.md.
 *
 * Mỗi bài có một ảnh bìa riêng và một ảnh minh hoạ chèn giữa bài, chọn theo chủ đề.
 */

type Photo = { unsplash: string; en: string; sr: string };

export const DEMO_PHOTOS = {
  // Hồ Baikal
  "baikal-clear-ice-cracks": { unsplash: "photo-1553785063-9e892a3f15b6", en: "Clear ice with long cracks on Lake Baikal", sr: "Providan led sa dugim pukotinama na Bajkalskom jezeru" },
  "baikal-ice-cracks-night": { unsplash: "photo-1553964125-e5327de9cb79", en: "White cracks in the dark blue ice of Lake Baikal", sr: "Bele pukotine u tamnoplavom ledu Bajkala" },
  "baikal-ice-sunset": { unsplash: "photo-1602256976419-c82585fe73a7", en: "Ice formations on the Baikal shore at sunset", sr: "Ledene formacije na obali Bajkala u zalazak sunca" },
  "baikal-ice-cave": { unsplash: "photo-1614000531712-0cb05134239c", en: "A traveller photographing an ice grotto on Lake Baikal", sr: "Putnik fotografiše ledenu pećinu na Bajkalskom jezeru" },
  "baikal-rock-cape-ice": { unsplash: "photo-1617835594990-7cd5a9b5d153", en: "A rocky cape above frozen Lake Baikal", sr: "Stenoviti rt iznad zaleđenog Bajkala" },
  "baikal-island-ice-dusk": { unsplash: "photo-1501675423372-9bfa95849e62", en: "A rocky island on the Baikal ice at dusk", sr: "Stenovito ostrvo na bajkalskom ledu u sumrak" },
  "baikal-summer-bay": { unsplash: "photo-1548130516-2ca6aaeb84b9", en: "A turquoise bay and cliffs on Lake Baikal in summer", sr: "Tirkizni zaliv i litice na Bajkalu leti" },
  "baikal-coast-pines": { unsplash: "photo-1571649425554-e94518844c37", en: "Lake Baikal seen through pines on the shore", sr: "Bajkal kroz borove na obali" },
  "baikal-frozen-shore-aerial": { unsplash: "photo-1645886113555-1fba484d4034", en: "A lakeside town on Baikal from above in winter", sr: "Naselje na obali Bajkala iz vazduha, zimi" },
  // Đảo Olkhon
  "olkhon-summer-coast": { unsplash: "photo-1548130729-90d4d11826f8", en: "Olkhon Island's coast and clear water in summer", sr: "Obala ostrva Oljhon i bistra voda leti" },
  "olkhon-shaman-rock-bay": { unsplash: "photo-1605639743310-db006cc1b95a", en: "Shaman Rock and its curved beach on Olkhon Island", sr: "Šamanska stena i zavijena plaža na ostrvu Oljhon" },
  "olkhon-shaman-rock-reflection": { unsplash: "photo-1605639766836-ec48fae34fa5", en: "Shaman Rock reflected in still water", sr: "Odraz Šamanske stene u mirnoj vodi" },
  "olkhon-shaman-rock-green": { unsplash: "photo-1630165614250-6c9fa477bc83", en: "Shaman Rock seen from a green hillside", sr: "Šamanska stena sa zelene padine" },
  "olkhon-shaman-rock-winter": { unsplash: "photo-1579524948985-4d2797bd2b58", en: "Shaman Rock surrounded by winter ice", sr: "Šamanska stena okružena zimskim ledom" },
  "olkhon-ice-starry-night": { unsplash: "photo-1575297274481-1273a176f028", en: "A starry sky over the ice near Olkhon", sr: "Zvezdano nebo nad ledom kod Oljhona" },
  "olkhon-evening-shore": { unsplash: "photo-1711822814943-0d28b7c69af3", en: "Olkhon's rocky shore in the late evening", sr: "Stenovita obala Oljhona kasno uveče" },
  // Irkutsk
  "irkutsk-green-carved-windows": { unsplash: "photo-1635179163801-7d0eae0327bf", en: "Carved wooden window frames on an old Irkutsk house", sr: "Rezbareni drveni okviri prozora na staroj kući u Irkutsku" },
  "irkutsk-carved-window": { unsplash: "photo-1680432611033-51aa83b1daf6", en: "A Siberian-style carved wooden window", sr: "Rezbareni drveni prozor u sibirskom stilu" },
  "irkutsk-carved-house-rowan": { unsplash: "photo-1571140783048-86a80dd63ce8", en: "A carved wooden house beside a rowan tree", sr: "Rezbarena drvena kuća pored stabla jarebike" },
  "irkutsk-old-window": { unsplash: "photo-1635301339551-eb8922710f6d", en: "An old window in a green-painted wooden wall", sr: "Stari prozor u drvenom zidu obojenom u zeleno" },
  "irkutsk-wooden-church": { unsplash: "photo-1554639360-a0e66819445b", en: "The domes of a traditional Russian wooden church", sr: "Kupole tradicionalne ruske drvene crkve" },
  "taltsy-wooden-church": { unsplash: "photo-1615529684309-2f17f7bc71e5", en: "A wooden church in an open-air architecture museum", sr: "Drvena crkva u muzeju arhitekture na otvorenom" },
  "irkutsk-red-brick-building": { unsplash: "photo-1638702091627-862328ec79f2", en: "A historic red-brick building in central Irkutsk", sr: "Istorijska zgrada od crvene cigle u centru Irkutska" },
  "irkutsk-street-signs": { unsplash: "photo-1598892484366-9c2081b7634b", en: "Signposts on an Irkutsk street", sr: "Putokazi u jednoj ulici u Irkutsku" },
  "irkutsk-rainy-street": { unsplash: "photo-1566279849693-0ac3c9b11654", en: "An Irkutsk street on a rainy day", sr: "Ulica u Irkutsku po kišnom danu" },
  // Altai
  "chuysky-valley-river": { unsplash: "photo-1641555128422-12a08a5028f1", en: "A river winding through a valley along the Chuysky Trakt", sr: "Reka koja krivuda dolinom duž Čujskog trakta" },
  "altai-river-valley": { unsplash: "photo-1635499829006-f18084159cd7", en: "A river valley between Altai's rocky mountains", sr: "Rečna dolina između stenovitih planina Altaja" },
  "altai-turquoise-lake": { unsplash: "photo-1635538367564-c49985fb8df2", en: "A turquoise lake in the Altai pine forest", sr: "Tirkizno jezero u altajskoj borovoj šumi" },
  "katun-turquoise-river": { unsplash: "photo-1635499829690-47846948b60b", en: "The turquoise Katun rushing over rocks", sr: "Tirkizni Katunj juri preko stena" },
  "altai-suspension-bridge": { unsplash: "photo-1628534795682-94f707b4ce9e", en: "A suspension bridge over a river in Altai", sr: "Viseći most preko reke na Altaju" },
  "altai-autumn-larch": { unsplash: "photo-1641555130479-473595f33bd2", en: "Larch forest turning gold in an Altai autumn", sr: "Ariševa šuma u zlatnim bojama altajske jeseni" },
  "altai-golden-steppe": { unsplash: "photo-1720192651180-3793b3d74098", en: "Golden steppe below Altai's snowy ridges", sr: "Zlatna stepa ispod snežnih grebena Altaja" },
  "altai-green-valley": { unsplash: "photo-1619426288206-e678b4d09d2d", en: "Green meadows below Altai's snowy peaks", sr: "Zelene livade ispod snežnih vrhova Altaja" },
  "altai-meadow-mountains": { unsplash: "photo-1635233995033-d17b2c6a6463", en: "A flower meadow and distant mountains in Altai", sr: "Cvetna livada i daleke planine na Altaju" },
  "altai-camp-glacier": { unsplash: "photo-1649257937502-9802dd59a3ad", en: "Trekkers' tents below an Altai glacier", sr: "Šatori planinara ispod altajskog glečera" },
  "altai-flowers-snow-peaks": { unsplash: "photo-1615364989603-7c575b346199", en: "Wildflowers in front of Altai's snowy range", sr: "Poljsko cveće ispred snežnog venca Altaja" },
  "altai-snow-peaks": { unsplash: "photo-1631157397211-a22f2466a3e4", en: "Altai's snowy peaks under a blue sky", sr: "Snežni vrhovi Altaja pod plavim nebom" },
  // Tàu và đường sắt
  "circum-baikal-tunnel": { unsplash: "photo-1706217858880-741d37f28a83", en: "Rails and a stone tunnel on the Baikal shore", sr: "Šine i kameni tunel na obali Bajkala" },
  "railway-mountain-forest": { unsplash: "photo-1662220435347-af2e45f1dea2", en: "A railway line below mountains and taiga", sr: "Pruga ispod planina i tajge" },
  "russian-train-platform": { unsplash: "photo-1652267032788-3e8050bca2ea", en: "A long-distance train waiting at the platform", sr: "Voz na dugoj relaciji čeka na peronu" },
  "train-corridor": { unsplash: "photo-1732654796459-136e0368ad56", en: "A sleeper-car corridor with sunlight through the windows", sr: "Hodnik spavaćih kola obasjan suncem kroz prozore" },
  "train-window-view": { unsplash: "photo-1535728699252-b064f980e8db", en: "Forest scenery passing the train window", sr: "Šumski predeli kroz prozor voza" },
  "railway-winter-forest": { unsplash: "photo-1693732601878-ebb00620bd39", en: "A railway through snowy winter forest", sr: "Pruga kroz snežnu zimsku šumu" },
  "railway-snow-curve": { unsplash: "photo-1639841959939-f4b5b2d26bfe", en: "Rails curving across snowy Siberian hills", sr: "Šine koje zavijaju preko snežnih sibirskih brda" },
  "samovar-tea": { unsplash: "photo-1601836282661-e8285c9aff74", en: "A samovar with pastries for tea", sr: "Samovar i peciva uz čaj" },
  // Mùa đông, rừng, làng
  "snowy-spruce-road": { unsplash: "photo-1666563824867-876ac8874ca4", en: "A road through snow-covered spruce forest", sr: "Put kroz snegom prekrivenu smrčevu šumu" },
  "ice-fishing-lake": { unsplash: "photo-1642947804373-5841e14ef048", en: "An ice fisher on a frozen lake", sr: "Pecaroš na zaleđenom jezeru" },
  "winter-fence-sunset": { unsplash: "photo-1602191173720-465f76d5e238", en: "A snow-capped wooden fence in winter evening light", sr: "Drvena ograda pod snegom u zimskom večernjem svetlu" },
  "siberia-snowy-highway": { unsplash: "photo-1635315980505-0e5147f3cb81", en: "A highway through Siberia's snowy hills", sr: "Magistrala kroz snežna brda Sibira" },
  "winter-foggy-road": { unsplash: "photo-1611311219004-b231162365e1", en: "A forest road in winter fog", sr: "Šumski put u zimskoj magli" },
  "winter-forest-stairs": { unsplash: "photo-1604952143206-e6f24c8dca75", en: "Wooden steps leading into a snowy forest", sr: "Drvene stepenice koje vode u snežnu šumu" },
  "aurora-green-mountain": { unsplash: "photo-1631265806136-63070e32c9b0", en: "Green aurora above mountains at night", sr: "Zelena polarna svetlost iznad planina noću" },
  "taiga-lake": { unsplash: "photo-1623029504879-7199b8f300e2", en: "A lake in the taiga on a sunny day", sr: "Jezero u tajgi po sunčanom danu" },
  "birch-forest-path": { unsplash: "photo-1696604646570-f6586361d373", en: "A path through a birch forest", sr: "Staza kroz brezovu šumu" },
  "village-house-lights": { unsplash: "photo-1739598772507-5451b17141ac", en: "A village house lit up on a snowy evening", sr: "Osvetljena seoska kuća u snežnoj večeri" },
  // Ẩm thực, chợ, banya
  "matryoshka-stall": { unsplash: "photo-1667238099424-fff238aa6557", en: "A stall of colourful matryoshka dolls", sr: "Tezga sa šarenim matrjoškama" },
  "matryoshka-dolls": { unsplash: "photo-1526578410734-17a617547636", en: "Hand-painted matryoshka dolls", sr: "Ručno oslikane matrjoške" },
  "russian-table-spread": { unsplash: "photo-1548940740-204726a19be3", en: "A table of soup, bread and side dishes", sr: "Sto sa supom, hlebom i prilozima" },
  "dumplings-handmade": { unsplash: "photo-1589047133481-02b4a5327d89", en: "Hand-folded meat dumplings before steaming", sr: "Ručno pravljene knedle sa mesom pre kuvanja na pari" },
  "pelmeni": { unsplash: "photo-1581515092908-42bae9a80350", en: "A bowl of hot pelmeni", sr: "Činija vrućih pelmena" },
  "banya-wooden-room": { unsplash: "photo-1713270176394-3f9f91f43905", en: "A wooden banya steam room", sr: "Drvena parna soba u ruskoj banji" },
  "banya-steam-stones": { unsplash: "photo-1660735698223-23a4edefa264", en: "Steam rising from the stove stones in a banya", sr: "Para nad vrelim kamenjem peći u ruskoj banji" },
  "hikers-group": { unsplash: "photo-1539635278303-d4002c07eae3", en: "A group of travellers hiking together", sr: "Grupa putnika zajedno na planinarenju" },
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
  "booking-a-private-guide-in-siberia": { cover: "hikers-group", inline: "olkhon-shaman-rock-reflection" },
  "nen-du-lich-siberia-mua-nao-dep-nhat": { cover: "aurora-green-mountain", inline: "olkhon-shaman-rock-winter" },
  "lich-trinh-5-ngay-irkutsk-ho-baikal": { cover: "olkhon-shaman-rock-reflection", inline: "irkutsk-carved-house-rowan" },
  "lich-trinh-7-ngay-ho-baikal-mua-dong": { cover: "baikal-rock-cape-ice", inline: "olkhon-ice-starry-night" },
  "lich-trinh-10-ngay-ho-baikal-va-altai": { cover: "altai-snow-peaks", inline: "baikal-island-ice-dusk" },
  "lich-trinh-14-ngay-tau-xuyen-siberia": { cover: "railway-snow-curve", inline: "circum-baikal-tunnel" },
  "du-lich-siberia-cung-tre-em-va-nguoi-lon-tuoi": { cover: "village-house-lights", inline: "birch-forest-path" },
  "lich-trinh-6-ngay-dao-olkhon-ho-baikal-mua-he": { cover: "olkhon-summer-coast", inline: "olkhon-shaman-rock-green" },
};

export const photoSrc = (name: DemoPhoto) => `/images/demo/${name}.jpg`;
