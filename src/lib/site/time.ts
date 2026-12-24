import { getSiteContent } from "./store";

/** Múi giờ của website, sửa ở "Cấu hình chung". */
export const getTimeZone = async () => (await getSiteContent("general")).timeZone;

/** Hôm nay theo giờ website, dạng yyyy-mm-dd. */
export const siteToday = async () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: await getTimeZone() }).format(new Date());
