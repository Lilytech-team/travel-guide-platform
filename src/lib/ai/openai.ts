import { priceUsage, type Usage } from "./pricing";

/*
 * Gọi thẳng OpenAI bằng `fetch` thay vì SDK: chỉ dùng ba endpoint và không
 * muốn thêm dependency. Model nào cũng đổi được qua biến môi trường.
 */

/** Model viết bài; `gpt-6-luna` là model đã chỉnh prompt cho. */
const MODEL = process.env.OPENAI_MODEL || "gpt-6-luna";
/** Model vẽ ảnh bìa và ảnh minh hoạ. */
const IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.5-flare";
/** Đổi model này thì lần đồng bộ sau sẽ embed lại toàn bộ bài. */
export const EMBEDDING_MODEL = process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";

/** Nơi một lần gọi báo chi phí; mỗi request một cái, route cộng dồn lại. */
export type Meter = { add(usage: Usage): void };

type RawUsage = { input_tokens?: number; output_tokens?: number; input_tokens_details?: { cached_tokens?: number } };

/** Tính giá khối `usage` và ghi log, để log máy chủ luôn thấy mỗi lần gọi tốn bao nhiêu. */
function record(meter: Meter | undefined, label: string, model: string, usage: RawUsage | undefined) {
  const priced = priceUsage(
    model,
    usage?.input_tokens ?? 0,
    usage?.input_tokens_details?.cached_tokens ?? 0,
    usage?.output_tokens ?? 0,
  );
  console.info(
    `[openai:usage] ${label} ${model} in=${priced.inputTokens} (cached ${priced.cachedTokens}) out=${priced.outputTokens} usd=${priced.usd.toFixed(5)}`,
  );
  meter?.add(priced);
}

function apiKey() {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("Chưa cấu hình OPENAI_API_KEY trên máy chủ.");
  return key;
}

/** Dưới mốc 60 giây mà proxy thường cắt kết nối; hàng đợi chạy nền thì không có proxy nên chờ lâu hơn được. */
const DEFAULT_TIMEOUT = 55_000;

async function call(path: string, body: unknown, label: string, timeout = DEFAULT_TIMEOUT) {
  const response = await fetch(`https://api.openai.com/v1/${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeout),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    console.error(`[openai:${label}]`, response.status, data?.error);
    // Prompt bị từ chối là lỗi người soạn sửa được, nên nói rõ thay vì "đang bận"
    if (data?.error?.code === "moderation_blocked")
      throw new Error("Prompt bị từ chối vì vi phạm chính sách nội dung, hãy viết lại.");
    throw new Error("AI đang bận, vui lòng thử lại.");
  }
  return data;
}

type JsonSchema = Record<string, unknown>;

/** Một lần gọi Responses API, bắt buộc trả JSON đúng `schema`. */
export async function generateJson<T>({
  name,
  schema,
  instructions,
  input,
  meter,
  timeout,
}: {
  name: string;
  schema: JsonSchema;
  instructions: string;
  input: string;
  meter?: Meter;
  /** Mili giây chờ OpenAI trả lời */
  timeout?: number;
}): Promise<T> {
  const data = await call(
    "responses",
    {
      model: MODEL,
      // Effort thấp để một bài đầy đủ vẫn xong trước khi hết thời gian chờ
      reasoning: { effort: "low" },
      instructions,
      input,
      text: { format: { type: "json_schema", name, strict: true, schema } },
    },
    name,
    timeout,
  );
  record(meter, name, MODEL, data?.usage);

  const text = (data?.output ?? [])
    .filter((item: { type: string }) => item.type === "message")
    .flatMap((item: { content: { type: string; text?: string }[] }) => item.content)
    .find((part: { type: string }) => part.type === "output_text")?.text;
  if (!text) throw new Error("AI không trả về nội dung, vui lòng thử lại.");
  return JSON.parse(text) as T;
}

/** Một ảnh ngang từ Images API, dạng bytes webp. Chất lượng low là đủ cho blog và xong trong khoảng 15 giây. */
export async function generateImage(prompt: string, meter?: Meter, timeout?: number): Promise<Buffer> {
  const data = await call(
    "images/generations",
    { model: IMAGE_MODEL, prompt, quality: "low", size: "1536x1024", output_format: "webp" },
    "image",
    timeout,
  );
  record(meter, "image", IMAGE_MODEL, data?.usage);

  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) {
    console.error("[openai:image] empty response", JSON.stringify(data).slice(0, 500));
    throw new Error("AI không trả về ảnh, vui lòng thử lại.");
  }
  return Buffer.from(b64, "base64");
}

/** Embedding của `inputs`, đúng thứ tự. Endpoint nhận cả danh sách nên đồng bộ toàn bộ bài chỉ tốn vài lần gọi. */
export async function embed(inputs: string[], meter?: Meter): Promise<number[][]> {
  if (!inputs.length) return [];
  const data = await call("embeddings", { model: EMBEDDING_MODEL, input: inputs }, "embed");
  // Endpoint này báo `prompt_tokens`, không phải `input_tokens` như Responses API
  record(meter, "embed", EMBEDDING_MODEL, { input_tokens: data?.usage?.prompt_tokens });
  return (data.data as { index: number; embedding: number[] }[])
    .sort((a, b) => a.index - b.index)
    .map((item) => item.embedding);
}

/** Câu trả lời dạng chữ cho một hội thoại, dùng ở Chat AI ngoài website. */
export async function generateReply({
  instructions,
  input,
  model = MODEL,
}: {
  instructions: string;
  input: { role: "user" | "assistant"; content: string }[];
  model?: string;
}): Promise<string> {
  const data = await call(
    "responses",
    { model, reasoning: { effort: "low" }, instructions, input, max_output_tokens: 1200 },
    "chat",
  );
  record(undefined, "chat", model, data?.usage);

  const text = (data?.output ?? [])
    .filter((item: { type: string }) => item.type === "message")
    .flatMap((item: { content: { type: string; text?: string }[] }) => item.content)
    .find((part: { type: string }) => part.type === "output_text")?.text;
  if (!text?.trim()) throw new Error("AI không trả về nội dung, vui lòng thử lại.");
  return text.trim();
}
