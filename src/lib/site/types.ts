/*
 * Cấu hình trang: màu và logo của website, thương hiệu và footer, nội dung trang
 * chủ, trang bài viết, trang liên hệ và cài đặt SEO. Mỗi khóa là một form trong khu quản trị; danh sách trường ở đây dùng
 * chung cho form (nhãn, kiểu ô nhập) và cho API (kiểm tra dữ liệu gửi lên).
 */

export const SITE_KEYS = ["general", "footer", "home", "blog", "contact", "ads", "seo", "mobileNav"] as const;
export type SiteKey = (typeof SITE_KEYS)[number];

export function isSiteKey(value: unknown): value is SiteKey {
  return SITE_KEYS.includes(value as SiteKey);
}

/** Màu mặc định là màu website đang dùng, nên chưa lưu cấu hình thì giao diện không đổi. */
const GENERAL_DEFAULTS = {
  primaryColor: "#0F5E8C",
  secondaryColor: "#2E7D5B",
  accentColor: "#F2A33A",
  backgroundColor: "#F9FAFC",
  surfaceColor: "#FFFFFF",
  textColor: "#000000",
  borderColor: "#E0E0E0",
  /** Ảnh rỗng thì dùng ảnh mặc định trong /public/images. */
  headerLogo: "",
  footerLogo: "",
  /** Rỗng thì dùng /favicon.ico mặc định. */
  favicon: "",
  chatLogo: "",
  /** Icon khi cài trang quản trị thành ứng dụng (PWA). Rỗng thì dùng bộ icon mặc định trong /public/cms. */
  pwaIcon: "",
};

const FOOTER_DEFAULTS = {
  brandName: "Siberia Guide",
  tagline: "Hướng dẫn viên tiếng Việt tại Siberia.",
  intro:
    "Cẩm nang du lịch Siberia viết từ trải nghiệm thực tế: hồ Baikal, Irkutsk, Altai, tàu xuyên Siberia. Nhận thiết kế lịch trình và dẫn tour riêng bằng tiếng Việt.",
  company: "",
  address: "",
  phone: "",
  license: "",
  responsible: "",
  copyright: "© 2026 Siberia Guide. Tất cả quyền được bảo lưu.",
  /** Rỗng thì ẩn biểu tượng mạng xã hội đó. */
  facebookUrl: "",
  youtubeUrl: "",
  tiktokUrl: "",
};

const HOME_DEFAULTS = {
  heroTitle: "Khám phá Siberia cùng hướng dẫn viên người Việt",
  heroDescription:
    "Hồ Baikal đóng băng, thảo nguyên Altai, tàu xuyên Siberia — lịch trình riêng, dẫn tour bằng tiếng Việt, hỗ trợ từ lúc lên kế hoạch đến khi về nước.",
  /** Rỗng thì dùng nền minh hoạ mặc định. */
  heroImage: "",
  heroPrimaryCta: "Đặt hướng dẫn viên",
  heroSecondaryCta: "Đọc cẩm nang",
  destinationsTitle: "Điểm đến nổi bật",
  destinationsDescription: "Chọn vùng bạn muốn khám phá để xem kinh nghiệm, lịch trình và mẹo đi lại.",
  latestTitle: "Cẩm nang mới nhất",
  latestDescription: "Kinh nghiệm thực tế, cập nhật theo mùa từ những người đang sống và dẫn tour ở Siberia.",
  whyTitle: "Vì sao đi cùng chúng tôi",
  why1Title: "Hướng dẫn viên nói tiếng Việt",
  why1Text: "Không lo rào cản ngôn ngữ: giao tiếp, gọi món, làm việc với khách sạn và tài xế đều có người lo.",
  why2Title: "Lịch trình may đo",
  why2Text: "Thiết kế theo mùa, sức khoẻ và ngân sách của đoàn; điều chỉnh linh hoạt khi thời tiết thay đổi.",
  why3Title: "Hiểu Siberia từng mùa",
  why3Text: "Biết lúc nào băng Baikal đủ dày, cung đường nào mở cửa, nên mặc gì ở −30°C.",
  ctaTitle: "Bạn đang lên kế hoạch đi Siberia?",
  ctaDescription: "Gửi thời gian dự kiến và số người, chúng tôi phản hồi lịch trình gợi ý trong 24 giờ.",
  ctaButton: "Nhận tư vấn miễn phí",
};

