/*
 * Trang thông tin cố định ở cột "Thông tin" của footer. Dùng chung cho trang
 * công khai, trang quản trị và API. Nội dung mặc định dùng tới khi quản trị lưu
 * lần đầu; `{brand}` đổi thành tên thương hiệu, `{contact}` thành link trang
 * Liên hệ đúng ngôn ngữ.
 */

import type { PostContentBlock } from "@/lib/posts/types";

export const PAGE_SLUGS = ["about", "privacy", "terms"] as const;
export type PageSlug = (typeof PAGE_SLUGS)[number];

export const isPageSlug = (value: string): value is PageSlug => (PAGE_SLUGS as readonly string[]).includes(value);

export const MAX_PAGE_TITLE = 200;

/** Trang khi xem: đã chọn đúng ngôn ngữ. */
export type ContentPage = {
  slug: PageSlug;
  title: string;
  content: PostContentBlock[];
  visible: boolean;
  /** ISO; null khi trang chưa lưu lần nào */
  updatedAt: string | null;
};

/** Trang trong form quản trị: cả hai bản ngôn ngữ, bản tiếng Anh để trống thì hiện tiếng Việt. */
export type ContentPageEdit = {
  slug: PageSlug;
  title: string;
  content: PostContentBlock[];
  visible: boolean;
  en: { title: string; content: PostContentBlock[] };
  updatedAt: string | null;
};

const text = (...paragraphs: string[]): PostContentBlock => ({ type: "text", html: paragraphs.join("") });

type PageDefault = { title: string; content: PostContentBlock[] };

export const PAGE_DEFAULTS: Record<PageSlug, PageDefault> = {
  about: {
    title: "Giới thiệu",
    content: [
      text(
        "<p><strong>{brand}</strong> là nhóm hướng dẫn viên du lịch nói tiếng Việt đang sống và làm việc tại Siberia (Nga). Chúng tôi chia sẻ kinh nghiệm thực tế về hồ Baikal, Irkutsk, Olkhon, Altai, Novosibirsk, Krasnoyarsk và tuyến tàu xuyên Siberia, đồng thời đồng hành cùng du khách Việt trong từng chuyến đi.</p>",
        "<h2>Chúng tôi làm gì</h2>",
        "<ul><li>Dẫn tour riêng bằng tiếng Việt, theo nhịp độ và sở thích của từng nhóm khách.</li><li>Tư vấn lịch trình: chọn mùa đi, điểm đến, cách di chuyển, chỗ ở và trang phục phù hợp với thời tiết Siberia.</li><li>Hỗ trợ phiên dịch tiếng Nga khi khách cần làm việc với khách sạn, nhà hàng, tài xế hay mua sắm.</li><li>Viết cẩm nang và chia sẻ kinh nghiệm du lịch Siberia cho người Việt.</li></ul>",
        "<h2>Cam kết của chúng tôi</h2>",
        "<p>Chúng tôi chia sẻ thông tin từ trải nghiệm thực tế và cập nhật thường xuyên. Tuy vậy, quy định visa, giá vé, lịch tàu và thời tiết có thể thay đổi; lịch trình và chi phí cho từng chuyến luôn được hướng dẫn viên trao đổi và xác nhận riêng với bạn.</p>",
        '<p>Bạn muốn đặt hướng dẫn viên hoặc cần tư vấn lịch trình? Hãy gửi yêu cầu qua trang <a href="{contact}">Liên hệ</a>.</p>',
      ),
    ],
  },
  privacy: {
    title: "Chính sách bảo mật",
    content: [
      text(
        "<p>Chính sách này cho biết {brand} thu thập, sử dụng và bảo vệ thông tin của bạn như thế nào khi bạn dùng website và liên hệ đặt dịch vụ hướng dẫn viên.</p>",
        "<h2>Thông tin chúng tôi thu thập</h2>",
        "<ul><li>Thông tin bạn tự cung cấp: họ tên, email, số điện thoại và nhu cầu chuyến đi (thời gian, số người, điểm đến) khi bạn gửi form liên hệ, trò chuyện với trợ lý, bình luận, đăng nhập hoặc đăng ký nhận tin.</li><li>Thông tin kỹ thuật: loại thiết bị, trình duyệt, trang đã xem, dùng để đo lường và cải thiện website.</li></ul>",
        "<h2>Mục đích sử dụng</h2>",
        "<ul><li>Trả lời câu hỏi, tư vấn lịch trình và liên hệ lại để sắp xếp hướng dẫn viên.</li><li>Gửi bản tin cẩm nang du lịch khi bạn đồng ý nhận email.</li><li>Phát hiện và ngăn chặn hành vi lạm dụng.</li></ul>",
        "<h2>Chia sẻ thông tin</h2>",
        "<p>{brand} không bán thông tin cá nhân của bạn. Chúng tôi chỉ chia sẻ thông tin cần thiết với bên cung cấp dịch vụ trong chuyến đi (chẳng hạn nơi lưu trú hay xe đưa đón) khi bạn đồng ý, hoặc khi pháp luật yêu cầu.</p>",
        "<h2>Quyền của bạn</h2>",
        '<p>Bạn có thể yêu cầu xem, sửa hoặc xóa thông tin của mình, hoặc hủy nhận email, bằng cách gửi yêu cầu qua trang <a href="{contact}">Liên hệ</a>.</p>',
      ),
    ],
  },
  terms: {
    title: "Điều khoản sử dụng",
    content: [
      text(
        "<p>Khi sử dụng {brand}, bạn đồng ý với các điều khoản dưới đây.</p>",
        "<h2>Thông tin trên website</h2>",
        "<p>Bài viết và cẩm nang trên {brand} chỉ để tham khảo. Quy định visa, nhập cảnh, giá vé, lịch tàu, giờ mở cửa và thời tiết ở Siberia có thể thay đổi; vui lòng kiểm tra lại với nguồn chính thức trước khi đi.</p>",
        "<h2>Đặt hướng dẫn viên</h2>",
        "<ul><li>Yêu cầu gửi qua form liên hệ hoặc trợ lý trò chuyện chưa phải là xác nhận đặt dịch vụ.</li><li>Lịch trình, chi phí và điều kiện thay đổi, hủy chuyến được hướng dẫn viên thống nhất và xác nhận riêng với bạn cho từng chuyến.</li><li>Lịch trình có thể phải điều chỉnh vì thời tiết, tình trạng băng trên hồ, giao thông hoặc lý do an toàn.</li></ul>",
        "<h2>Bình luận</h2>",
        "<ul><li>Nội dung bạn đăng phải trung thực, không xúc phạm, không quảng cáo hay vi phạm pháp luật.</li><li>{brand} có quyền ẩn hoặc xóa nội dung vi phạm mà không cần báo trước.</li></ul>",
        "<h2>Sở hữu trí tuệ</h2>",
        "<p>Bài viết và hình ảnh trên website thuộc quyền của {brand} hoặc tác giả. Vui lòng ghi rõ nguồn khi trích dẫn.</p>",
        "<h2>Thay đổi điều khoản</h2>",
        '<p>Điều khoản có thể được cập nhật; ngày cập nhật hiện ở đầu trang. Nếu có thắc mắc, hãy gửi qua trang <a href="{contact}">Liên hệ</a>.</p>',
      ),
    ],
  },
};

