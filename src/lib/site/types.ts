/*
 * Cấu hình trang: màu và logo của website, thương hiệu và footer, nội dung trang
 * chủ, trang bài viết, trang liên hệ và cài đặt SEO. Mỗi khóa là một form trong khu quản trị; danh sách trường ở đây dùng
 * chung cho form (nhãn, kiểu ô nhập) và cho API (kiểm tra dữ liệu gửi lên).
 */

import { AI_DEFAULTS, AI_PAGE } from "./ai-prompts";
import { SITE_TEXT_RU } from "./defaults-text";
import { TEXT_DEFAULTS, TEXT_DEFAULTS_RU, TEXTS_PAGE } from "./texts";

export const SITE_KEYS = [
  "general",
  "footer",
  "home",
  "blog",
  "contact",
  "ads",
  "seo",
  "headerNav",
  "mobileNav",
  "texts",
  "ai",
] as const;
export type SiteKey = (typeof SITE_KEYS)[number];

export function isSiteKey(value: unknown): value is SiteKey {
  return SITE_KEYS.includes(value as SiteKey);
}

/** Phông có sẵn trong `app/fonts.ts`, đều có chữ Latin và Cyrillic. */
const FONT_OPTIONS = [
  { value: "playfair", label: "Playfair Display" },
  { value: "inter", label: "Inter" },
  { value: "roboto", label: "Roboto" },
  { value: "googleSans", label: "Google Sans" },
];

const SCHEMA_TYPES = [
  { value: "TravelAgency", label: "Công ty du lịch (TravelAgency)" },
  { value: "EducationalOrganization", label: "Tổ chức giáo dục (EducationalOrganization)" },
  { value: "School", label: "Trường học (School)" },
  { value: "CollegeOrUniversity", label: "Cao đẳng, đại học (CollegeOrUniversity)" },
  { value: "LocalBusiness", label: "Doanh nghiệp địa phương (LocalBusiness)" },
  { value: "ProfessionalService", label: "Dịch vụ chuyên môn (ProfessionalService)" },
  { value: "MedicalOrganization", label: "Tổ chức y tế (MedicalOrganization)" },
  { value: "Restaurant", label: "Nhà hàng (Restaurant)" },
  { value: "Store", label: "Cửa hàng (Store)" },
  { value: "NGO", label: "Tổ chức phi lợi nhuận (NGO)" },
  { value: "Organization", label: "Tổ chức khác (Organization)" },
];

const CONTACT_MAP_IMAGE = "/images/home/altai-valley.jpg";

/** Màu mặc định là màu website đang dùng, nên chưa lưu cấu hình thì giao diện không đổi. */
const GENERAL_DEFAULTS = {
  primaryColor: "#0F5E8C",
  secondaryColor: "#2E7D5B",
  accentColor: "#F2A33A",
  backgroundColor: "#F9FAFC",
  surfaceColor: "#FFFFFF",
  textColor: "#000000",
  borderColor: "#E0E0E0",
  darkColor: "#0B1722",
  softColor: "#F6F3EE",
  headingFont: "playfair",
  bodyFont: "inter",
  /** Ảnh rỗng thì dùng ảnh mặc định trong /public/images. */
  headerLogo: "",
  footerLogo: "",
  /** Rỗng thì dùng /favicon.ico mặc định. */
  favicon: "",
  chatLogo: "",
  /** Icon khi cài trang quản trị thành ứng dụng (PWA). Rỗng thì dùng bộ icon mặc định trong /public/cms. */
  pwaIcon: "",
  loginImage: "/images/home/hero-baikal.jpg",
  bandImage: "/images/home/altai-valley.jpg",
  defaultCover: "/images/cover-siberia.svg",
  /** Tắt thì trang /ru trả 404 và không còn trong sitemap, hreflang. */
  russianEnabled: true,
  adminName: "Siberia Guide",
  timeZone: "Asia/Irkutsk",
};

const FOOTER_DEFAULTS = {
  brandName: "Siberia Guide",
  tagline: "English- and Russian-speaking guides in Siberia.",
  intro:
    "A Siberia travel guide written from real experience: Lake Baikal, Irkutsk, Altai and the Trans-Siberian. Private tours and custom itineraries with a local guide.",
  company: "",
  address: "",
  phone: "",
  license: "",
  responsible: "",
  copyright: "© 2026 Siberia Guide. All rights reserved.",
  /** Rỗng thì ẩn biểu tượng mạng xã hội đó. */
  facebookUrl: "",
  youtubeUrl: "",
  tiktokUrl: "",
  exploreShow: true,
  destinationsShow: true,
  infoShow: true,
  newsletterShow: true,
};

