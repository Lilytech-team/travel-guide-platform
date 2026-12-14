import { promises as fs } from "node:fs";
import path from "node:path";
import { AwsClient } from "aws4fetch";
import { UPLOAD_DIR } from "@/lib/uploads";

/*
 * Nơi lưu ảnh tải lên. Có đủ biến R2_* thì ghi vào bucket Cloudflare R2 và
 * phục vụ từ domain công khai của bucket; không có (máy dev mới clone) thì lưu
 * vào `.data/uploads`, để trang quản trị vẫn dùng được trước khi có bucket.
 */

type R2Config = {
  client: AwsClient;
  /** Endpoint S3 của bucket, không có "/" cuối. */
  endpoint: string;
  /** Domain công khai của bucket (custom domain hoặc r2.dev). */
  publicUrl: string;
};

/** Tiền tố key trong bucket, khớp với đường dẫn URL `/uploads/`. */
const PREFIX = "uploads";

let config: R2Config | null | undefined;

export function r2(): R2Config | null {
  if (config !== undefined) return config;
  const {
    R2_ACCOUNT_ID: accountId,
    R2_ACCESS_KEY_ID: accessKeyId,
    R2_SECRET_ACCESS_KEY: secretAccessKey,
    R2_BUCKET: bucket,
    R2_PUBLIC_URL: publicUrl,
  } = process.env;

  config =
    accountId && accessKeyId && secretAccessKey && bucket && publicUrl
      ? {
          client: new AwsClient({ accessKeyId, secretAccessKey, service: "s3", region: "auto" }),
          endpoint: `https://${accountId}.r2.cloudflarestorage.com/${bucket}`,
          publicUrl: publicUrl.replace(/\/+$/, ""),
        }
      : null;
  return config;
}

/** True khi `url` trỏ tới một file đã tải lên qua `saveUpload`. */
export function isUploadUrl(url: string) {
  return url.startsWith(publicUrl("")) && !url.includes("..");
}

/** Địa chỉ hiển thị của một file đã lưu. */
export function publicUrl(name: string) {
  const bucket = r2();
  return bucket ? `${bucket.publicUrl}/${PREFIX}/${name}` : `/${PREFIX}/${name}`;
}

/** True với URL trỏ tới ảnh do site này lưu (hoặc ảnh tĩnh trong /public). */
export function isStoredMediaUrl(url: string) {
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  const bucket = r2();
  return !!bucket && url.startsWith(`${bucket.publicUrl}/`);
}

/** Lưu một file với tên `name` và trả về URL công khai. */
export async function saveUpload(name: string, body: ArrayBuffer, contentType: string): Promise<string> {
  const bucket = r2();
  if (!bucket) {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name), Buffer.from(body));
    return publicUrl(name);
  }

  const key = `${PREFIX}/${name}`;
  const response = await bucket.client.fetch(`${bucket.endpoint}/${key}`, {
    method: "PUT",
    body,
    headers: {
      "Content-Type": contentType,
      // aws4fetch bọc body thành stream; R2 từ chối PUT dạng stream không có
      // độ dài (411 MissingContentLength).
      "Content-Length": String(body.byteLength),
      // Tên file ngẫu nhiên và không bao giờ ghi đè nên cache vĩnh viễn được.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
  if (!response.ok) {
    throw new Error(`R2 upload failed: ${response.status} ${await response.text()}`);
  }
  return `${bucket.publicUrl}/${key}`;
}
