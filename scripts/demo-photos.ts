/**
 * Ảnh thật cho bài demo: ảnh miễn phí từ Unsplash (Unsplash License), đã tải về
 * public/images/demo/<tên>.jpg. Nguồn từng ảnh xem public/images/demo/CREDITS.md.
 *
 * Mỗi bài có một ảnh bìa riêng và một ảnh minh hoạ chèn giữa bài, chọn theo chủ đề.
 */

type Photo = { unsplash: string; vi: string; en: string };

export const DEMO_PHOTOS = {
  // Hồ Baikal
  "baikal-clear-ice-cracks": { unsplash: "photo-1553785063-9e892a3f15b6", vi: "Mặt băng trong suốt với những vết nứt trên hồ Baikal", en: "Clear ice with long cracks on Lake Baikal" },
  "baikal-ice-cracks-night": { unsplash: "photo-1553964125-e5327de9cb79", vi: "Vết nứt trắng trong lớp băng xanh thẫm của hồ Baikal", en: "White cracks in the dark blue ice of Lake Baikal" },
  "baikal-ice-sunset": { unsplash: "photo-1602256976419-c82585fe73a7", vi: "Băng đóng thành khối ven bờ Baikal lúc hoàng hôn", en: "Ice formations on the Baikal shore at sunset" },
  "baikal-ice-cave": { unsplash: "photo-1614000531712-0cb05134239c", vi: "Du khách chụp ảnh trong hang băng ven hồ Baikal", en: "A traveller photographing an ice grotto on Lake Baikal" },
  "baikal-rock-cape-ice": { unsplash: "photo-1617835594990-7cd5a9b5d153", vi: "Mỏm đá nhô ra mặt hồ Baikal đóng băng", en: "A rocky cape above frozen Lake Baikal" },
  "baikal-island-ice-dusk": { unsplash: "photo-1501675423372-9bfa95849e62", vi: "Đảo đá giữa mặt băng hồ Baikal lúc chiều tà", en: "A rocky island on the Baikal ice at dusk" },
  "baikal-summer-bay": { unsplash: "photo-1548130516-2ca6aaeb84b9", vi: "Vịnh nước xanh và vách đá ven hồ Baikal mùa hè", en: "A turquoise bay and cliffs on Lake Baikal in summer" },
  "baikal-coast-pines": { unsplash: "photo-1571649425554-e94518844c37", vi: "Hồ Baikal nhìn từ rừng thông trên bờ", en: "Lake Baikal seen through pines on the shore" },
  "baikal-frozen-shore-aerial": { unsplash: "photo-1645886113555-1fba484d4034", vi: "Thị trấn ven hồ Baikal nhìn từ trên cao vào mùa đông", en: "A lakeside town on Baikal from above in winter" },
  // Đảo Olkhon
  "olkhon-summer-coast": { unsplash: "photo-1548130729-90d4d11826f8", vi: "Bờ biển đảo Olkhon với nước hồ trong xanh mùa hè", en: "Olkhon Island's coast and clear water in summer" },
  "olkhon-shaman-rock-bay": { unsplash: "photo-1605639743310-db006cc1b95a", vi: "Mỏm đá Shaman và bãi cát cong trên đảo Olkhon", en: "Shaman Rock and its curved beach on Olkhon Island" },
  "olkhon-shaman-rock-reflection": { unsplash: "photo-1605639766836-ec48fae34fa5", vi: "Mỏm đá Shaman soi bóng xuống mặt hồ phẳng lặng", en: "Shaman Rock reflected in still water" },
  "olkhon-shaman-rock-green": { unsplash: "photo-1630165614250-6c9fa477bc83", vi: "Mỏm đá Shaman nhìn từ triền đồi xanh", en: "Shaman Rock seen from a green hillside" },
  "olkhon-shaman-rock-winter": { unsplash: "photo-1579524948985-4d2797bd2b58", vi: "Mỏm đá Shaman giữa mặt băng mùa đông", en: "Shaman Rock surrounded by winter ice" },
  "olkhon-ice-starry-night": { unsplash: "photo-1575297274481-1273a176f028", vi: "Bầu trời sao trên mặt băng quanh đảo Olkhon", en: "A starry sky over the ice near Olkhon" },
  "olkhon-evening-shore": { unsplash: "photo-1711822814943-0d28b7c69af3", vi: "Bờ đá đảo Olkhon lúc chiều muộn", en: "Olkhon's rocky shore in the late evening" },
  // Irkutsk
  "irkutsk-green-carved-windows": { unsplash: "photo-1635179163801-7d0eae0327bf", vi: "Khung cửa sổ gỗ chạm khắc trên một ngôi nhà cổ ở Irkutsk", en: "Carved wooden window frames on an old Irkutsk house" },
  "irkutsk-carved-window": { unsplash: "photo-1680432611033-51aa83b1daf6", vi: "Cửa sổ gỗ chạm hoa văn kiểu Siberia", en: "A Siberian-style carved wooden window" },
  "irkutsk-carved-house-rowan": { unsplash: "photo-1571140783048-86a80dd63ce8", vi: "Nhà gỗ chạm khắc bên cây thanh lương trà", en: "A carved wooden house beside a rowan tree" },
  "irkutsk-old-window": { unsplash: "photo-1635301339551-eb8922710f6d", vi: "Ô cửa sổ cũ trên bức tường gỗ sơn xanh", en: "An old window in a green-painted wooden wall" },
  "irkutsk-wooden-church": { unsplash: "photo-1554639360-a0e66819445b", vi: "Mái vòm nhà thờ gỗ truyền thống của Nga", en: "The domes of a traditional Russian wooden church" },
  "taltsy-wooden-church": { unsplash: "photo-1615529684309-2f17f7bc71e5", vi: "Nhà thờ gỗ trong bảo tàng kiến trúc ngoài trời", en: "A wooden church in an open-air architecture museum" },
  "irkutsk-red-brick-building": { unsplash: "photo-1638702091627-862328ec79f2", vi: "Toà nhà gạch đỏ cổ ở trung tâm Irkutsk", en: "A historic red-brick building in central Irkutsk" },
  "irkutsk-street-signs": { unsplash: "photo-1598892484366-9c2081b7634b", vi: "Biển chỉ đường trên một con phố ở Irkutsk", en: "Signposts on an Irkutsk street" },
  "irkutsk-rainy-street": { unsplash: "photo-1566279849693-0ac3c9b11654", vi: "Phố Irkutsk trong một ngày mưa", en: "An Irkutsk street on a rainy day" },
  // Altai
  "chuysky-valley-river": { unsplash: "photo-1641555128422-12a08a5028f1", vi: "Dòng sông uốn lượn qua thung lũng dọc Chuysky Trakt", en: "A river winding through a valley along the Chuysky Trakt" },
  "altai-river-valley": { unsplash: "photo-1635499829006-f18084159cd7", vi: "Thung lũng sông giữa núi đá Altai", en: "A river valley between Altai's rocky mountains" },
  "altai-turquoise-lake": { unsplash: "photo-1635538367564-c49985fb8df2", vi: "Hồ nước xanh ngọc giữa rừng thông Altai", en: "A turquoise lake in the Altai pine forest" },
  "katun-turquoise-river": { unsplash: "photo-1635499829690-47846948b60b", vi: "Dòng Katun xanh ngọc chảy xiết qua ghềnh đá", en: "The turquoise Katun rushing over rocks" },
  "altai-suspension-bridge": { unsplash: "photo-1628534795682-94f707b4ce9e", vi: "Cầu treo bắc qua sông ở Altai", en: "A suspension bridge over a river in Altai" },
  "altai-autumn-larch": { unsplash: "photo-1641555130479-473595f33bd2", vi: "Rừng thông rụng lá chuyển vàng mùa thu ở Altai", en: "Larch forest turning gold in an Altai autumn" },
  "altai-golden-steppe": { unsplash: "photo-1720192651180-3793b3d74098", vi: "Thảo nguyên vàng và dãy núi tuyết Altai", en: "Golden steppe below Altai's snowy ridges" },
  "altai-green-valley": { unsplash: "photo-1619426288206-e678b4d09d2d", vi: "Đồng cỏ xanh dưới chân núi tuyết Altai", en: "Green meadows below Altai's snowy peaks" },
  "altai-meadow-mountains": { unsplash: "photo-1635233995033-d17b2c6a6463", vi: "Cánh đồng hoa và núi xa ở Altai", en: "A flower meadow and distant mountains in Altai" },
  "altai-camp-glacier": { unsplash: "photo-1649257937502-9802dd59a3ad", vi: "Lều trại của nhóm trekking dưới sông băng Altai", en: "Trekkers' tents below an Altai glacier" },
  "altai-flowers-snow-peaks": { unsplash: "photo-1615364989603-7c575b346199", vi: "Hoa dại nở trước dãy núi tuyết Altai", en: "Wildflowers in front of Altai's snowy range" },
  "altai-snow-peaks": { unsplash: "photo-1631157397211-a22f2466a3e4", vi: "Đỉnh núi tuyết Altai dưới trời xanh", en: "Altai's snowy peaks under a blue sky" },
  // Tàu và đường sắt
  "circum-baikal-tunnel": { unsplash: "photo-1706217858880-741d37f28a83", vi: "Đường ray và đường hầm đá ven hồ Baikal", en: "Rails and a stone tunnel on the Baikal shore" },
  "railway-mountain-forest": { unsplash: "photo-1662220435347-af2e45f1dea2", vi: "Tuyến đường sắt chạy dưới chân núi và rừng taiga", en: "A railway line below mountains and taiga" },
  "russian-train-platform": { unsplash: "photo-1652267032788-3e8050bca2ea", vi: "Đoàn tàu đường dài đỗ ở sân ga", en: "A long-distance train waiting at the platform" },
  "train-corridor": { unsplash: "photo-1732654796459-136e0368ad56", vi: "Hành lang toa giường nằm với nắng chiếu qua cửa sổ", en: "A sleeper-car corridor with sunlight through the windows" },
  "train-window-view": { unsplash: "photo-1535728699252-b064f980e8db", vi: "Phong cảnh rừng lướt qua cửa sổ tàu", en: "Forest scenery passing the train window" },
  "railway-winter-forest": { unsplash: "photo-1693732601878-ebb00620bd39", vi: "Đường sắt xuyên qua rừng tuyết mùa đông", en: "A railway through snowy winter forest" },
  "railway-snow-curve": { unsplash: "photo-1639841959939-f4b5b2d26bfe", vi: "Đường ray uốn cong giữa đồi tuyết Siberia", en: "Rails curving across snowy Siberian hills" },
  "samovar-tea": { unsplash: "photo-1601836282661-e8285c9aff74", vi: "Ấm samovar và bánh ngọt bên tách trà", en: "A samovar with pastries for tea" },
  // Mùa đông, rừng, làng
  "snowy-spruce-road": { unsplash: "photo-1666563824867-876ac8874ca4", vi: "Con đường giữa rừng vân sam phủ tuyết", en: "A road through snow-covered spruce forest" },
  "ice-fishing-lake": { unsplash: "photo-1642947804373-5841e14ef048", vi: "Người câu cá trên mặt hồ đóng băng", en: "An ice fisher on a frozen lake" },
  "winter-fence-sunset": { unsplash: "photo-1602191173720-465f76d5e238", vi: "Hàng rào gỗ phủ tuyết trong nắng chiều mùa đông", en: "A snow-capped wooden fence in winter evening light" },
  "siberia-snowy-highway": { unsplash: "photo-1635315980505-0e5147f3cb81", vi: "Đường cao tốc giữa đồi tuyết Siberia", en: "A highway through Siberia's snowy hills" },
  "winter-foggy-road": { unsplash: "photo-1611311219004-b231162365e1", vi: "Đường rừng mùa đông trong sương", en: "A forest road in winter fog" },
  "winter-forest-stairs": { unsplash: "photo-1604952143206-e6f24c8dca75", vi: "Cầu thang gỗ dẫn vào rừng tuyết", en: "Wooden steps leading into a snowy forest" },
  "aurora-green-mountain": { unsplash: "photo-1631265806136-63070e32c9b0", vi: "Cực quang xanh trên dãy núi trong đêm", en: "Green aurora above mountains at night" },
  "taiga-lake": { unsplash: "photo-1623029504879-7199b8f300e2", vi: "Hồ nước giữa rừng taiga ngày nắng", en: "A lake in the taiga on a sunny day" },
  "birch-forest-path": { unsplash: "photo-1696604646570-f6586361d373", vi: "Lối đi giữa rừng bạch dương", en: "A path through a birch forest" },
  "village-house-lights": { unsplash: "photo-1739598772507-5451b17141ac", vi: "Ngôi nhà làng sáng đèn trong chiều tuyết", en: "A village house lit up on a snowy evening" },
  // Ẩm thực, chợ, banya
  "matryoshka-stall": { unsplash: "photo-1667238099424-fff238aa6557", vi: "Sạp bán búp bê matryoshka đủ màu", en: "A stall of colourful matryoshka dolls" },
  "matryoshka-dolls": { unsplash: "photo-1526578410734-17a617547636", vi: "Búp bê gỗ matryoshka vẽ tay", en: "Hand-painted matryoshka dolls" },
  "russian-table-spread": { unsplash: "photo-1548940740-204726a19be3", vi: "Bàn ăn với súp, bánh mì và món ăn kèm", en: "A table of soup, bread and side dishes" },
  "dumplings-handmade": { unsplash: "photo-1589047133481-02b4a5327d89", vi: "Bánh bao nhân thịt nặn tay trước khi hấp", en: "Hand-folded meat dumplings before steaming" },
  "pelmeni": { unsplash: "photo-1581515092908-42bae9a80350", vi: "Một bát pelmeni nóng", en: "A bowl of hot pelmeni" },
  "banya-wooden-room": { unsplash: "photo-1713270176394-3f9f91f43905", vi: "Phòng xông hơi banya bằng gỗ", en: "A wooden banya steam room" },
  "banya-steam-stones": { unsplash: "photo-1660735698223-23a4edefa264", vi: "Hơi nước bốc lên từ lò đá trong banya", en: "Steam rising from the stove stones in a banya" },
  "hikers-group": { unsplash: "photo-1539635278303-d4002c07eae3", vi: "Nhóm du khách đi bộ đường núi cùng nhau", en: "A group of travellers hiking together" },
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
