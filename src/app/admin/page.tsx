import Image from "next/image";
import Link from "next/link";
import { AdminHeader, adminButtonClass } from "@/components/admin/admin-header";
import { Badge, NoAccess } from "@/components/admin/admin-ui";
import { MaskIcon } from "@/components/mask-icon";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { getDashboardData } from "@/lib/admin/dashboard";
import { ADMIN_INTL_LOCALE, type AdminT } from "@/lib/admin/i18n";
import { getAdminLocale, getAdminT } from "@/lib/admin/i18n/server";
import { getTimeZone } from "@/lib/site/time";

/** Trang Tổng quan: số liệu chính và việc cần làm, kiểu trang Home của Shopify. */
export default async function AdminDashboardPage() {
  // Layout đã hiện form đăng nhập; kiểm tra lại để không đọc dữ liệu khi chưa đăng nhập
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "post.view")) return <NoAccess />;

  const [data, t, locale, timeZone] = await Promise.all([
    getDashboardData(),
    getAdminT(),
    getAdminLocale(),
    getTimeZone(),
  ]);
  const number = new Intl.NumberFormat(ADMIN_INTL_LOCALE[locale]);
  const date = new Intl.DateTimeFormat(ADMIN_INTL_LOCALE[locale], {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  const can = {
    comments: sessionCan(session, "comment.view"),
    inquiries: sessionCan(session, "inquiry.view"),
    chats: sessionCan(session, "chat.view"),
    newsletter: sessionCan(session, "newsletter.view"),
    create: sessionCan(session, "post.create"),
  };
  const totalPosts = Object.values(data.posts).reduce((sum, n) => sum + n, 0);
  const untranslated = data.posts.published - data.translated;

  const todos = [
    { show: data.posts.pending > 0, n: data.posts.pending, label: t("bài viết đang chờ duyệt"), href: "/admin/posts", tone: "attention" as const },
    { show: can.comments && data.pendingComments > 0, n: data.pendingComments, label: t("bình luận chờ duyệt"), href: "/admin/comments", tone: "attention" as const },
    { show: can.inquiries && data.openInquiries > 0, n: data.openInquiries, label: t("yêu cầu tư vấn chưa xử lý"), href: "/admin/inquiries", tone: "critical" as const },
    { show: can.chats && data.openChats > 0, n: data.openChats, label: t("hội thoại Chat AI chưa xử lý"), href: "/admin/chat-ai", tone: "info" as const },
    { show: untranslated > 0, n: untranslated, label: t("bài đã xuất bản chưa có bản tiếng Anh"), href: "/admin/posts", tone: "neutral" as const },
  ].filter((todo) => todo.show);

  return (
    <>
      <AdminHeader title={t("Tổng quan")} subtitle={t("Chào {name}, đây là tình hình website của bạn.", { name: session.user.name })}>
        <a href="/" target="_blank" rel="noreferrer" className={`${adminButtonClass("neutral")} max-lg:hidden`}>
          <Image src="/images/admin/globe.svg" alt="" width={16} height={16} />
          {t("Xem website")}
        </a>
        {can.create && (
          <Link href="/admin/posts/new" className={`${adminButtonClass()} max-lg:hidden`}>
            <Image src="/images/admin/plus.svg" alt="" width={16} height={16} />
            {t("Tạo bài viết")}
          </Link>
        )}
      </AdminHeader>

      <div className="flex flex-col gap-4 p-4 pb-28 lg:pb-4">
        <section className="grid grid-cols-2 overflow-hidden rounded-xl bg-white shadow-card lg:grid-cols-4">
          <Metric label={t("Lượt xem bài viết")} value={number.format(data.totalViews)} note={t("Tổng từ trước đến nay")} />
          <Metric
            label={t("Bài đã xuất bản")}
            value={number.format(data.posts.published)}
            note={t("{n} có bản tiếng Anh · {total} bài tất cả", { n: data.translated, total: totalPosts })}
          />
          {can.inquiries && (
            <Metric
              label={t("Yêu cầu tư vấn chưa xử lý")}
              value={number.format(data.openInquiries)}
              note={t("Khách đặt hướng dẫn viên")}
              href="/admin/inquiries"
            />
          )}
          {can.newsletter && (
            <Metric
              label={t("Đăng ký nhận tin")}
              value={number.format(data.subscribers)}
              note={t("+{n} trong 30 ngày", { n: data.subscribersLast30 })}
              href="/admin/newsletter"
            />
          )}
        </section>

        <section className="rounded-xl bg-white shadow-card">
          <h2 className="px-4 pt-4 pb-2 text-sm font-semibold">{t("Việc cần làm")}</h2>
          {todos.length === 0 ? (
            <p className="px-4 pb-4 text-[13px] text-[#616161]">{t("Mọi việc đã xong. Không có gì cần xử lý.")}</p>
          ) : (
            <ul className="pb-1.5">
              {todos.map((todo) => (
                <li key={todo.label}>
                  <Link href={todo.href} className="flex items-center gap-3 px-4 py-2.5 text-[13px] hover:bg-[#f7f7f7]">
                    <Badge tone={todo.tone}>{number.format(todo.n)}</Badge>
                    <span className="flex-1">{todo.label}</span>
                    <span aria-hidden="true" className="text-[#8a8a8a]">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="grid gap-4 xl:grid-cols-2 [&>*]:min-w-0">
          <section className="rounded-xl bg-white shadow-card">
            <div className="flex items-center justify-between px-4 pt-4 pb-2">
              <h2 className="text-sm font-semibold">{t("Bài viết xem nhiều nhất")}</h2>
              <Link href="/admin/posts" className="text-[13px] text-[#005bd3] hover:underline">
                {t("Xem tất cả")}
              </Link>
            </div>
            <ul className="divide-y divide-[#ebebeb] border-t border-[#ebebeb]">
              {data.topPosts.map((post, index) => (
                <li key={post.id}>
                  <Link href={`/admin/posts/${post.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#f7f7f7]">
                    <span className="w-4 text-xs font-medium text-[#8a8a8a]">{index + 1}</span>
                    {post.cover ? (
                      <Image
                        src={post.cover}
                        alt=""
                        width={48}
                        height={32}
                        unoptimized={!post.cover.startsWith("/images/")}
                        className="h-8 w-12 shrink-0 rounded-md object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
                      />
                    ) : (
                      <span className="h-8 w-12 shrink-0 rounded-md bg-[#f1f1f1]" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{post.title}</span>
                      <span className="block truncate text-xs text-[#616161]">{post.category || t("Chưa phân loại")}</span>
                    </span>
                    <span className="text-[13px] font-medium tabular-nums">{number.format(post.views)}</span>
                  </Link>
                </li>
              ))}
              {data.topPosts.length === 0 && <li className="px-4 py-3 text-[13px] text-[#616161]">{t("Chưa có bài viết")}</li>}
            </ul>
          </section>

          {can.inquiries && (
            <section className="rounded-xl bg-white shadow-card">
              <div className="flex items-center justify-between px-4 pt-4 pb-2">
                <h2 className="text-sm font-semibold">{t("Yêu cầu tư vấn mới nhất")}</h2>
                <Link href="/admin/inquiries" className="text-[13px] text-[#005bd3] hover:underline">
                  {t("Xem tất cả")}
                </Link>
              </div>
              <ul className="divide-y divide-[#ebebeb] border-t border-[#ebebeb]">
                {data.latestInquiries.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 px-4 py-2.5">
                    <MaskIcon src="/images/admin/envelope.svg" size={18} className="shrink-0 text-[#8a8a8a]" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{item.name}</span>
                      <span className="block truncate text-xs text-[#616161]">
                        {inquiryNote(item, t)} · {date.format(new Date(item.createdAt))}
                      </span>
                    </span>
                    {item.handled ? <Badge tone="success">{t("Đã xử lý")}</Badge> : <Badge tone="attention">{t("Mới")}</Badge>}
                  </li>
                ))}
                {data.latestInquiries.length === 0 && (
                  <li className="px-4 py-3 text-[13px] text-[#616161]">{t("Chưa có yêu cầu tư vấn")}</li>
                )}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

function inquiryNote(item: { travelDate: string; groupSize: string }, t: AdminT) {
  const parts = [item.travelDate && t("Đi {date}", { date: item.travelDate }), item.groupSize && (/^\d+$/.test(item.groupSize.trim()) ? t("{n} người", { n: item.groupSize.trim() }) : item.groupSize)];
  return parts.filter(Boolean).join(" · ") || t("Chưa ghi ngày đi");
}

function Metric({ label, value, note, href }: { label: string; value: string; note: string; href?: string }) {
  const body = (
    <>
      <p className="text-[13px] font-medium text-[#616161] underline decoration-[#cccccc] decoration-dotted underline-offset-4">{label}</p>
      <p className="mt-1 text-2xl leading-8 font-bold tracking-[-0.02em] tabular-nums">{value}</p>
      <p className="mt-0.5 truncate text-xs text-[#616161]">{note}</p>
    </>
  );
  const cell = "block min-w-0 border-[#ebebeb] p-4 [&:not(:last-child)]:border-r max-lg:[&:nth-child(2)]:border-r-0 max-lg:[&:nth-child(-n+2)]:border-b";
  return href ? (
    <Link href={href} className={`${cell} hover:bg-[#f7f7f7]`}>
      {body}
    </Link>
  ) : (
    <div className={cell}>{body}</div>
  );
}