const BLOG_DEFAULTS = {
  title: "Cẩm nang du lịch Siberia",
  description:
    "Kinh nghiệm du lịch Siberia tự túc và theo tour: hồ Baikal, Irkutsk, Olkhon, Altai, tàu xuyên Siberia, thời tiết, visa, chi phí và lịch trình gợi ý.",
  search: "Tìm bài viết",
};

const CONTACT_DEFAULTS = {
  /** Rỗng thì dùng ảnh mặc định. */
  image: "",
  title: "Đặt hướng dẫn viên tại Siberia",
  description:
    "Cho chúng tôi biết bạn muốn đi đâu, khi nào và đi mấy người. Chúng tôi sẽ gợi ý lịch trình, báo giá dịch vụ hướng dẫn và giải đáp mọi thắc mắc.",
  email: "hello@example.com",
  /** Số điện thoại / Zalo / WhatsApp, rỗng thì ẩn. */
  phone: "",
  address: "Irkutsk, Liên bang Nga",
  hours: "09:00 - 21:00 (giờ Irkutsk, UTC+8)",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Irkutsk",
};

/**
 * Thanh điều hướng dưới cùng trên mobile: tên và icon của 5 mục. Icon rỗng thì
 * dùng icon mặc định; icon tải lên được tô theo màu chữ (mục đang chọn màu xanh).
 */
const MOBILE_NAV_DEFAULTS = {
  homeLabel: "Trang chủ",
  homeIcon: "/images/nav/home.svg",
  postsLabel: "Cẩm nang",
  postsIcon: "/images/nav/posts.svg",
  aboutLabel: "Giới thiệu",
  aboutIcon: "/images/nav/about.svg",
  contactLabel: "Liên hệ",
  contactIcon: "/images/nav/contact.svg",
  accountLabel: "Người dùng",
  accountIcon: "/images/nav/account.svg",
};

const SEO_DEFAULTS = {
  siteName: "Siberia Guide",
  /** Rỗng thì dùng BETTER_AUTH_URL. */
  siteUrl: "",
  title: "Du lịch Siberia cùng hướng dẫn viên tiếng Việt | Siberia Guide",
  description:
    "Cẩm nang du lịch Siberia và dịch vụ hướng dẫn viên tiếng Việt: hồ Baikal, Irkutsk, Olkhon, Altai, tàu xuyên Siberia. Lịch trình riêng, tư vấn miễn phí.",
  keywords: "du lịch Siberia, hồ Baikal, hướng dẫn viên tiếng Việt tại Nga, tour Baikal, Irkutsk, Altai",
  ogImage: "",
  allowIndexing: true,
  gaId: "",
  gtmId: "",
  googleVerification: "",
  bingVerification: "",
};

/**
 * Banner quảng cáo. Ảnh mặc định là ảnh đang dùng trong /public/images nên chưa
 * cấu hình thì giao diện không đổi; để trống ô ảnh thì ẩn banner đó. Link rỗng thì
 * banner không bấm được.
 */
const ADS_DEFAULTS = {
  ad1Image: "",
  ad1Href: "",
  ad2Image: "",
  ad2Href: "",
};

export const SITE_DEFAULTS = {
  general: GENERAL_DEFAULTS,
  footer: FOOTER_DEFAULTS,
  home: HOME_DEFAULTS,
  blog: BLOG_DEFAULTS,
  contact: CONTACT_DEFAULTS,
  ads: ADS_DEFAULTS,
  seo: SEO_DEFAULTS,
  mobileNav: MOBILE_NAV_DEFAULTS,
};