const HOME_DEFAULTS = {
  heroShow: true,
  highlightsShow: true,
  heroPrimaryHref: "/guides",
  heroSecondaryHref: "/blog",
  destinationsShow: true,
  latestShow: true,
  guidesShow: true,
  whyShow: true,
  whyImage: "/images/home/olkhon-summer.jpg",
  ctaShow: true,
  ctaHref: "/contact",
  heroTitle: "Explore Siberia with a local guide",
  heroDescription:
    "Frozen Lake Baikal, the Altai steppe, the Trans-Siberian railway — private itineraries and guided tours in English or Russian, with support from planning to your flight home.",
  /** Rỗng thì dùng nền minh hoạ mặc định. */
  heroImage: "",
  heroPrimaryCta: "Book a guide",
  heroSecondaryCta: "Read the travel guide",
  destinationsTitle: "Top destinations",
  destinationsDescription: "Pick a region to read practical tips, itineraries and how to get around.",
  latestTitle: "Latest travel tips",
  latestDescription: "Hands-on, seasonal advice from people who live and guide in Siberia.",
  whyTitle: "Why travel with us",
  why1Title: "English- and Russian-speaking guides",
  why1Text: "Ordering food, checking in, dealing with drivers — someone always has your back.",
  why2Title: "Tailor-made itineraries",
  why2Text: "Planned around the season, your pace and budget, and adjusted when the weather changes.",
  why3Title: "We know Siberia's seasons",
  why3Text: "When Baikal ice is thick enough, which roads are open, and what to wear at −30°C.",
  ctaTitle: "Planning a trip to Siberia?",
  ctaDescription: "Tell us your dates and group size and we will send a suggested itinerary within 24 hours.",
  ctaButton: "Get free advice",
};

const BLOG_DEFAULTS = {
  title: "Siberia travel guide",
  description:
    "Practical Siberia travel tips: Lake Baikal, Irkutsk, Olkhon, Altai, the Trans-Siberian railway, weather, visas, costs and sample itineraries.",
  search: "Search articles",
};

const CONTACT_DEFAULTS = {
  /** Rỗng thì dùng ảnh mặc định. */
  image: "",
  title: "Book a guide in Siberia",
  description:
    "Tell us where you want to go, when, and how many people are travelling. We will suggest an itinerary, quote our guiding services and answer your questions.",
  email: "hello@example.com",
  /** Số điện thoại / Zalo / WhatsApp, rỗng thì ẩn. */
  phone: "",
  address: "Irkutsk, Russia",
  hours: "09:00 - 21:00 (Irkutsk time, UTC+8)",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Irkutsk",
  mapShow: true,
  mapImage: CONTACT_MAP_IMAGE,
  phoneShow: true,
  travelDateShow: true,
  groupSizeShow: true,
};

/** Menu trên cùng (header): bật/tắt và chữ của từng phần tử. */
const HEADER_NAV_DEFAULTS = {
  logoShow: true,
  postsShow: true,
  postsLabel: "Travel guide",
  postsHref: "/blog",
  destinationsShow: true,
  destinationsLabel: "Destinations",
  destinationsHref: "/#diem-den",
  guidesShow: true,
  guidesLabel: "Our guides",
  guidesHref: "/guides",
  aboutShow: true,
  aboutLabel: "About",
  aboutHref: "/about",
  contactShow: true,
  contactLabel: "Contact",
  contactHref: "/contact",
  languageShow: true,
  languageEnLabel: "EN",
  languageRuLabel: "RU",
  accountShow: true,
  loginLabel: "Log in",
  ctaShow: true,
  ctaLabel: "Book a guide",
  ctaHref: "/contact",
};

/**
 * Thanh điều hướng dưới cùng trên mobile: bật/tắt, tên và icon của 5 mục. Icon rỗng thì
 * dùng icon mặc định; icon tải lên được tô theo màu chữ (mục đang chọn màu xanh).
 */
