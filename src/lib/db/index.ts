import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/*
 * Mỗi tiến trình một pool. `next dev` nạp lại module sau mỗi lần sửa code nên
 * pool được giữ trên `globalThis` — nếu không, mỗi lần reload lại mở thêm kết
 * nối cho tới khi Postgres từ chối.
 */
const globalForDb = globalThis as unknown as { toplistPool?: Pool };

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Chưa cấu hình DATABASE_URL — không thể kết nối cơ sở dữ liệu.");
  }
  // Lúc build, các worker prerender chạy song song và mỗi worker có pool riêng:
  // hạ DB_POOL_MAX khi database giới hạn số kết nối.
  // connectionTimeoutMillis: DB sai host/bị firewall chặn thì báo lỗi sau 10s thay vì treo build.
  // Thời gian này tính cả lúc chờ lấy kết nối trong pool: build qua SSH tunnel với
  // DB_POOL_MAX=1 thì truy vấn xếp hàng lâu, nên deploy đặt DB_CONNECT_TIMEOUT_MS cao hơn.
  return new Pool({
    connectionString,
    max: Number(process.env.DB_POOL_MAX) || 10,
    connectionTimeoutMillis: Number(process.env.DB_CONNECT_TIMEOUT_MS) || 10_000,
  });
}

const pool = globalForDb.toplistPool ?? createPool();
if (process.env.NODE_ENV !== "production") globalForDb.toplistPool = pool;

export const db = drizzle(pool, { schema });
export { pool, schema };