/**
 * Chữ tiếng Anh mặc định cho trang /en khi quản trị chưa nhập bản dịch; cũng
 * điền sẵn vào form "Tiếng Anh" trong trang quản trị để sửa.
 */
export const SITE_DEFAULTS_EN: {
  [K in SiteKey]: Partial<Record<keyof SiteContents[K], string>>;
} = {
  general: {},
  footer: {
    tagline: "Vietnamese-speaking guides in Siberia.",
    intro:
      "A Siberia travel guide written from real experience: Lake Baikal, Irkutsk, Altai and the Trans-Siberian. Private tours and custom itineraries with a local guide.",
    copyright: "© 2026 Siberia Guide. All rights reserved.",
  },
  home: {
    heroTitle: "Explore Siberia with a local guide",
    heroDescription:
      "Frozen Lake Baikal, the Altai steppe, the Trans-Siberian railway — private itineraries and guided tours, with support from planning to your flight home.",
    heroPrimaryCta: "Book a guide",
    heroSecondaryCta: "Read the travel guide",
    destinationsTitle: "Top destinations",
    destinationsDescription: "Pick a region to read practical tips, itineraries and how to get around.",
    latestTitle: "Latest travel tips",
    latestDescription: "Hands-on, seasonal advice from people who live and guide in Siberia.",
    whyTitle: "Why travel with us",
    why1Title: "Guides who speak your language",
    why1Text: "Ordering food, checking in, dealing with drivers — someone always has your back.",
    why2Title: "Tailor-made itineraries",
    why2Text: "Planned around the season, your pace and budget, and adjusted when the weather changes.",
    why3Title: "We know Siberia's seasons",
    why3Text: "When Baikal ice is thick enough, which roads are open, and what to wear at −30°C.",
    ctaTitle: "Planning a trip to Siberia?",
    ctaDescription: "Tell us your dates and group size and we will send a suggested itinerary within 24 hours.",
    ctaButton: "Get free advice",
  },
  blog: {
    title: "Siberia travel guide",
    description:
      "Practical Siberia travel tips: Lake Baikal, Irkutsk, Olkhon, Altai, the Trans-Siberian railway, weather, visas, costs and sample itineraries.",
    search: "Search articles",
  },
  contact: {
    title: "Book a guide in Siberia",
    description:
      "Tell us where you want to go, when, and how many people are travelling. We will suggest an itinerary, quote our guiding services and answer your questions.",
    address: "Irkutsk, Russia",
    hours: "09:00 - 21:00 (Irkutsk time, UTC+8)",
  },
  ads: {},
  mobileNav: {
    homeLabel: "Home",
    postsLabel: "Guides",
    aboutLabel: "About",
    contactLabel: "Contact",
    accountLabel: "Account",
  },
  seo: {
    siteName: "Siberia Guide",
    title: "Siberia travel with a local guide | Siberia Guide",
    description:
      "Siberia travel guide and private guiding services: Lake Baikal, Irkutsk, Olkhon, Altai and the Trans-Siberian railway. Custom itineraries, free consultation.",
    keywords: "Siberia travel, Lake Baikal tour, Irkutsk guide, Olkhon island, Altai, Trans-Siberian railway",
  },
};

export type GeneralSettings = typeof GENERAL_DEFAULTS;
export type FooterContent = typeof FOOTER_DEFAULTS;
export type HomeContent = typeof HOME_DEFAULTS;
export type BlogContent = typeof BLOG_DEFAULTS;
export type ContactContent = typeof CONTACT_DEFAULTS;
export type AdsContent = typeof ADS_DEFAULTS;
export type SeoSettings = typeof SEO_DEFAULTS;
export type MobileNavSettings = typeof MOBILE_NAV_DEFAULTS;
export type SiteContents = typeof SITE_DEFAULTS;