const MOBILE_NAV_DEFAULTS = {
  homeShow: true,
  homeLabel: "Home",
  homeHref: "/",
  homeIcon: "/images/nav/home.svg",
  postsShow: true,
  postsLabel: "Blog",
  postsHref: "/blog",
  postsIcon: "/images/nav/posts.svg",
  aboutShow: true,
  aboutLabel: "About",
  aboutHref: "/about",
  aboutIcon: "/images/nav/about.svg",
  contactShow: true,
  contactLabel: "Contact",
  contactHref: "/contact",
  contactIcon: "/images/nav/contact.svg",
  accountShow: true,
  accountLabel: "Account",
  accountHref: "/account",
  accountIcon: "/images/nav/account.svg",
};

const SEO_DEFAULTS = {
  siteName: "Siberia Guide",
  /** Rỗng thì dùng BETTER_AUTH_URL. */
  siteUrl: "",
  title: "Siberia travel with a local guide | Siberia Guide",
  description:
    "Siberia travel guide and private guiding services: Lake Baikal, Irkutsk, Olkhon, Altai and the Trans-Siberian railway. Custom itineraries, free consultation.",
  keywords: "Siberia travel, Lake Baikal tour, Irkutsk guide, English-speaking guide Russia, Olkhon island, Altai, Trans-Siberian railway",
  ogImage: "",
  allowIndexing: true,
  schemaType: "TravelAgency",
  personSchema: true,
  areaServed: "Siberia",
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
  headerNav: HEADER_NAV_DEFAULTS,
  mobileNav: MOBILE_NAV_DEFAULTS,
  texts: TEXT_DEFAULTS,
  ai: AI_DEFAULTS,
};

/** Trang mà ô chữ để trống nghĩa là "dùng lại mặc định", vì trống thì giao diện hoặc AI hỏng. */
export const BLANK_IS_DEFAULT: readonly SiteKey[] = ["texts", "ai"];

/**
 * Chữ tiếng Nga mặc định cho trang /ru khi quản trị chưa nhập bản dịch; cũng
 * điền sẵn vào form "Русский" trong trang quản trị để sửa.
 */
export const SITE_DEFAULTS_RU: {
  [K in SiteKey]: Partial<Record<keyof SiteContents[K], string>>;
} = { ...SITE_TEXT_RU, texts: TEXT_DEFAULTS_RU, ai: {} };

export type GeneralSettings = typeof GENERAL_DEFAULTS;
export type FooterContent = typeof FOOTER_DEFAULTS;
export type HomeContent = typeof HOME_DEFAULTS;
export type BlogContent = typeof BLOG_DEFAULTS;
export type ContactContent = typeof CONTACT_DEFAULTS;
export type AdsContent = typeof ADS_DEFAULTS;
export type SeoSettings = typeof SEO_DEFAULTS;
export type HeaderNavSettings = typeof HEADER_NAV_DEFAULTS;
export type MobileNavSettings = typeof MOBILE_NAV_DEFAULTS;
export type SiteContents = typeof SITE_DEFAULTS;

export type SiteValue = string | boolean;
export type SiteValues = Record<string, SiteValue>;

export type SiteFieldType = "text" | "textarea" | "email" | "url" | "image" | "switch" | "color" | "link" | "select";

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
  /** Ô chữ dùng chung mọi ngôn ngữ, không có bản dịch (vd. prompt AI). */
  shared?: boolean;
  /** Nhãn là chữ của website, không phải khoá dịch của trang quản trị. */
  literal?: boolean;
  /** Ô `textarea` cho chèn liên kết dạng `[chữ](liên kết)`. */
  links?: boolean;
  /** Các lựa chọn của ô `select`. */
  options?: { value: string; label: string }[];
  /** Ảnh: cho tải lên file SVG (logo). */
  svg?: boolean;
  /** Ảnh: giá trị mặc định, hiện nút "Khôi phục mặc định" khi đã đổi. */
  defaultValue?: string;
};

const TEXT_LINK_HINT = "Bôi đen chữ rồi bấm “Chèn liên kết”, hoặc gõ [chữ](/blog).";

/** Ô chữ có bản tiếng Anh; mã (GA, xác minh… có `pattern`), email, đường dẫn, ảnh, bật/tắt dùng chung. */
export const isTranslatable = (field: SiteField) =>
  (field.type === "text" || field.type === "textarea") && !field.pattern && !field.shared;

