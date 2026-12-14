/** Better Auth trả lỗi tiếng Anh; site nói tiếng Việt. */
export function authErrorMessage(code: string | undefined, fallback = "Đăng nhập thất bại. Vui lòng thử lại.") {
  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
    case "INVALID_PASSWORD":
      return "Email hoặc mật khẩu không đúng.";
    case "INVALID_EMAIL":
      return "Email không hợp lệ.";
    case "BANNED_USER":
      return "Tài khoản này đã bị khoá. Liên hệ quản trị viên.";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "Email này đã có tài khoản.";
    case "PASSWORD_TOO_SHORT":
      return "Mật khẩu cần ít nhất 8 ký tự.";
    case "PASSWORD_TOO_LONG":
      return "Mật khẩu quá dài.";
    case "TOO_MANY_REQUESTS":
      return "Bạn thử quá nhiều lần. Vui lòng đợi một lát.";
    default:
      return fallback;
  }
}