export type SiteValue = string | boolean;
export type SiteValues = Record<string, SiteValue>;

export type SiteFieldType = "text" | "textarea" | "email" | "url" | "image" | "switch" | "color";

export type SiteField = {
  name: string;
  label: string;
  type: SiteFieldType;
  required?: boolean;
  max?: number;
  hint?: string;
  placeholder?: string;
  /** Regex (dạng chuỗi để truyền được sang trình duyệt) mà giá trị khác rỗng phải khớp. */
  pattern?: string;
  patternMessage?: string;
  /** Ảnh: cho tải lên file SVG (logo). */
  svg?: boolean;
  /** Ảnh: giá trị mặc định, hiện nút "Khôi phục mặc định" khi đã đổi. */
  defaultValue?: string;
};

/** Ô chữ có bản tiếng Anh; mã (GA, xác minh… có `pattern`), email, đường dẫn, ảnh, bật/tắt dùng chung. */
export const isTranslatable = (field: SiteField) =>
  (field.type === "text" || field.type === "textarea") && !field.pattern;

export type SiteSection = {
  title: string;
  subtitle?: string;
  fields: SiteField[];
  /** Thẻ chỉ có một ô ảnh: tiêu đề thẻ làm nhãn, không lặp lại nhãn của ô. */
  upload?: boolean;
};

export type SitePage = { title: string; sections: SiteSection[] };

const LOGO_HINT = "Hỗ trợ định dạng PNG, JPG, SVG. Dung lượng tối đa 2 MB.";

/** Các mục của thanh điều hướng dưới cùng trên mobile, theo thứ tự hiển thị. */
export const MOBILE_NAV_ITEMS = [
  { id: "home", label: "Trang chủ", href: "/" },
  { id: "posts", label: "Cẩm nang", href: "/bai-viet" },
  { id: "about", label: "Giới thiệu", href: "/about" },
  { id: "contact", label: "Liên hệ", href: "/contact" },
  { id: "account", label: "Người dùng", href: "/ho-so" },
] as const;

const MOBILE_NAV_PAGE: SitePage = {
  title: "Menu dưới cùng (mobile)",
  // Mỗi mục một khung: tên + icon
  sections: MOBILE_NAV_ITEMS.map((item) => ({
    title: `Mục ${item.label}`,
    subtitle: `Mục dẫn tới ${item.href} trên thanh điều hướng dưới cùng của điện thoại.`,
    fields: [
      {
        name: `${item.id}Label`,
        label: "Tên mục",
        type: "text" as const,
        required: true,
        max: 20,
        hint: "Chữ dưới icon, nên ngắn (dưới 12 ký tự).",
      },
      {
        name: `${item.id}Icon`,
        label: "Icon",
        type: "image" as const,
        svg: true,
        defaultValue: MOBILE_NAV_DEFAULTS[`${item.id}Icon`],
        hint: "SVG hoặc PNG nền trong suốt, hình vuông, hiển thị cỡ 20×20. Icon tải lên giữ nguyên màu của file (mục chưa chọn bị làm mờ).",
      },
    ],
  })),
};

