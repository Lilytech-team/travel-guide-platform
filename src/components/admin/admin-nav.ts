"use client";

import { usePathname } from "next/navigation";
import {
  hasPermission,
  type PermissionKey,
} from "@/lib/auth/permission-catalog";
import { ADMIN_ROLE } from "@/lib/auth/permissions";
import { useAdminT } from "./admin-locale";
import { useAdminUser } from "./admin-user";

/** `access`: quyền cần để thấy mục; "admin" chỉ vai trò admin. */
export type NavItem = {
  label: string;
  icon: string;
  href: string;
  access: PermissionKey | typeof ADMIN_ROLE;
};
/** `key`: tiêu đề tiếng Việt gốc, dùng để so khớp nhóm khi `title` đã được dịch. */
export type NavGroup = { key?: string; title: string; items: NavItem[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Tổng quan",
    items: [{ label: "Tổng quan", icon: "house", href: "/admin", access: "post.view" }],
  },
  {
    title: "Bài viết",
    items: [
      {
        label: "Quản lý bài viết",
        icon: "newspaper",
        href: "/admin/posts",
        access: "post.view",
      },
      {
        label: "Quản lý chuyên mục",
        icon: "newspaper-clipping",
        href: "/admin/post-categories",
        access: "post.view",
      },
      {
        label: "Bài viết nổi bật",
        icon: "list-checks",
        href: "/admin/featured-posts",
        access: "site.pages",
      },
      {
        label: "Internal link",
        icon: "link",
        href: "/admin/internal-links",
        access: "link.view",
      },
    ],
  },
  {
    title: "Hướng dẫn viên",
    items: [
      {
        label: "Hướng dẫn viên",
        icon: "identification-card",
        href: "/admin/guides",
        access: "site.pages",
      },
    ],
  },
  {
    title: "Khách hàng",
    items: [
      {
        label: "Yêu cầu tư vấn",
        icon: "envelope",
        href: "/admin/inquiries",
        access: "inquiry.view",
      },
      {
        label: "Hội thoại Chat AI",
        icon: "chats",
        href: "/admin/chat-ai",
        access: "chat.view",
      },
    ],
  },
  {
    title: "Chat AI",
    items: [
      {
        label: "Hướng dẫn Chat AI",
        icon: "info",
        href: "/admin/chat-ai/instructions",
        access: "chat.guide",
      },
    ],
  },
  {
    title: "Người dùng",
    items: [
      {
        label: "Quản lý bình luận",
        icon: "chat-dots",
        href: "/admin/comments",
        access: "comment.view",
      },
      {
        label: "Đăng ký nhận tin",
        icon: "envelope",
        href: "/admin/newsletter",
        access: "newsletter.view",
      },
      {
        label: "Quản lý người dùng và nhân sự",
        icon: "user",
        href: "/admin/users",
        access: ADMIN_ROLE,
      },
      {
        label: "Vai trò và quyền hạn",
        icon: "shield-check",
        href: "/admin/roles",
        access: ADMIN_ROLE,
      },
    ],
  },
  {
    title: "Cấu hình trang",
    items: [
      {
        label: "Cấu hình chung",
        icon: "gear",
        href: "/admin/site/general",
        access: "site.pages",
      },
      {
        label: "Thương hiệu và footer",
        icon: "identification-card",
        href: "/admin/site/footer",
        access: "site.pages",
      },
      {
        label: "Chỉnh sửa trang chủ",
        icon: "house",
        href: "/admin/site/home",
        access: "site.pages",
      },
      {
        label: "Chỉnh sửa trang bài viết",
        icon: "file-text",
        href: "/admin/site/blog",
        access: "site.pages",
      },
      {
        label: "Chỉnh sửa trang hướng dẫn viên",
        icon: "identification-card",
        href: "/admin/site/guides",
        access: "site.pages",
      },
      {
        label: "Chỉnh sửa liên hệ",
        icon: "phone",
        href: "/admin/site/contact",
        access: "site.pages",
      },
      {
        label: "Banner quảng cáo",
        icon: "fmt-image",
        href: "/admin/site/ads",
        access: "site.pages",
      },
      {
        label: "Menu đầu trang",
        icon: "list-checks",
        href: "/admin/site/headerNav",
        access: "site.pages",
      },
      {
        label: "Menu dưới cùng (mobile)",
        icon: "list-checks",
        href: "/admin/site/mobileNav",
        access: "site.pages",
      },
      {
        label: "Trang thông tin",
        icon: "files",
        href: "/admin/pages",
        access: "site.pages",
      },
      {
        label: "Chữ trên giao diện",
        icon: "file-text",
        href: "/admin/site/texts",
        access: "site.pages",
      },
      {
        label: "Vai trò của AI",
        icon: "chats",
        href: "/admin/site/ai",
        access: "site.pages",
      },
      {
        label: "Quản lý SEO",
        icon: "globe",
        href: "/admin/site/seo",
        access: "site.seo",
      },
      {
        label: "SEO từng trang",
        icon: "globe",
        href: "/admin/site/seo-pages",
        access: "site.seo",
      },
    ],
  },
];

/** Thanh điều hướng dưới trên mobile: mỗi tab gom một hoặc vài nhóm của sidebar. */
export const BOTTOM_TABS: { label: string; icon: string; groups: string[] }[] =
  [
    { label: "Tổng quan", icon: "house", groups: ["Tổng quan"] },
    { label: "Bài viết", icon: "newspaper", groups: ["Bài viết"] },
    { label: "Khách hàng", icon: "envelope", groups: ["Khách hàng"] },
    { label: "Người dùng", icon: "user", groups: ["Người dùng"] },
    { label: "Khác", icon: "", groups: ["Hướng dẫn viên", "Cấu hình trang", "Chat AI"] },
  ];

/** Trang con của một mục menu nhưng vẫn là trang danh sách (không phải trang chi tiết). */
const LIST_SUBPAGES = ["/admin/users/staff"];

/** Các nhóm menu vai trò hiện tại được thấy, kèm mục đang mở theo đường dẫn. */
export function useAdminNav() {
  const pathname = usePathname();
  const user = useAdminUser();
  const t = useAdminT();

  const allowed = ({ access }: NavItem) =>
    access === ADMIN_ROLE
      ? user?.role === ADMIN_ROLE
      : hasPermission(user?.permissions ?? [], access);
  const groups = NAV_GROUPS.map((group) => ({
    key: group.title,
    title: t(group.title),
    items: group.items.filter(allowed).map((item) => ({ ...item, label: t(item.label) })),
  })).filter((group) => group.items.length > 0);

  // Mục khớp dài nhất được chọn, để /admin/chat-ai/instructions không bật cả "Hội thoại"
  const activeHref = NAV_GROUPS.flatMap((group) => group.items)
    .map((item) => item.href)
    .filter((href) => pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];

  const activeGroup = groups.find((group) =>
    group.items.some((item) => item.href === activeHref),
  );
  // Trang tạo mới / chỉnh sửa có thanh tiêu đề và nút quay lại riêng, không cần menu mobile
  const isDetail = pathname !== activeHref && !LIST_SUBPAGES.includes(pathname);

  return { pathname, user, groups, activeHref, activeGroup, isDetail };
}