export type SiteSection = {
  title: string;
  subtitle?: string;
  fields: SiteField[];
  /** Thẻ chỉ có một ô ảnh: tiêu đề thẻ làm nhãn, không lặp lại nhãn của ô. */
  upload?: boolean;
};

export type SitePage = {
  title: string;
  sections: SiteSection[];
  /** Trang nhiều ô: hiện ô tìm kiếm để lọc theo chữ. */
  searchable?: boolean;
};

const LOGO_HINT = "Hỗ trợ định dạng PNG, JPG, SVG. Dung lượng tối đa 2 MB.";

const showField = (id: string): SiteField => ({ name: `${id}Show`, label: "Hiển thị trên website", type: "switch" });

const headerText = (name: string, label = "Tên mục", max = 30): SiteField => ({
  name,
  label,
  type: "text",
  required: true,
  max,
});

const LINK_HINT = "Đường dẫn trong website (vd. /blog, /guides, /about) hoặc link đầy đủ https://…";

const linkField = (name: string, label = "Liên kết tới"): SiteField => ({
  name,
  label,
  type: "link",
  required: true,
  max: 300,
  hint: LINK_HINT,
});

const imageField = (name: string, label: string, defaultValue: string, hint?: string): SiteField => ({
  name,
  label,
  type: "image",
  defaultValue,
  hint,
});

/** Các link của menu trên cùng, theo thứ tự hiển thị. */
export const HEADER_NAV_LINKS = [
  { id: "posts", label: "Cẩm nang" },
  { id: "destinations", label: "Điểm đến" },
  { id: "guides", label: "Hướng dẫn viên" },
  { id: "about", label: "Giới thiệu" },
  { id: "contact", label: "Liên hệ" },
] as const;

const HEADER_NAV_PAGE: SitePage = {
  title: "Menu trên cùng (header)",
  sections: [
    {
      title: "Logo",
      subtitle: "Đổi ảnh logo ở trang Cấu hình chung.",
      fields: [showField("logo")],
    },
    ...HEADER_NAV_LINKS.map((item) => ({
      title: `Mục ${item.label}`,
      subtitle: "Một mục trên menu trên cùng (màn hình máy tính).",
      fields: [showField(item.id), headerText(`${item.id}Label`), linkField(`${item.id}Href`)],
    })),
    {
      title: "Nút đổi ngôn ngữ",
      fields: [
        showField("language"),
        headerText("languageEnLabel", "Chữ cho tiếng Anh", 12),
        headerText("languageRuLabel", "Chữ cho tiếng Nga", 12),
      ],
    },
    {
      title: "Đăng nhập / tài khoản",
      subtitle: "Khách chưa đăng nhập thấy nút đăng nhập, đã đăng nhập thì thấy ảnh đại diện và tên.",
      fields: [showField("account"), headerText("loginLabel", "Chữ nút đăng nhập")],
    },
    {
      title: "Nút kêu gọi trên menu",
      subtitle: "Nút nền tối ở góc phải (chỉ hiện trên màn hình rộng).",
      fields: [showField("cta"), headerText("ctaLabel", "Chữ trên nút"), linkField("ctaHref")],
    },
  ],
};

/** Các mục của thanh điều hướng dưới cùng trên mobile, theo thứ tự hiển thị. */
export const MOBILE_NAV_ITEMS = [
  { id: "home", label: "Trang chủ" },
  { id: "posts", label: "Cẩm nang" },
  { id: "about", label: "Giới thiệu" },
  { id: "contact", label: "Liên hệ" },
  { id: "account", label: "Người dùng" },
] as const;

