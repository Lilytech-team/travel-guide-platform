"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { Select } from "@/components/ui/select";
import { addCost, formatCost, NO_COST } from "@/lib/ai/pricing";
import { MAX_ILLUSTRATIONS, type LinkSuggestion, type PostIdea } from "@/lib/posts/ai-types";
import { PREVIEW_PATH, PREVIEW_STORAGE_KEY, type PostPreview } from "@/lib/posts/preview";
import {
  MAX_REVIEW_NOTE,
  type Post,
  type PostInput,
  type PostContentBlock,
  type PostOption,
  type PostStatus,
} from "@/lib/posts/types";
import { toSlug } from "@/lib/slug";
import { AdminButton, AdminHeader } from "./admin-header";
import { Card, CheckboxBox, Field, fieldClass } from "./admin-ui";
import { useCan } from "./admin-user";
import { ImageUpload } from "./image-upload";
import { applyLinks, askAi, coverPrompt, generateAiImage, illustrate, suggestLinks, translatePost } from "./post-ai";
import { PostStatusBadge } from "./post-table";
import { PostEditor, withKeys, withoutKeys, type EditorBlock } from "./post-editor";
import { askConfirm, askText } from "./confirm-dialog";
import { useAdminIntlLocale, useAdminT } from "./admin-locale";
import { useAdminSite } from "./admin-site";

const textareaClass = `${fieldClass} h-[113px] resize-none py-2`;

const textButtonClass = "h-10 rounded-lg px-4 text-sm leading-5 transition-colors";

const messageOf = (e: unknown, fallback: string) => (e instanceof Error && e.message ? e.message : fallback);

const linkKey = (link: LinkSuggestion) => `${link.paragraph}:${link.slug}`;

const errorOf = async (response: Response | null, fallback: string) => {
  const result = await response?.json().catch(() => null);
  return typeof result?.error === "string" ? result.error : fallback;
};

/** Giá trị rỗng của ô chọn thành null. */
const idOf = (value: FormDataEntryValue | null) => (typeof value === "string" && value ? value : null);

const labelOf = (options: PostOption[], id: string | null) => options.find((option) => option.value === id)?.label;

/** Việc AI đang làm; mỗi lúc chỉ một việc để chi phí và nội dung không chồng lên nhau */
type Busy = "ideas" | "write" | "images" | "cover" | "links" | "translate" | null;

/** Ngôn ngữ đang soạn; bản tiếng Anh chỉ gồm chữ, còn ảnh bìa, chuyên mục… dùng chung */
type Lang = "en" | "sr";

/** Nhãn là khoá dịch, gọi `t(label)` khi hiển thị */
const LANG_OPTIONS: { value: Lang; label: string }[] = [
  { value: "en", label: "Tiếng Việt" },
  { value: "sr", label: "Tiếng Anh" },
];

const EMPTY_BODY: PostContentBlock[] = [{ type: "text", html: "" }];

/** Liên kết trong dòng gợi ý; chưa có trang đích thì chỉ trông như liên kết */
function HintLink({ href, children }: { href?: string; children: React.ReactNode }) {
  if (href)
    return (
      <Link href={href} className="text-[#005bd3] underline">
        {children}
      </Link>
    );
  return <span className="text-[#005bd3] underline">{children}</span>;
}

type OptionCardProps = {
  title: string;
  description: string;
  selected: boolean;
  onClick: () => void;
  /** Ô tick đầu thẻ khi chọn được nhiều */
  checkbox?: boolean;
};

