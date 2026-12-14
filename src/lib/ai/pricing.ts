/**
 * Chi phí một lần gọi OpenAI, tính từ khối `usage` mà response nào cũng có.
 * Số token là chính xác; số tiền là token nhân với giá niêm yết bên dưới, nên
 * chỉ đúng khi bảng giá còn mới.
 */
export type Cost = {
  /** Tổng token bị tính, cả vào lẫn ra. */
  tokens: number;
  usd: number;
};

export type Usage = Cost & {
  model: string;
  inputTokens: number;
  cachedTokens: number;
  outputTokens: number;
};

/** USD trên 1 triệu token, gói standard, theo trang giá của OpenAI. */
const RATES: Record<string, { input: number; cached: number; output: number }> = {
  "gpt-6-luna": { input: 0.1, cached: 0.01, output: 0.5 },
  "gpt-6-sol": { input: 0.5, cached: 0.05, output: 2.5 },
  // Model ảnh tính prompt là token vào, còn ảnh là token ra.
  "gpt-image-2.5-flare": { input: 8, cached: 2, output: 30 },
  // Embedding chỉ tính token vào.
  "text-embedding-3-small": { input: 0.02, cached: 0.02, output: 0 },
};

/** Tỷ giá ước lượng để hiện kèm số đô, không dùng cho kế toán. */
export const USD_TO_VND = 26_000;

export function priceUsage(model: string, inputTokens: number, cachedTokens: number, outputTokens: number): Usage {
  const rate = RATES[model];
  const uncached = Math.max(0, inputTokens - cachedTokens);
  const usd = rate ? (uncached * rate.input + cachedTokens * rate.cached + outputTokens * rate.output) / 1e6 : 0;
  return { model, inputTokens, cachedTokens, outputTokens, tokens: inputTokens + outputTokens, usd };
}

export function addCost(a: Cost, b: Cost): Cost {
  return { tokens: a.tokens + b.tokens, usd: a.usd + b.usd };
}

export const NO_COST: Cost = { tokens: 0, usd: 0 };

/** "$0.0412 (≈ 1.070 đ)" */
export function formatCost({ usd }: Cost): string {
  const vnd = Math.round(usd * USD_TO_VND).toLocaleString("vi-VN");
  return `$${usd.toFixed(4)} (≈ ${vnd} đ)`;
}
