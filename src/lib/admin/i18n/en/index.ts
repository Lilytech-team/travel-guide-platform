import ai from "./ai";
import api from "./api";
import common from "./common";
import content from "./content";
import guides from "./guides";
import messages from "./messages";
import nav from "./nav";
import people from "./people";
import posts from "./posts";

/*
 * Mỗi nhóm màn hình một file để sửa song song không đụng nhau.
 * Khoá trùng giữa các file thì file sau ghi đè file trước (menu đứng cuối).
 */
export const ADMIN_EN: Record<string, string> = {
  ...common,
  ...posts,
  ...ai,
  ...content,
  ...people,
  ...guides,
  ...api,
  ...messages,
  // Menu cuối cùng: nhãn menu là chỗ dễ thấy nhất nên thắng khi trùng khoá
  ...nav,
};
