/*
 * Hướng dẫn của Chat AI: AI được nói về gì, và trả lời thế nào khi khách hỏi
 * ngoài phạm vi. Dùng chung cho form quản trị và máy chủ.
 */

export type ChatGuide = {
  /** Thông tin về website mà AI được dùng */
  guide: string;
  /** Ý chính của câu từ chối câu hỏi ngoài phạm vi, AI diễn đạt lại bằng lời của mình */
  fallback: string;
};

export const MAX_CHAT_GUIDE = 20000;
export const MAX_CHAT_FALLBACK = 500;

export const DEFAULT_CHAT_GUIDE: ChatGuide = {
  guide: `{brand} là dịch vụ hướng dẫn viên du lịch nói tiếng Việt tại Siberia (Nga), kèm trang cẩm nang du lịch dành cho người Việt.

Trên {brand}, khách có thể:
- Đọc cẩm nang và kinh nghiệm thực tế về các điểm đến ở Siberia: hồ Baikal, Irkutsk, Listvyanka, đảo Olkhon, Altai, Novosibirsk, Krasnoyarsk, tàu xuyên Siberia…
- Tìm hiểu mùa du lịch (mùa đông băng giá, mùa hè), thời tiết, trang phục, ẩm thực, di chuyển và thủ tục visa.
- Đặt hướng dẫn viên riêng nói tiếng Việt, nhờ tư vấn lịch trình và hỗ trợ phiên dịch trong chuyến đi.

Để hướng dẫn viên liên hệ tư vấn, khách cho biết: thời gian dự kiến, số người, điểm đến muốn đi và mong muốn đặc biệt (chụp ảnh, trải nghiệm mùa đông, đi cùng trẻ nhỏ…). Khách cũng có thể gửi yêu cầu qua trang Liên hệ.

{brand} không bán vé máy bay, không làm visa thay khách. Giá dịch vụ và lịch trình được hướng dẫn viên báo và xác nhận riêng cho từng chuyến. Quy định visa, nhập cảnh, giá vé và lịch tàu có thể thay đổi, khách nên kiểm tra lại với nguồn chính thức trước khi đi.`,
  fallback:
    "Xin lỗi, mình chỉ hỗ trợ các câu hỏi về du lịch Siberia và dịch vụ hướng dẫn viên của {brand} thôi. Bạn đang dự định đi Baikal, Altai hay điểm nào khác ở Siberia?",
};