export const PAGE_DEFAULTS_EN: Record<PageSlug, PageDefault> = {
  about: {
    title: "About us",
    content: [
      text(
        "<p><strong>{brand}</strong> is a team of Vietnamese-speaking tour guides living and working in Siberia, Russia. We share first-hand travel advice on Lake Baikal, Irkutsk, Olkhon Island, Altai, Novosibirsk, Krasnoyarsk and the Trans-Siberian Railway, and travel alongside our guests on their trips.</p>",
        "<h2>What we do</h2>",
        "<ul><li>Private guided tours, paced around each group's interests.</li><li>Itinerary planning: when to go, where to stay, how to get around and what to wear for the Siberian weather.</li><li>Russian translation support with hotels, restaurants, drivers and shopping.</li><li>Travel guides and practical tips about Siberia.</li></ul>",
        "<h2>Our commitment</h2>",
        "<p>Our information comes from real experience and is updated regularly. Visa rules, fares, train schedules and weather can still change, and the itinerary and cost of every trip are always discussed and confirmed with you separately by your guide.</p>",
        '<p>Want to book a guide or plan a trip? Send us a request through our <a href="{contact}">Contact</a> page.</p>',
      ),
    ],
  },
  privacy: {
    title: "Privacy policy",
    content: [
      text(
        "<p>This policy explains how {brand} collects, uses and protects your information when you use the website and contact us about our guide services.</p>",
        "<h2>Information we collect</h2>",
        "<ul><li>Information you give us: your name, email, phone number and trip details (dates, group size, destinations) when you send the contact form, chat with the assistant, comment, sign in or subscribe to the newsletter.</li><li>Technical information: device, browser and pages viewed, used to measure and improve the website.</li></ul>",
        "<h2>How we use it</h2>",
        "<ul><li>To answer your questions, help plan your itinerary and get back to you to arrange a guide.</li><li>To send our travel newsletter when you agree to receive emails.</li><li>To detect and prevent abuse.</li></ul>",
        "<h2>Sharing</h2>",
        "<p>{brand} does not sell your personal information. We only share what is needed with trip service providers (such as accommodation or transfers) with your consent, or when required by law.</p>",
        "<h2>Your rights</h2>",
        '<p>You can ask to see, correct or delete your information, or unsubscribe from emails, through our <a href="{contact}">Contact</a> page.</p>',
      ),
    ],
  },
  terms: {
    title: "Terms of use",
    content: [
      text(
        "<p>By using {brand}, you agree to the terms below.</p>",
        "<h2>Information on the website</h2>",
        "<p>Articles and guides on {brand} are for reference only. Visa and entry rules, fares, train schedules, opening hours and Siberian weather can change; please check official sources before you travel.</p>",
        "<h2>Booking a guide</h2>",
        "<ul><li>A request sent through the contact form or the chat assistant is not a confirmed booking.</li><li>The itinerary, cost and change or cancellation terms of each trip are agreed and confirmed with you separately by your guide.</li><li>Plans may need to change because of weather, ice conditions on the lake, transport or safety.</li></ul>",
        "<h2>Comments</h2>",
        "<ul><li>What you post must be honest and must not be abusive, promotional or unlawful.</li><li>{brand} may hide or remove content that breaks these rules without notice.</li></ul>",
        "<h2>Intellectual property</h2>",
        "<p>Articles and images on the website belong to {brand} or their authors. Please credit the source when quoting.</p>",
        "<h2>Changes</h2>",
        '<p>These terms may be updated; the date of the last update is shown at the top of the page. If you have questions, please use our <a href="{contact}">Contact</a> page.</p>',
      ),
    ],
  },
};

/** Tên trang trong khu quản trị và mô tả ngắn. */
export const PAGE_ADMIN: Record<PageSlug, { label: string; description: string }> = {
  about: { label: "Giới thiệu", description: "Giới thiệu đội ngũ hướng dẫn viên và dịch vụ." },
  privacy: { label: "Chính sách bảo mật", description: "Cách thu thập và bảo vệ thông tin của khách." },
  terms: { label: "Điều khoản sử dụng", description: "Quy định khi khách dùng website." },
};
