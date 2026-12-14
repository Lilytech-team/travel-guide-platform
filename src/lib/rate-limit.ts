/**
 * Giới hạn số lần gọi theo khóa (thường là IP) trong một khoảng thời gian, cho
 * route công khai. Đếm trong bộ nhớ của tiến trình nên khởi động lại là về 0.
 */
export function rateLimiter(windowMs: number, max: number) {
  const hits = new Map<string, number[]>();
  return function tooMany(key: string) {
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      return true;
    }
    recent.push(now);
    hits.set(key, recent);
    // Không để Map phình mãi trên tiến trình chạy lâu
    if (hits.size > 5000) hits.delete(hits.keys().next().value!);
    return false;
  };
}

/** IP của khách khi chạy sau Cloudflare / nginx. */
export function clientIp(request: Request) {
  return request.headers.get("cf-connecting-ip") ?? request.headers.get("x-real-ip") ?? "local";
}