const MOBILE_NAV_PAGE: SitePage = {
  title: "Menu dưới cùng (mobile)",
  // Mỗi mục một khung: bật/tắt + tên + icon
  sections: MOBILE_NAV_ITEMS.map((item) => ({
    title: `Mục ${item.label}`,
    subtitle: "Một mục trên thanh điều hướng dưới cùng của điện thoại.",
    fields: [
      showField(item.id),
      {
        name: `${item.id}Label`,
        label: "Tên mục",
        type: "text" as const,
        required: true,
        max: 20,
        hint: "Chữ dưới icon, nên ngắn (dưới 12 ký tự).",
      },
      linkField(`${item.id}Href`),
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
  headerNav: HEADER_NAV_PAGE,
  mobileNav: MOBILE_NAV_PAGE,
  texts: TEXTS_PAGE,
  ai: AI_PAGE,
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
          {
            name: "darkColor",
            label: "Màu nền tối (Dark Color)",
            type: "color",
            required: true,
            hint: "Nền footer, nút trên menu, lớp phủ trên ảnh và các khối nền tối.",
          },
          {
            name: "softColor",
            label: "Màu nền phụ (Soft Color)",
            type: "color",
            required: true,
            hint: "Nền xen kẽ giữa các khu vực của trang chủ, trang bài viết và trang hướng dẫn viên.",
          },
        ],
      },
      {
        title: "Phông chữ",
        fields: [
          { name: "headingFont", label: "Phông tiêu đề", type: "select", required: true, options: FONT_OPTIONS },
          { name: "bodyFont", label: "Phông nội dung", type: "select", required: true, options: FONT_OPTIONS },
        ],
      },
      {
        title: "Ngôn ngữ của website",
        fields: [
          {
            name: "russianEnabled",
            label: "Bật trang tiếng Nga (/ru)",
            type: "switch",
            hint: "Tắt thì ẩn nút đổi ngôn ngữ, các trang /ru báo không tìm thấy và không còn trong sitemap.",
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
      {
        title: "Ảnh mặc định",
        subtitle: "Ảnh dùng chung ở nhiều trang.",
        fields: [
          imageField("loginImage", "Ảnh khung đăng nhập", GENERAL_DEFAULTS.loginImage),
          imageField("bandImage", "Ảnh nền dải kêu gọi liên hệ", GENERAL_DEFAULTS.bandImage, "Ảnh ngang, hiện ở cuối trang chủ, chuyên mục, bài viết và trang hướng dẫn viên."),
          imageField("defaultCover", "Ảnh bìa khi bài viết chưa có ảnh", GENERAL_DEFAULTS.defaultCover),
        ],
      },
      {
        title: "Trang quản trị",
        fields: [
          {
            name: "adminName",
            label: "Tên trang quản trị",
            type: "text",
            shared: true,
            required: true,
            max: 40,
            hint: "Hiện ở màn đăng nhập, thanh trên cùng và tên ứng dụng (PWA).",
          },
          {
            name: "timeZone",
            label: "Múi giờ",
            type: "text",
            shared: true,
            required: true,
            max: 60,
            placeholder: "Asia/Ho_Chi_Minh",
            hint: "Mã múi giờ IANA dùng để hiện ngày giờ, vd. Asia/Ho_Chi_Minh, Asia/Irkutsk, Europe/Moscow.",
          },
        ],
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
      {
        title: "Các cột của footer",
        subtitle: "Tiêu đề và chữ trong các cột sửa ở trang Chữ trên giao diện.",
        fields: [
          { name: "exploreShow", label: "Cột khám phá", type: "switch" },
          { name: "destinationsShow", label: "Cột chuyên mục", type: "switch" },
          { name: "infoShow", label: "Cột trang thông tin", type: "switch" },
          { name: "newsletterShow", label: "Form đăng ký nhận tin", type: "switch" },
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
          showField("hero"),
          { name: "heroTitle", label: "Tiêu đề", type: "text", max: 120, required: true },
          { name: "heroDescription", label: "Mô tả", type: "textarea", max: 600, required: true, links: true, hint: TEXT_LINK_HINT },
          {
            name: "heroImage",
            label: "Ảnh nền",
            type: "image",
            hint: "Ảnh ngang, tối thiểu 1920×1080, nên nén dưới 400 KB. Để trống thì dùng nền minh hoạ mặc định.",
          },
          { name: "heroPrimaryCta", label: "Chữ nút chính", type: "text", max: 40, required: true },
          linkField("heroPrimaryHref", "Liên kết nút chính"),
          { name: "heroSecondaryCta", label: "Chữ nút phụ", type: "text", max: 40, required: true },
          linkField("heroSecondaryHref", "Liên kết nút phụ"),
          {
            name: "highlightsShow",
            label: "Hàng điểm nổi bật dưới tiêu đề",
            type: "switch",
            hint: "Chữ sửa ở trang Chữ trên giao diện, mục Trang chủ.",
          },
        ],
      },
      {
        title: "Khu vực điểm đến",
        subtitle: "Mỗi chuyên mục có bài đã xuất bản hiện thành một thẻ điểm đến.",
        fields: [
          showField("destinations"),
          { name: "destinationsTitle", label: "Tiêu đề", type: "text", max: 120, required: true },
          { name: "destinationsDescription", label: "Mô tả", type: "textarea", max: 600, required: true, links: true, hint: TEXT_LINK_HINT },
        ],
      },
      {
        title: "Khu vực bài viết mới",
        fields: [
          showField("latest"),
          { name: "latestTitle", label: "Tiêu đề", type: "text", max: 120, required: true },
          { name: "latestDescription", label: "Mô tả", type: "textarea", max: 600, required: true, links: true, hint: TEXT_LINK_HINT },
        ],
      },
      {
        title: "Khu vực hướng dẫn viên",
        subtitle: "Chữ sửa ở trang Chữ trên giao diện, mục Trang hướng dẫn viên.",
        fields: [showField("guides")],
      },
      {
        title: "Khu vực “Vì sao chọn chúng tôi”",
        fields: [
          showField("why"),
          imageField("whyImage", "Ảnh bên cạnh", HOME_DEFAULTS.whyImage, "Ảnh dọc tỉ lệ 4:5."),
          { name: "whyTitle", label: "Tiêu đề", type: "text", max: 120, required: true },
          { name: "why1Title", label: "Lý do 1: tiêu đề", type: "text", max: 80, required: true },
          { name: "why1Text", label: "Lý do 1: nội dung", type: "textarea", max: 600, required: true, links: true, hint: TEXT_LINK_HINT },
          { name: "why2Title", label: "Lý do 2: tiêu đề", type: "text", max: 80, required: true },
          { name: "why2Text", label: "Lý do 2: nội dung", type: "textarea", max: 600, required: true, links: true, hint: TEXT_LINK_HINT },
          { name: "why3Title", label: "Lý do 3: tiêu đề", type: "text", max: 80, required: true },
          { name: "why3Text", label: "Lý do 3: nội dung", type: "textarea", max: 600, required: true, links: true, hint: TEXT_LINK_HINT },
        ],
      },
      {
        title: "Khu vực kêu gọi liên hệ",
        fields: [
          showField("cta"),
          { name: "ctaTitle", label: "Tiêu đề", type: "text", max: 120, required: true },
          { name: "ctaDescription", label: "Mô tả", type: "textarea", max: 600, required: true, links: true, hint: TEXT_LINK_HINT },
          { name: "ctaButton", label: "Chữ trên nút", type: "text", max: 40, required: true },
          linkField("ctaHref"),
        ],
      },
    ],
  },
  blog: {
    title: "Chỉnh sửa trang bài viết",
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
          { name: "mapShow", label: "Hiện ảnh bản đồ", type: "switch" },
          imageField("mapImage", "Ảnh bản đồ", CONTACT_MAP_IMAGE),
        ],
      },
      {
        title: "Các ô của form liên hệ",
        subtitle: "Họ tên, email và nội dung luôn có. Tên từng ô sửa ở trang Chữ trên giao diện.",
        fields: [
          { name: "phoneShow", label: "Ô số điện thoại", type: "switch" },
          { name: "travelDateShow", label: "Ô thời gian dự kiến", type: "switch" },
          { name: "groupSizeShow", label: "Ô số người", type: "switch" },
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
            placeholder: "https://siberiaguide.vn",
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
            placeholder: "du lịch Siberia, hồ Baikal, tour Altai",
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
        title: "Dữ liệu có cấu trúc cho Google",
        subtitle: "Cho công cụ tìm kiếm biết website là của tổ chức nào.",
        fields: [
          {
            name: "schemaType",
            label: "Loại tổ chức",
            type: "select",
            required: true,
            options: SCHEMA_TYPES,
          },
          {
            name: "areaServed",
            label: "Khu vực phục vụ",
            type: "text",
            max: 120,
            hint: "Tỉnh, thành phố hoặc quốc gia. Để trống thì không khai báo.",
          },
          {
            name: "personSchema",
            label: "Khai báo hồ sơ hướng dẫn viên",
            type: "switch",
            hint: "Gắn dữ liệu Person vào trang hồ sơ từng người.",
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
