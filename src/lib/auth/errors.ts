import type { AdminT } from "@/lib/admin/i18n";

/**
 * Better Auth trả lỗi tiếng Anh; site nói tiếng Việt.
 * `t` (tuỳ chọn) dịch câu theo ngôn ngữ quản trị; bỏ trống thì giữ tiếng Việt.
 */
export function authErrorMessage(
  code: string | undefined,
  fallback = "Đăng nhập thất bại. Vui lòng thử lại.",
  t: AdminT = (vi) => vi,
) {
  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
    case "INVALID_PASSWORD":
      return t("Email hoặc mật khẩu không đúng.");
    case "INVALID_EMAIL":
      return t("Email không hợp lệ.");
    case "BANNED_USER":
      return t("Tài khoản này đã bị khoá. Liên hệ quản trị viên.");
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return t("Email này đã có tài khoản.");
    case "PASSWORD_TOO_SHORT":
      return t("Mật khẩu cần ít nhất 8 ký tự.");
    case "PASSWORD_TOO_LONG":
      return t("Mật khẩu quá dài.");
    case "TOO_MANY_REQUESTS":
      return t("Bạn thử quá nhiều lần. Vui lòng đợi một lát.");
    default:
      return t(fallback);
  }
}
