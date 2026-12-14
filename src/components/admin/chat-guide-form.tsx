"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { MAX_CHAT_FALLBACK, MAX_CHAT_GUIDE, type ChatGuide } from "@/lib/chat/guide-types";
import { AdminButton, AdminHeader } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { Card, Field, fieldClass } from "./admin-ui";

/** Trang "Hướng dẫn" (Figma 9194:13525): nội dung AI dùng để trả lời khách. */
export function ChatGuideForm({ initial }: { initial: ChatGuide }) {
  const t = useAdminT();
  const router = useRouter();
  const formId = useId();
  const [values, setValues] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const set = (name: keyof ChatGuide, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setSaved(false);
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    if (!values.guide.trim()) return setError(t("Hãy nhập nội dung hướng dẫn."));
    if (!values.fallback.trim()) return setError(t("Hãy nhập câu trả lời khi ngoài phạm vi."));

    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/chat-guide", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }).catch(() => null);
    setBusy(false);
    if (!response?.ok) {
      const body = await response?.json().catch(() => null);
      setError(typeof body?.error === "string" ? body.error : t("Không lưu được thay đổi. Vui lòng thử lại."));
      return;
    }
    setSaved(true);
    router.refresh();
  };

  return (
    <>
      <AdminHeader
        title={t("Hướng dẫn")}
        subtitle={t(
          "AI trò chuyện tự nhiên, giải đáp về doanh nghiệp, sản phẩm, dịch vụ và kiến thức chuyên ngành. Câu hỏi ngoài phạm vi sẽ được từ chối lịch sự.",
        )}
      >
        <AdminButton type="submit" form={formId} disabled={busy} icon="/images/admin/floppy.svg">
          {busy ? t("Đang lưu…") : t("Lưu lại")}
        </AdminButton>
      </AdminHeader>

      <form
        id={formId}
        onSubmit={onSubmit}
        noValidate
        className="mx-auto flex w-full max-w-[836px] flex-col gap-6 px-4 py-6"
      >
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[#d32f2f]/30 bg-[#d32f2f]/8 px-4 py-2.5 text-sm text-[#d32f2f]"
          >
            {error}
          </p>
        )}
        {saved && (
          <p
            role="status"
            className="rounded-xl border border-[#2e7d32]/30 bg-[#2e7d32]/8 px-4 py-2.5 text-sm text-[#2e7d32]"
          >
            {t("Đã lưu. AI dùng hướng dẫn mới từ câu hỏi tiếp theo.")}
          </p>
        )}

        <Card title={t("Thông tin cho Chat AI")}>
          <Field
            label={t("Nội dung hướng dẫn")}
            htmlFor={`${formId}-guide`}
            required
            hint={t("Giới thiệu website, dịch vụ, cách tư vấn… AI chỉ dùng thông tin ở đây và các bài viết đã xuất bản.")}
          >
            <textarea
              id={`${formId}-guide`}
              value={values.guide}
              maxLength={MAX_CHAT_GUIDE}
              onChange={(e) => set("guide", e.target.value)}
              placeholder={t("Điền thông tin")}
              className={`${fieldClass} h-[600px] resize-y py-3.5`}
            />
          </Field>
          <Field
            label={t("Câu trả lời khi ngoài phạm vi")}
            htmlFor={`${formId}-fallback`}
            required
            hint={t("AI diễn đạt lại theo ý này khi khách hỏi chuyện không liên quan.")}
          >
            <textarea
              id={`${formId}-fallback`}
              value={values.fallback}
              maxLength={MAX_CHAT_FALLBACK}
              onChange={(e) => set("fallback", e.target.value)}
              placeholder={t("Điền thông tin")}
              className={`${fieldClass} h-auto min-h-[104px] resize-y py-3.5`}
            />
          </Field>
        </Card>
      </form>
    </>
  );
}