/** Thẻ gợi ý của AI: tiêu đề in đậm, mô tả ngắn bên dưới */
function OptionCard({ title, description, selected, onClick, checkbox }: OptionCardProps) {
  return (
    <button
      type="button"
      role={checkbox ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onClick}
      className={`flex w-full items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
        selected ? "border-[#303030] bg-[#f1f1f1]" : "border-[#e3e3e3] bg-white hover:bg-[#f1f1f1]"
      }`}
    >
      {checkbox && <CheckboxBox checked={selected} />}
      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-sm leading-[22px] font-bold text-[#303030]">{title}</span>
        <span className="text-sm leading-5 text-[#616161]">{description}</span>
      </span>
    </button>
  );
}

type PostFormProps = ({ mode: "create"; initial?: undefined } | { mode: "edit"; initial: Post }) & {
  categories: PostOption[];
  /** Tài khoản quản trị, chọn làm tác giả, biên tập viên, quản trị nội dung */
  people: PostOption[];
  /** Tác giả mặc định khi tạo bài */
  currentUserId: string;
  canDelete: boolean;
};

/**
 * Form tạo và sửa bài viết. Viết bằng AI, vẽ ảnh và gợi ý internal link gọi API AI;
 * Lưu bản nháp, Xuất bản (hoặc Gửi duyệt khi không có quyền xuất bản), Duyệt/Từ chối,
 * Xóa gọi API bài viết rồi quay về danh sách; Xem trước mở tab /preview với nội dung đang soạn.
 */
export function PostForm({ mode, initial, categories, people, currentUserId, canDelete }: PostFormProps) {
  const t = useAdminT();
  const intlLocale = useAdminIntlLocale();
  const router = useRouter();
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const editing = mode === "edit";
  /** Trạng thái đang lưu lên, null khi không lưu */
  const [saving, setSaving] = useState<PostStatus | null>(null);
  const status = initial?.status ?? "draft";
  const published = status === "published";
  const canPublish = useCan("post.publish");
  const canApprove = useCan("post.approve") && status === "pending";
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [blocks, setBlocks] = useState<EditorBlock[]>(() => withKeys(initial?.content ?? [{ type: "text", html: "" }]));
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [cover, setCover] = useState<string | null>(initial?.cover ?? null);
  const [coverAlt, setCoverAlt] = useState(initial?.coverAlt ?? "");
  const [prompt, setPrompt] = useState(initial?.coverPrompt ?? "");
  const [uploading, setUploading] = useState(false);

  // Bản tiếng Anh
  const [lang, setLang] = useState<Lang>("en");
  const [enTitle, setEnTitle] = useState(initial?.sr?.title ?? "");
  const [enBlocks, setEnBlocks] = useState<EditorBlock[]>(() =>
    withKeys(initial?.sr?.content?.length ? initial.sr.content : EMPTY_BODY),
  );
  const [enExcerpt, setEnExcerpt] = useState(initial?.sr?.excerpt ?? "");
  const [enCoverAlt, setEnCoverAlt] = useState(initial?.sr?.coverAlt ?? "");
  const english = lang === "sr";
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Viết bằng AI
  const [busy, setBusy] = useState<Busy>(null);
  const [keyword, setKeyword] = useState("");
  const [ideas, setIdeas] = useState<PostIdea[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [imageCount, setImageCount] = useState("3");
  const [progress, setProgress] = useState("");
  const [drafted, setDrafted] = useState("");
  const [regenerating, setRegenerating] = useState<number | null>(null);

  // Internal link
  const [suggestions, setSuggestions] = useState<LinkSuggestion[] | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [linkNote, setLinkNote] = useState("");

  const site = useAdminSite();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: site.timeZone });
  const imageCountOptions = Array.from({ length: MAX_ILLUSTRATIONS + 1 }, (_, n) => ({
    value: String(n),
    label: n ? t("{n} ảnh", { n }) : t("Không tạo ảnh"),
  }));
  const slugPreview = toSlug(slug || title) || "…";

  /** Giá trị hiện tại của form, trừ trạng thái */
  const collect = (formElement: HTMLFormElement): Omit<PostInput, "status"> => {
    const form = new FormData(formElement);
    return {
      title,
      slug,
      categoryId: idOf(form.get("category")),
      publishedAt: String(form.get("publishedAt") || today),
      cover,
      coverAlt,
      coverPrompt: prompt,
      excerpt,
      content: withoutKeys(blocks),
      authorId: idOf(form.get("author")),
      editorId: idOf(form.get("editor")),
      moderatorId: idOf(form.get("moderator")),
      // Máy chủ bỏ phần trống; không dịch gì thì lưu null
      sr: { title: enTitle, excerpt: enExcerpt, coverAlt: enCoverAlt, content: withoutKeys(enBlocks) },
    };
  };

  /** Nút gửi form mang trạng thái; Enter trong ô nhập thì lưu như bản nháp */
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (uploading || saving) return;
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const value = submitter?.value;
    const next: PostStatus = value === "published" || value === "pending" ? value : "draft";
    const input: PostInput = { ...collect(e.currentTarget), status: next };
    setSaving(next);
    setError("");
    setNotice("");
    const response = await fetch(editing ? `/api/admin/posts/${initial.id}` : "/api/admin/posts", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    }).catch(() => null);
    if (!response?.ok) {
      setError(await errorOf(response, t("Không lưu được bài viết. Vui lòng thử lại.")));
      setSaving(null);
      return;
    }
    router.push("/admin/posts");
    router.refresh();
  };

  /** Duyệt (xuất bản) hoặc từ chối bài đang chờ; duyệt theo bản đã lưu, không kèm thay đổi trong form. */
  const review = async (approved: boolean) => {
    if (!editing || saving) return;
    let note = "";
    if (approved) {
      if (!(await askConfirm({ title: t("Duyệt và xuất bản bài viết?"), message: t("Bài sẽ hiển thị công khai trên website theo bản đã lưu."), confirmLabel: t("Xuất bản") }))) return;
    } else {
      note =
        (await askText({
          title: t("Từ chối bài viết?"),
          label: t("Lý do từ chối"),
          message: t("Tác giả sẽ thấy lý do này."),
          placeholder: t("Ví dụ: Thiếu nguồn tham khảo, cần bổ sung giá vé và giờ tàu…"),
          multiline: true,
          confirmLabel: t("Từ chối"),
          danger: true,
        })) ?? "";
      if (!note) return;
    }
    setSaving(approved ? "published" : "rejected");
    setError("");
    const response = await fetch(`/api/admin/posts/${initial.id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved, note: note.slice(0, MAX_REVIEW_NOTE) }),
    }).catch(() => null);
    if (!response?.ok) {
      setError(await errorOf(response, t("Không cập nhật được trạng thái. Vui lòng thử lại.")));
      setSaving(null);
      return;
    }
    router.push("/admin/posts");
    router.refresh();
  };

  const remove = async () => {
    if (!editing || saving || !(await askConfirm({ title: t("Xóa bài viết này?"), message: t("Thao tác này không thể hoàn tác."), confirmLabel: t("Xóa"), danger: true }))) return;
    setSaving("draft");
    setError("");
    const response = await fetch(`/api/admin/posts/${initial.id}`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) {
      setError(await errorOf(response, t("Không xóa được bài viết. Vui lòng thử lại.")));
      setSaving(null);
      return;
    }
    router.push("/admin/posts");
    router.refresh();
  };

  /** Ghi nội dung đang soạn để tab xem trước đọc; tab đã mở thì tự cập nhật */
  const preview = () => {
    if (!formRef.current) return;
    const input = collect(formRef.current);
    const post: PostPreview = {
      slug: toSlug(slug || title),
      title: title.trim() || t("(Chưa có tiêu đề)"),
      image: cover || site.defaultCover,
      coverAlt: coverAlt || title,
      category: input.categoryId ? { slug: "", name: labelOf(categories, input.categoryId) ?? "" } : null,
      date: input.publishedAt,
      updated: new Date().toISOString(),
      translated: false,
      author: labelOf(people, input.authorId) ?? site.name,
      reviewer: labelOf(people, input.editorId) ?? "",
      content: input.content,
    };
    try {
      localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(post));
    } catch {
      setError(t("Trình duyệt chặn lưu tạm nên không mở được bản xem trước."));
      return;
    }
    window.open(PREVIEW_PATH, PREVIEW_STORAGE_KEY);
  };

  const suggest = async () => {
    if (!keyword.trim() || busy) return;
    setBusy("ideas");
    setError("");
    setDrafted("");
    try {
      const data = await askAi<{ ideas: PostIdea[] }>({ action: "ideas", keyword }, t);
      setIdeas(data.ideas);
      setPicked(data.ideas.length ? 0 : null);
      // Slug lấy theo từ khoá (vd "lai-xuat-tha-noi-la-gi"), không theo tiêu đề AI sinh
      setSlug(toSlug(keyword));
    } catch (e) {
      setError(messageOf(e, t("AI đang bận, vui lòng thử lại.")));
    } finally {
      setBusy(null);
    }
  };

  const pick = (index: number) => {
    // Đổi hướng bài không đổi slug: slug theo từ khoá, không theo tiêu đề đã chọn
    setPicked(index);
    setDrafted("");
  };

  /** Viết bài, điền vào form, rồi vẽ ảnh bìa và ảnh minh hoạ cùng lúc */
  const draft = async () => {
    if (picked === null || busy) return;
    const idea = ideas[picked];
    setBusy("write");
    setError("");
    setDrafted("");
    try {
      const data = await askAi<{ excerpt: string; coverAlt: string; html: string }>({
        action: "write",
        keyword,
        title: idea.title,
        angle: idea.angle,
      }, t);
      let total = data.cost ?? NO_COST;
      setTitle(idea.title);
      // Giữ slug người dùng tự sửa; mặc định lấy theo từ khoá, không theo tiêu đề
      setSlug(toSlug(slug) || toSlug(keyword));
      setBlocks(withKeys([{ type: "text", html: data.html }]));
      setExcerpt(data.excerpt);
      setCoverAlt(data.coverAlt);

      // Chữ đã nằm trong form, ảnh có lỗi cũng không mất bài
      setBusy("images");
      setProgress(t("Đang tạo ảnh bìa… (khoảng 15 giây)"));
      const coverText = coverPrompt(idea.title, site.coverStyle);
      const count = Number(imageCount);
      const [coverResult, body] = await Promise.allSettled([
        generateAiImage(coverText, t),
        count ? illustrate(idea.title, keyword, data.html, count, setProgress, t) : Promise.resolve(null),
      ]);
      if (coverResult.status === "fulfilled") {
        setCover(coverResult.value.url);
        setPrompt(coverText);
        total = addCost(total, coverResult.value.cost);
      }
      const inserted = body.status === "fulfilled" && body.value ? body.value.inserted : 0;
      if (body.status === "fulfilled" && body.value) {
        setBlocks(withKeys(body.value.blocks));
        total = addCost(total, body.value.cost);
      }
      const problems = [coverResult, body]
        .filter((r): r is PromiseRejectedResult => r.status === "rejected")
        .map((r) => messageOf(r.reason, t("Không tạo được ảnh.")));
      if (problems.length) setError(problems.join(" "));
      setDrafted(
        t(
          "Đã điền bản nháp{cover}{images} vào form bên dưới. Kiểm tra lại rồi bấm Lưu bản nháp hoặc Xuất bản. Chi phí AI: {cost}, {tokens} token.",
          {
            cover: coverResult.status === "fulfilled" ? t(", ảnh bìa") : "",
            images: inserted ? t(" và {n} ảnh minh hoạ (có alt, chú thích)", { n: inserted }) : "",
            cost: formatCost(total),
            tokens: total.tokens.toLocaleString(intlLocale),
          },
        ),
      );
    } catch (e) {
      setError(messageOf(e, t("AI đang bận, vui lòng thử lại.")));
    } finally {
      setProgress("");
      setBusy(null);
    }
  };

  /** Vẽ ảnh bìa theo prompt, bỏ trống thì vẽ theo tiêu đề */
  const drawCover = async () => {
    const text = prompt.trim() || (title.trim() ? coverPrompt(title.trim(), site.coverStyle) : "");
    if (!text || busy) return;
    setBusy("cover");
    setError("");
    try {
      const { url, cost } = await generateAiImage(text, t);
      setCover(url);
      setPrompt(text);
      setNotice(t("Đã tạo ảnh bìa mới. Chi phí AI: {cost}.", { cost: formatCost(cost) }));
    } catch (e) {
      setError(messageOf(e, t("Không tạo được ảnh.")));
    } finally {
      setBusy(null);
    }
  };

  /** Dịch bản tiếng Anh (bản gốc) đang soạn sang tiếng Serbia, ghi đè bản tiếng Serbia */
  const translate = async () => {
    if (busy || !title.trim()) return;
    const hasEnglish =
      enTitle.trim() || enExcerpt.trim() || withoutKeys(enBlocks).some((b) => b.type !== "text" || b.html);
    if (hasEnglish && !(await askConfirm({ title: t("Ghi đè bản tiếng Anh?"), message: t("Bản tiếng Anh hiện tại sẽ được thay bằng bản dịch mới từ tiếng Việt."), confirmLabel: t("Dịch và ghi đè") }))) return;
    setBusy("translate");
    setError("");
    setNotice("");
    try {
      const result = await translatePost({ title, excerpt, coverAlt, content: withoutKeys(blocks) }, t);
      setEnTitle(result.title);
      setEnExcerpt(result.excerpt);
      setEnCoverAlt(result.coverAlt);
      setEnBlocks(withKeys(result.content.length ? result.content : EMPTY_BODY));
      setNotice(t("Đã dịch sang tiếng Anh. Kiểm tra lại rồi lưu bài. Chi phí AI: {cost}.", { cost: formatCost(result.cost) }));
    } catch (e) {
      setError(messageOf(e, t("Không dịch được bài viết.")));
    } finally {
      setBusy(null);
    }
  };

  /** Dịch ngược bản tiếng Serbia đang soạn thành bản gốc tiếng Anh, ghi đè bản gốc */
  const translateFromSerbian = async () => {
    if (busy || !enTitle.trim()) return;
    const hasBase = title.trim() || excerpt.trim() || withoutKeys(blocks).some((b) => b.type !== "text" || b.html);
    if (
      hasBase &&
      !(await askConfirm({
        title: t("Ghi đè bản tiếng Anh gốc?"),
        message: t("Tiêu đề, tóm tắt và nội dung tiếng Anh hiện tại sẽ được thay bằng bản dịch mới từ tiếng Serbia."),
        confirmLabel: t("Dịch và ghi đè"),
      }))
    )
      return;
    setBusy("translate");
    setError("");
    setNotice("");
    try {
      const result = await translatePost(
        { title: enTitle, excerpt: enExcerpt, coverAlt: enCoverAlt, content: withoutKeys(enBlocks) },
        t,
        "sr",
      );
      setTitle(result.title);
      setExcerpt(result.excerpt);
      setCoverAlt(result.coverAlt);
      // Bản tiếng Serbia chưa có thân bài thì giữ nguyên thân bài tiếng Anh
      if (result.content.some((b) => b.type !== "text" || b.html)) setBlocks(withKeys(result.content));
      setNotice(t("Đã dịch từ tiếng Serbia sang tiếng Anh. Kiểm tra lại rồi lưu bài. Chi phí AI: {cost}.", { cost: formatCost(result.cost) }));
    } catch (e) {
      setError(messageOf(e, t("Không dịch được bài viết.")));
    } finally {
      setBusy(null);
    }
  };

  const regenerate = async (key: number, imagePrompt: string) => {
    if (regenerating !== null) return;
    setRegenerating(key);
    setError("");
    try {
      const { url } = await generateAiImage(imagePrompt, t);
      // Khoá khối không trùng giữa hai bản nên chỉ trúng đúng khối, kể cả khi đã đổi ngôn ngữ
      const swap = (current: EditorBlock[]) =>
        current.map((block) => (block.key === key ? { ...block, src: url } : block));
      setBlocks(swap);
      setEnBlocks(swap);
    } catch (e) {
      setError(messageOf(e, t("Không tạo được ảnh.")));
    } finally {
      setRegenerating(null);
    }
  };

  const suggestInternalLinks = async () => {
    if (busy) return;
    setBusy("links");
    setError("");
    setLinkNote("");
    setSuggestions(null);
    try {
      const result = await suggestLinks({ slug: toSlug(slug || title), title, excerpt, keyword, blocks }, t);
      setSuggestions(result.suggestions);
      setChosen(result.suggestions.map(linkKey));
      setLinkNote(
        result.suggestions.length
          ? t("Chi phí AI: {cost}.", { cost: formatCost(result.cost) })
          : t("Chưa tìm thấy cụm từ hoặc bài đã đăng nào để gắn link."),
      );
    } catch (e) {
      setError(messageOf(e, t("Không gợi ý được link.")));
    } finally {
      setBusy(null);
    }
  };

  const applyInternalLinks = () => {
    if (!suggestions) return;
    const result = applyLinks(
      blocks,
      suggestions.filter((link) => chosen.includes(linkKey(link))),
    );
    setBlocks(result.blocks);
    setSuggestions(null);
    setChosen([]);
    setLinkNote(
      t("Đã gắn {applied} internal link vào bài{skipped}.", {
        applied: result.applied,
        skipped: result.skipped
          ? t(" ({n} link không gắn được vì cụm từ đã bị sửa hoặc nằm giữa chữ in đậm/nghiêng)", { n: result.skipped })
          : "",
      }),
    );
  };

  return (
    <>
      <AdminHeader title={editing ? t("Chỉnh sửa bài viết") : t("Tạo bài viết mới")} backHref="/admin/posts"
        badge={<PostStatusBadge status={status} />}
      >
        {editing && canDelete && (
          <AdminButton
            variant="neutral"
            icon="/images/admin/trash-red.svg"
            disabled={saving !== null}
            onClick={remove}
            className="text-[#8e0b21]!"
          >
            {t("Xóa")}
          </AdminButton>
        )}
        <AdminButton variant="neutral" disabled={uploading} onClick={preview}>
          {t("Xem trước")}
        </AdminButton>
        <AdminButton
          type="submit"
          form={formId}
          value="draft"
          variant="outline"
          disabled={uploading || saving !== null}
        >
          {saving === "draft"
            ? t("Đang lưu…")
            : published
              ? t("Chuyển về nháp")
              : status === "pending"
                ? t("Rút về nháp")
                : t("Lưu bản nháp")}
        </AdminButton>
        {canApprove ? (
          <>
            <AdminButton
              variant="neutral"
              disabled={uploading || saving !== null}
              onClick={() => review(false)}
              className="text-[#8e0b21]!"
            >
              {saving === "rejected" ? t("Đang lưu…") : t("Từ chối")}
            </AdminButton>
            <AdminButton disabled={uploading || saving !== null} onClick={() => review(true)}>
              {saving === "published" ? t("Đang duyệt…") : t("Duyệt và xuất bản")}
            </AdminButton>
          </>
        ) : canPublish || published ? (
          <AdminButton type="submit" form={formId} value="published" disabled={uploading || saving !== null}>
            {saving === "published" ? t("Đang xuất bản…") : published ? t("Cập nhật") : t("Xuất bản")}
          </AdminButton>
        ) : (
          <AdminButton type="submit" form={formId} value="pending" disabled={uploading || saving !== null}>
            {saving === "pending" ? t("Đang gửi…") : status === "pending" ? t("Cập nhật bản chờ duyệt") : t("Gửi duyệt")}
          </AdminButton>
        )}
      </AdminHeader>

      {status === "rejected" && initial?.reviewNote && (
        <p className="mx-4 mt-4 rounded-lg border border-[#e57373] bg-[#fee9e8] px-4 py-2.5 text-sm text-[#8e0b21]">
          <strong className="font-medium">{t("Bài bị từ chối:")}</strong> {initial.reviewNote}
          {!canPublish && ` ${t("Sửa lại rồi bấm “Gửi duyệt”.")}`}
        </p>
      )}
      {status === "pending" && !canApprove && (
        <p className="mx-4 mt-4 rounded-lg border border-[#ffb74d] bg-[#fff8ec] px-4 py-2.5 text-sm text-[#8a6116]">
          {t("Bài đang chờ người có quyền duyệt xem và xuất bản.")}
        </p>
      )}

      {(error || notice) && (
        <p
          role={error ? "alert" : "status"}
          className={`mx-4 mt-4 rounded-lg border px-4 py-2.5 text-sm ${
            error
              ? "border-[#c70a24]/30 bg-[#c70a24]/8 text-[#c70a24]"
              : "border-[#8a8a8a]/40 bg-[#f1f1f1] text-[#0058b0]"
          }`}
        >
          {error || notice}
        </p>
      )}

      <form
        ref={formRef}
        id={formId}
        onSubmit={onSubmit}
        className="grid grid-cols-1 items-start gap-4 p-4 xl:grid-cols-12"
      >
        <div className="flex min-w-0 flex-col gap-4 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white shadow-card px-4 py-3">
            <div role="radiogroup" aria-label={t("Ngôn ngữ nội dung")} className="flex rounded-lg bg-[#f1f1f1] p-1">
              {LANG_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={lang === option.value}
                  onClick={() => setLang(option.value)}
                  className={`h-8 rounded-lg px-4 text-sm leading-5 font-medium transition-colors ${
                    lang === option.value ? "bg-white text-[#005bd3] shadow-sm" : "text-[#616161] hover:text-[#303030]"
                  }`}
                >
                  {t(option.label)}
                </button>
              ))}
            </div>
            {english ? (
              <AdminButton variant="outline" disabled={busy !== null || !title.trim()} onClick={translate}>
                {busy === "translate" ? t("Đang dịch… (khoảng 30 giây)") : t("Dịch tự động từ tiếng Việt")}
              </AdminButton>
            ) : (
              <AdminButton
                variant="outline"
                disabled={busy !== null || !enTitle.trim()}
                title={enTitle.trim() ? undefined : t("Viết bản tiếng Serbia ở tab Srpski trước rồi bấm để dịch sang tiếng Anh.")}
                onClick={translateFromSerbian}
              >
                {busy === "translate" ? t("Đang dịch… (khoảng 30 giây)") : t("Dịch tự động từ tiếng Serbia")}
              </AdminButton>
            )}
          </div>

          {!editing && !english && (
            <Card
              dense
              title={t("Viết bằng AI")}
              subtitle={t("Nhập từ khoá, chọn một hướng bài rồi để AI viết bản nháp")}
              action={
                <span className="shrink-0 rounded-full bg-[#f1f1f1] px-2 py-0.5 text-xs leading-[17px] font-medium text-[#005bd3] uppercase">
                  GPT 6 - LUNA
                </span>
              }
            >
              <Field label={t("Tiêu đề")} htmlFor="post-ai-keyword">
                <div className="flex gap-2">
                  <input
                    id="post-ai-keyword"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter") return;
                      e.preventDefault();
                      suggest();
                    }}
                    placeholder={t("Nhập từ khoá")}
                    className={`${fieldClass} min-w-0 flex-1`}
                  />
                  <AdminButton variant="outline" disabled={!keyword.trim() || busy !== null} onClick={suggest}>
                    {busy === "ideas" ? t("Đang gợi ý…") : ideas.length ? t("Gợi ý lại") : t("Gợi ý tiêu đề")}
                  </AdminButton>
                </div>
              </Field>

              {ideas.length > 0 && (
                <>
                  <div role="radiogroup" aria-label={t("Tiêu đề gợi ý")} className="flex flex-col gap-2">
                    {ideas.map((item, i) => (
                      <OptionCard
                        key={i}
                        title={item.title}
                        description={item.angle}
                        selected={picked === i}
                        onClick={() => pick(i)}
                      />
                    ))}
                  </div>

                  {picked !== null && (
                    <>
                      <Field
                        label={t("Đường dẫn (slug)")}
                        htmlFor="post-ai-slug"
                        hint={t("Địa chỉ bài viết: {path}", { path: `/blog/${slugPreview}` })}
                      >
                        <input
                          id="post-ai-slug"
                          value={slug}
                          onChange={(e) => {
                            setSlug(e.target.value);
                            setDrafted("");
                          }}
                          className={fieldClass}
                        />
                      </Field>
                      <Field
                        label={t("Số ảnh minh hoạ trong bài")}
                        hint={t("AI vẽ ảnh cho từng mục kèm alt và chú thích chuẩn SEO. Ảnh bìa luôn được tạo cùng lúc với bài.")}
                      >
                        <Select
                          name="aiImageCount"
                          options={imageCountOptions}
                          defaultValue={imageCount}
                          onChange={setImageCount}
                          size="field"
                        />
                      </Field>
                      <div className="flex flex-col items-end gap-2">
                        <AdminButton disabled={busy !== null} onClick={draft}>
                          {busy === "write"
                            ? t("AI đang viết bài… (khoảng 30 giây)")
                            : busy === "images"
                              ? progress || t("Đang tạo ảnh…")
                              : t("Tạo bài bằng AI")}
                        </AdminButton>
                        {drafted && <p className="text-right text-xs leading-[17px] text-[#616161]">{drafted}</p>}
                      </div>
                    </>
                  )}
                </>
              )}
            </Card>
          )}

          <Card dense title={t("Nội dung")} subtitle={t("Tiêu đề và phần thân bài")}>
            {english ? (
              <Field label={t("Tiêu đề tiếng Anh")} htmlFor="post-title-en">
                <input
                  id="post-title-en"
                  value={enTitle}
                  maxLength={300}
                  onChange={(e) => setEnTitle(e.target.value)}
                  placeholder={title || t("Điền thông tin")}
                  className={fieldClass}
                />
              </Field>
            ) : (
              <Field label={t("Tiêu đề")} htmlFor="post-title" required>
                <input
                  id="post-title"
                  name="title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t("Điền thông tin")}
                  className={fieldClass}
                />
              </Field>
            )}
            <div className="flex flex-col gap-2">
              <span className="text-base leading-6 font-bold text-[#303030]">
                {english ? t("Nội dung tiếng Anh") : t("Nội dung bài viết")}
              </span>
              {/* key: đổi ngôn ngữ thì dựng lại ô soạn vì đoạn văn tự giữ HTML ban đầu */}
              <PostEditor
                key={lang}
                blocks={english ? enBlocks : blocks}
                onChange={english ? setEnBlocks : setBlocks}
                onUploading={setUploading}
                onRegenerate={regenerate}
                regenerating={regenerating}
                placeholder={english ? t("Bỏ trống để hiện nội dung tiếng Việt") : t("Viết nội dung bài")}
              />
            </div>

            <div className={`flex flex-col gap-4 rounded-xl shadow-card p-4 ${english ? "hidden" : ""}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h3 className="text-base leading-6 font-bold text-[#303030]">{t("Internal link")}</h3>
                  <p className="text-sm leading-5 text-[#616161]">
                    {t("AI tìm bài đã đăng liên quan và gắn link vào đúng cụm từ trong bài")}
                  </p>
                </div>
                <AdminButton variant="outline" disabled={busy !== null || !title.trim()} onClick={suggestInternalLinks}>
                  {busy === "links" ? t("Đang tìm bài liên quan…") : t("Gợi ý Internal link")}
                </AdminButton>
              </div>
              {suggestions && suggestions.length > 0 && (
                <>
                  <div role="group" aria-label={t("Link gợi ý")} className="flex flex-col gap-2">
                    {suggestions.map((link) => {
                      const key = linkKey(link);
                      const selected = chosen.includes(key);
                      return (
                        <OptionCard
                          key={key}
                          checkbox
                          title={`“${link.anchor}” → ${link.title}`}
                          description={`${link.reason} ${t("(độ liên quan {score}%)", { score: Math.round(link.score * 100) })}`}
                          selected={selected}
                          onClick={() => setChosen(selected ? chosen.filter((item) => item !== key) : [...chosen, key])}
                        />
                      );
                    })}
                  </div>
                  <div className="flex justify-end gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setSuggestions(null);
                        setChosen([]);
                        setLinkNote("");
                      }}
                      className={`${textButtonClass} text-[#303030] hover:bg-[#f1f1f1]`}
                    >
                      {t("Bỏ qua")}
                    </button>
                    <AdminButton disabled={chosen.length === 0} onClick={applyInternalLinks}>
                      {t("Áp dụng {n} link", { n: chosen.length })}
                    </AdminButton>
                  </div>
                </>
              )}
              {linkNote && <p className="text-sm leading-5 text-[#616161]">{linkNote}</p>}
            </div>
          </Card>

          <Card dense title={t("Tóm tắt")} subtitle={t("Hiện trên thẻ bài viết và kết quả tìm kiếm")}>
            <div className="flex flex-col gap-2">
              {english ? (
                <textarea
                  aria-label={t("Tóm tắt tiếng Anh")}
                  value={enExcerpt}
                  maxLength={1000}
                  onChange={(e) => setEnExcerpt(e.target.value)}
                  placeholder={excerpt || t("Điền thông tin")}
                  className={textareaClass}
                />
              ) : (
                <textarea
                  name="excerpt"
                  aria-label={t("Tóm tắt")}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder={t("Điền thông tin")}
                  className={textareaClass}
                />
              )}
              <p className="text-sm leading-5 text-[#616161]">{t("Bỏ trống sẽ tự lấy những dòng đầu của bài.")}</p>
            </div>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-4 xl:col-span-4">
          <Card dense title={t("Thông tin xuất bản")}>
            <Field
              label={t("Chuyên mục của bài")}
              hint={
                <>
                  {t("Thêm hoặc đổi tên ở trang")}{" "}
                  <HintLink href="/admin/post-categories">{t("Quản lý chuyên mục")}</HintLink>
                </>
              }
            >
              <Select
                name="category"
                options={categories}
                defaultValue={initial?.categoryId ?? undefined}
                placeholder={t("Chọn chuyên mục")}
                size="field"
              />
            </Field>
            <Field label={t("Ngày đăng")} htmlFor="post-date">
              <div className="relative">
                <input
                  id="post-date"
                  name="publishedAt"
                  type="date"
                  defaultValue={initial?.publishedAt ?? today}
                  className={`${fieldClass} pr-12 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:size-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0`}
                />
                <Image
                  src="/images/admin/calendar.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2"
                />
              </div>
            </Field>
            <Field
              label={t("Đường dẫn")}
              htmlFor="post-slug"
              hint={t("Bỏ trống để lấy theo tiêu đề. Địa chỉ bài viết: {path}", { path: `/blog/${slugPreview}` })}
            >
              <input
                id="post-slug"
                name="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder={toSlug(title) || t("Điền thông tin")}
                className={fieldClass}
              />
            </Field>
          </Card>

          <Card dense title={t("Ảnh bìa")} subtitle={t("Dùng cho thẻ bài viết và khi chia sẻ")}>
            <ImageUpload
              value={cover}
              onChange={setCover}
              onUploading={setUploading}
              onError={setError}
              alt={coverAlt || t("Ảnh bìa bài viết")}
              className="h-[212px] p-6"
            />
            {english ? (
              <Field label={t("Mô tả ảnh tiếng Anh (alt)")} htmlFor="post-cover-alt-en">
                <input
                  id="post-cover-alt-en"
                  value={enCoverAlt}
                  maxLength={300}
                  onChange={(e) => setEnCoverAlt(e.target.value)}
                  placeholder={coverAlt || t("Điền thông tin")}
                  className={fieldClass}
                />
              </Field>
            ) : (
              <Field label={t("Mô tả ảnh (alt, cho SEO)")} htmlFor="post-cover-alt">
                <input
                  id="post-cover-alt"
                  name="coverAlt"
                  value={coverAlt}
                  onChange={(e) => setCoverAlt(e.target.value)}
                  placeholder={t("Điền thông tin")}
                  className={fieldClass}
                />
              </Field>
            )}
            <Field label={t("Prompt tạo ảnh bìa")} htmlFor="post-cover-prompt">
              <textarea
                id="post-cover-prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t("VD: hồ Baikal đóng băng lúc bình minh, một người đi bộ trên mặt băng xanh, ánh sáng vàng dịu nhẹ")}
                className={textareaClass}
              />
            </Field>
            <button
              type="button"
              disabled={busy !== null || (!prompt.trim() && !title.trim())}
              onClick={drawCover}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#e3e3e3] font-roboto text-sm leading-5 font-medium text-[#303030] transition-colors hover:bg-[#f1f1f1] disabled:cursor-not-allowed disabled:bg-[#f1f1f1] disabled:text-[#8a8a8a] [&:disabled>img]:opacity-100 [&:not(:disabled)>img]:brightness-0"
            >
              <Image src="/images/admin/file-plus.svg" alt="" width={20} height={20} />
              {busy === "cover" ? t("Đang tạo ảnh bìa… (khoảng 15 giây)") : cover ? t("Tạo lại ảnh bìa") : t("Tạo ảnh bìa")}
            </button>
          </Card>

          <Card dense title={t("Tác giả & biên tập")} subtitle={t("Hiện dưới tiêu đề bài viết")}>
            <Field label={t("Tác giả")}>
              <Select
                name="author"
                options={people}
                defaultValue={(editing ? initial.authorId : currentUserId) ?? undefined}
                placeholder={t("Chọn tác giả")}
                size="field"
              />
            </Field>
            <Field label={t("Biên tập viên")}>
              <Select
                name="editor"
                options={people}
                defaultValue={initial?.editorId ?? undefined}
                placeholder={t("Chọn biên tập viên")}
                size="field"
              />
            </Field>
            <Field label={t("Quản trị nội dung")} hint={t("Danh sách lấy từ các tài khoản quản trị.")}>
              <Select
                name="moderator"
                options={people}
                defaultValue={initial?.moderatorId ?? undefined}
                placeholder={t("Chọn quản trị nội dung")}
                size="field"
              />
            </Field>
          </Card>
        </div>
      </form>
    </>
  );
}
