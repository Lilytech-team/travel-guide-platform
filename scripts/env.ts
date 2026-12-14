import { existsSync } from "node:fs";
import { join } from "node:path";
import { loadEnvConfig } from "@next/env";

// Script chạy ngoài Next nên tự nạp `.env*` giống `next dev`/`next start`.
// Mọi script (và drizzle.config.ts) import file này đầu tiên, trước khi đọc `process.env`.
//
// Chọn bộ env: theo NODE_ENV nếu có; không thì máy có `.env.local` hoặc
// `.env.development` là máy dev, còn lại (server chỉ có `.env.production`)
// đọc env production. Nhờ vậy trên server chỉ cần `npm run db:migrate`.
const dir = process.cwd();
const dev = process.env.NODE_ENV
  ? process.env.NODE_ENV !== "production"
  : [".env.local", ".env.development"].some((file) => existsSync(join(dir, file)));

loadEnvConfig(dir, dev);