export const SITE_PAGES: Record<SiteKey, SitePage> = {
  mobileNav: MOBILE_NAV_PAGE,
  general: {
    title: "Cấu hình chung",
    sections: [
      {
        title: "Chọn màu",
        subtitle: "Thiết lập bảng màu cho giao diện website.",
        fields: [
          {
            name: "primaryColor",
            label: "Màu chính (Primary Color)",
            type: "color",
            required: true,
            hint: "Màu chủ đạo, sử dụng cho nút bấm, liên kết và các thành phần quan trọng.",
          },
          {
            name: "secondaryColor",
            label: "Màu phụ (Secondary Color)",
            type: "color",
            required: true,
            hint: "Sử dụng cho nút bấm phụ, điểm nhấn và các thành phần bổ trợ.",
          },
          {
            name: "accentColor",
            label: "Màu nhấn (Accent Color)",
            type: "color",
            required: true,
            hint: "Sử dụng để làm nổi bật các thành phần và thông tin quan trọng.",
          },
          {
            name: "backgroundColor",
            label: "Màu nền (Background Color)",
            type: "color",
            required: true,
            hint: "Màu nền chính của trang.",
          },
          {
            name: "surfaceColor",
            label: "Màu bề mặt (Surface Color)",
            type: "color",
            required: true,
            hint: "Màu nền của thẻ thông tin và các khu vực nội dung.",
          },
          {
            name: "textColor",
            label: "Màu chữ chính (Text Color – Primary)",
            type: "color",
            required: true,
            hint: "Màu chữ cho nội dung chính.",
          },
          {
            name: "borderColor",
            label: "Màu đường viền (Border Color)",
            type: "color",
            required: true,
            hint: "Sử dụng cho đường phân cách, đường viền và khung nhập liệu.",
          },
        ],
      },
      {
        title: "Logo header",
        subtitle: LOGO_HINT,
        upload: true,
        fields: [{ name: "headerLogo", label: "Logo header", type: "image", svg: true }],
      },
      {
        title: "Logo footer",
        subtitle: LOGO_HINT,
        upload: true,
        fields: [{ name: "footerLogo", label: "Logo footer", type: "image", svg: true }],
      },
      {
        title: "Favicon",
        subtitle: LOGO_HINT,
        upload: true,
        fields: [{ name: "favicon", label: "Favicon", type: "image", svg: true }],
      },
      {
        title: "Icon ứng dụng (PWA)",
        subtitle:
          "Icon hiện khi cài trang quản trị thành ứng dụng trên điện thoại. Dùng ảnh PNG vuông, tối thiểu 512×512, để nội dung chính ở giữa. Tối đa 5 MB.",
        upload: true,
        fields: [{ name: "pwaIcon", label: "Icon ứng dụng (PWA)", type: "image" }],
      },
      {
        title: "Logo AI",
        subtitle: LOGO_HINT,
        upload: true,
        fields: [{ name: "chatLogo", label: "Logo AI", type: "image", svg: true }],
      },
    ],
  },
  footer: {
    title: "Thương hiệu và footer",
    sections: [
      {
        title: "Thương hiệu",
        fields: [
          {
            name: "brandName",
            label: "Tên thương hiệu",
            type: "text",
            required: true,
            max: 60,
            hint: "Hiện ở lời chào của Chat AI, cửa sổ đăng nhập và ô đồng ý nhận email ở footer.",
          },
          {
            name: "tagline",
            label: "Khẩu hiệu",
            type: "text",
            max: 120,
            hint: "Dòng chữ đậm dưới logo footer.",
          },
          {
            name: "intro",
            label: "Giới thiệu ngắn",
            type: "textarea",
            max: 300,
          },
        ],
      },
      {
        title: "Thông tin công ty",
        subtitle: "Hiện ở cuối footer. Để trống ô nào thì ẩn dòng đó.",
        fields: [
          {
            name: "company",
            label: "Tên công ty",
            type: "text",
            max: 120,
          },
          {
            name: "address",
            label: "Địa chỉ",
            type: "text",
            max: 200,
          },
          {
            name: "phone",
            label: "Số điện thoại",
            type: "text",
            max: 60,
            placeholder: "0369132468 - 0108747679",
            pattern: "^[0-9+().\\s-]+$",
            patternMessage: "Số điện thoại chỉ gồm chữ số, dấu cách và các ký tự + - ( ) .",
          },
          {
            name: "license",
            label: "Giấy phép",
            type: "text",
            max: 200,
          },
          {
            name: "responsible",
            label: "Người chịu trách nhiệm nội dung",
            type: "text",
            max: 200,
          },
          {
            name: "copyright",
            label: "Dòng bản quyền",
            type: "text",
            max: 200,
          },
        ],
      },
      {
        title: "Mạng xã hội",
        subtitle: "Để trống ô nào thì ẩn biểu tượng đó.",
        fields: [
          {
            name: "facebookUrl",
            label: "Facebook",
            type: "url",
            max: 300,
            placeholder: "https://www.facebook.com/…",
          },
          {
            name: "youtubeUrl",
            label: "YouTube",
            type: "url",
            max: 300,
            placeholder: "https://www.youtube.com/@…",
          },
          {
            name: "tiktokUrl",
            label: "TikTok",
            type: "url",
            max: 300,
            placeholder: "https://www.tiktok.com/@…",
          },
        ],
      },
    ],
  },
  home: {
    title: "Chỉnh sửa trang chủ",
    sections: [
      {
        title: "Khu vực giới thiệu chính",
        subtitle: "Tiêu đề ở đây là thẻ H1 của trang chủ: nên có từ khoá chính (vd. “du lịch Siberia”, “hướng dẫn viên”).",
        fields: [
          { name: "heroTitle", label: "Tiêu đề", type: "text", max: 120, required: true },
          { name: "heroDescription", label: "Mô tả", type: "textarea", max: 300, required: true },
          {
            name: "heroImage",
            label: "Ảnh nền",
            type: "image",
            hint: "Ảnh ngang, tối thiểu 1920×1080, nên nén dưới 400 KB. Để trống thì dùng nền minh hoạ mặc định.",
          },
          { name: "heroPrimaryCta", label: "Nút chính (tới trang Liên hệ)", type: "text", max: 40, required: true },
          { name: "heroSecondaryCta", label: "Nút phụ (tới Cẩm nang)", type: "text", max: 40, required: true },
        ],
      },
      {
        title: "Khu vực điểm đến",
        subtitle: "Mỗi chuyên mục có bài đã xuất bản hiện thành một thẻ điểm đến.",
        fields: [
          { name: "destinationsTitle", label: "Tiêu đề", type: "text", max: 120, required: true },
          { name: "destinationsDescription", label: "Mô tả", type: "textarea", max: 300, required: true },
        ],
      },
      {
        title: "Khu vực bài viết mới",
        fields: [
          { name: "latestTitle", label: "Tiêu đề", type: "text", max: 120, required: true },
          { name: "latestDescription", label: "Mô tả", type: "textarea", max: 300, required: true },
        ],
      },
      {
        title: "Khu vực “Vì sao chọn chúng tôi”",
        fields: [
          { name: "whyTitle", label: "Tiêu đề", type: "text", max: 120, required: true },
          { name: "why1Title", label: "Lý do 1: tiêu đề", type: "text", max: 80, required: true },
          { name: "why1Text", label: "Lý do 1: nội dung", type: "textarea", max: 240, required: true },
          { name: "why2Title", label: "Lý do 2: tiêu đề", type: "text", max: 80, required: true },
          { name: "why2Text", label: "Lý do 2: nội dung", type: "textarea", max: 240, required: true },
          { name: "why3Title", label: "Lý do 3: tiêu đề", type: "text", max: 80, required: true },
          { name: "why3Text", label: "Lý do 3: nội dung", type: "textarea", max: 240, required: true },
        ],
      },
      {
        title: "Khu vực kêu gọi liên hệ",
        fields: [
          { name: "ctaTitle", label: "Tiêu đề", type: "text", max: 120, required: true },
          { name: "ctaDescription", label: "Mô tả", type: "textarea", max: 300, required: true },
          { name: "ctaButton", label: "Chữ trên nút", type: "text", max: 40, required: true },
        ],
      },
    ],
  },
  blog: {
    title: "Chỉnh sửa bài viết",
    sections: [
      {
        title: "Chỉnh sửa nội dung trang",
        fields: [
          {
            name: "title",
            label: "Tiêu đề",
            type: "text",
            required: true,
            max: 120,
          },
          {
            name: "description",
            label: "Mô tả",
            type: "textarea",
            required: true,
            max: 300,
          },
          {
            name: "search",
            label: "Nội dung thanh tìm kiếm",
            type: "text",
            required: true,
            max: 120,
          },
        ],
      },
    ],
  },
  contact: {
    title: "Chỉnh sửa liên hệ",
    sections: [
      {
        title: "Chỉnh sửa khu vực giới thiệu chính",
        fields: [
          {
            name: "image",
            label: "Ảnh giới thiệu chính",
            type: "image",
            hint: "Để trống thì dùng ảnh mặc định. Nên dùng ảnh ngang, rộng từ 1536px.",
          },
          {
            name: "title",
            label: "Tiêu đề",
            type: "text",
            required: true,
            max: 120,
          },
          {
            name: "description",
            label: "Mô tả",
            type: "textarea",
            required: true,
            max: 400,
          },
          {
            name: "email",
            label: "Email liên hệ",
            type: "email",
            required: true,
            max: 120,
          },
        ],
      },
      {
        title: "Chỉnh sửa thông tin liên hệ",
        fields: [
          {
            name: "phone",
            label: "Điện thoại / Zalo / WhatsApp",
            type: "text",
            max: 60,
            pattern: "^[0-9+().\\s-]*$",
            patternMessage: "Số điện thoại chỉ gồm chữ số, dấu cách và các ký tự + - ( ) .",
            hint: "Hiện ở trang Liên hệ và trong dữ liệu có cấu trúc cho Google. Để trống thì ẩn.",
          },
          {
            name: "address",
            label: "Địa chỉ",
            type: "text",
            required: true,
            max: 200,
          },
          {
            name: "hours",
            label: "Thời gian làm việc",
            type: "text",
            required: true,
            max: 120,
          },
          {
            name: "mapUrl",
            label: "Nhập đường dẫn google map",
            type: "url",
            required: true,
            max: 2000,
            hint: "Mở địa chỉ trên Google Maps, bấm Chia sẻ rồi sao chép đường liên kết.",
          },
        ],
      },
    ],
  },
  ads: {
    title: "Banner quảng cáo",
    sections: [
      {
        title: "Banner dọc 1 (cột bài viết)",
        subtitle: "Hiện ở cột phải trang bài viết, dưới khung bài nổi bật. Nên dùng ảnh dọc. Để trống ảnh thì ẩn banner.",
        fields: [
          {
            name: "ad1Image",
            label: "Ảnh banner dọc 1",
            type: "image",
            hint: "Để trống thì không hiện banner này.",
          },
          {
            name: "ad1Href",
            label: "Liên kết khi bấm",
            type: "url",
            max: 300,
            placeholder: "https://…",
            hint: "Để trống thì banner chỉ hiển thị, không bấm được.",
          },
        ],
      },
      {
        title: "Banner dọc 2 (cột bài viết)",
        subtitle: "Hiện ở cột phải trang bài viết, dưới khung bài nổi bật. Nên dùng ảnh dọc. Để trống ảnh thì ẩn banner.",
        fields: [
          {
            name: "ad2Image",
            label: "Ảnh banner dọc 2",
            type: "image",
            hint: "Để trống thì không hiện banner này.",
          },
          {
            name: "ad2Href",
            label: "Liên kết khi bấm",
            type: "url",
            max: 300,
            placeholder: "https://…",
            hint: "Để trống thì banner chỉ hiển thị, không bấm được.",
          },
        ],
      },
    ],
  },
  seo: {
    title: "Quản lý SEO",
    sections: [
      {
        title: "Thông tin chung",
        subtitle: "Dùng cho thẻ tiêu đề, mô tả và ảnh khi chia sẻ lên mạng xã hội.",
        fields: [
          {
            name: "siteName",
            label: "Tên website",
            type: "text",
            required: true,
            max: 80,
            hint: 'Gắn sau tiêu đề từng trang, ví dụ "Bài viết | Tên website". Trang tiếng Anh (/en) sửa ở tab "Tiếng Anh".',
          },
          {
            name: "siteUrl",
            label: "Địa chỉ website",
            type: "url",
            max: 200,
            placeholder: "https://toplist1.lilytechhp1.space",
            hint: "Dùng để tạo sitemap.xml và đường dẫn ảnh chia sẻ. Để trống thì dùng địa chỉ đang cấu hình trên server.",
          },
          {
            name: "title",
            label: "Tiêu đề mặc định",
            type: "text",
            required: true,
            max: 70,
            hint: 'Hiện trên tab trình duyệt và kết quả Google cho trang chủ, nên dưới 60 ký tự. Trang tiếng Anh (/en) sửa ở tab "Tiếng Anh".',
          },
          {
            name: "description",
            label: "Mô tả mặc định",
            type: "textarea",
            required: true,
            max: 300,
            hint: "Đoạn mô tả dưới tiêu đề trên Google. Nên khoảng 120–160 ký tự.",
          },
          {
            name: "keywords",
            label: "Từ khóa",
            type: "text",
            max: 300,
            placeholder: "ngân hàng, so sánh ngân hàng, lãi suất tiết kiệm",
            hint: "Phân cách bằng dấu phẩy.",
          },
          {
            name: "ogImage",
            label: "Ảnh chia sẻ mặc định",
            type: "image",
            hint: "Ảnh hiện khi chia sẻ link lên Facebook, Zalo… Kích thước khuyên dùng 1200×630.",
          },
          {
            name: "allowIndexing",
            label: "Cho phép Google lập chỉ mục",
            type: "switch",
            hint: "Tắt khi website đang thử nghiệm để không hiện trên kết quả tìm kiếm.",
          },
        ],
      },
      {
        title: "Mã theo dõi",
        subtitle: "Chỉ cần nhập mã, website tự gắn script lên mọi trang công khai (không gắn trong trang quản trị).",
        fields: [
          {
            name: "gaId",
            label: "Google Analytics 4 — Measurement ID",
            type: "text",
            max: 30,
            placeholder: "G-XXXXXXXXXX",
            pattern: "^G-[A-Z0-9]{4,20}$",
            patternMessage: "Measurement ID có dạng G-XXXXXXXXXX.",
            hint: "Google Analytics → Quản trị → Luồng dữ liệu → chọn luồng web.",
          },
          {
            name: "gtmId",
            label: "Google Tag Manager — Container ID",
            type: "text",
            max: 30,
            placeholder: "GTM-XXXXXXX",
            pattern: "^GTM-[A-Z0-9]{4,20}$",
            patternMessage: "Container ID có dạng GTM-XXXXXXX.",
            hint: "Không bắt buộc. Nếu GA4 đã gắn qua Tag Manager thì để trống ô Measurement ID để không đếm trùng.",
          },
        ],
      },
      {
        title: "Xác minh quyền sở hữu",
        subtitle: "Dán giá trị content của thẻ meta mà công cụ tìm kiếm cung cấp.",
        fields: [
          {
            name: "googleVerification",
            label: "Google Search Console",
            type: "text",
            max: 100,
            pattern: "^[A-Za-z0-9_-]+$",
            patternMessage: "Chỉ dán phần giá trị content, không dán cả thẻ meta.",
            hint: 'Ví dụ thẻ <meta name="google-site-verification" content="abc123"> thì nhập abc123.',
          },
          {
            name: "bingVerification",
            label: "Bing Webmaster Tools",
            type: "text",
            max: 100,
            pattern: "^[A-Za-z0-9_-]+$",
            patternMessage: "Chỉ dán phần giá trị content, không dán cả thẻ meta.",
          },
        ],
      },
    ],
  },
};
