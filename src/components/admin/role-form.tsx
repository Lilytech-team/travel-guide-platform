"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { ALL_PERMISSIONS, PERMISSION_GROUPS } from "@/lib/auth/permission-catalog";
import { ADMIN_ROLE } from "@/lib/auth/permissions";
import { MAX_ROLE_DESCRIPTION, MAX_ROLE_NAME, type RoleInput, type RoleRow } from "@/lib/roles/types";
import { AdminButton, AdminHeader } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { Card, Checkbox, CheckboxBox, Field, fieldClass } from "./admin-ui";
import { PlannedBadge } from "./role-table";
import { askConfirm } from "./confirm-dialog";

async function errorOf(response: Response, fallback: string) {
  const body = await response.json().catch(() => null);
  return typeof body?.error === "string" ? body.error : fallback;
}

/** Tạo vai trò mới, hoặc sửa `role`. Quyền của Admin luôn đủ và không bỏ được. */
export function RoleForm({ role }: { role?: RoleRow }) {
  const t = useAdminT();
  const router = useRouter();
  const formId = useId();
  const editing = Boolean(role);
  const locked = role?.id === ADMIN_ROLE;
  const [granted, setGranted] = useState<string[]>(locked ? ALL_PERMISSIONS : (role?.permissions ?? []));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const toggle = (keys: string[], on: boolean) =>
    setGranted((prev) => (on ? [...new Set([...prev, ...keys])] : prev.filter((key) => !keys.includes(key))));

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const payload: RoleInput = {
      name: String(form.get("name") ?? "").trim(),
      description: String(form.get("description") ?? "").trim(),
      permissions: granted,
    };
    if (!payload.name) return setError(t("Hãy nhập tên vai trò."));

    setBusy(true);
    setError("");
    const response = await fetch(role ? `/api/admin/roles/${role.id}` : "/api/admin/roles", {
      method: role ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      setError(await errorOf(response, t("Không lưu được vai trò. Vui lòng thử lại.")));
      setBusy(false);
      return;
    }
    router.push("/admin/roles");
    router.refresh();
  };

  const onDelete = async () => {
    if (!role || busy) return;
    if (role.memberCount > 0) {
      setError(t("Còn {n} tài khoản đang mang vai trò này. Hãy đổi vai trò của họ trước khi xóa.", { n: role.memberCount }));
      return;
    }
    const title = t('Xóa vai trò "{name}"?', { name: t(role.name) });
    if (!(await askConfirm({ title, message: t("Thao tác này không thể hoàn tác."), confirmLabel: t("Xóa"), danger: true }))) return;
    setBusy(true);
    setError("");
    const response = await fetch(`/api/admin/roles/${role.id}`, { method: "DELETE" });
    if (!response.ok) {
      setError(await errorOf(response, t("Không xóa được vai trò. Vui lòng thử lại.")));
      setBusy(false);
      return;
    }
    router.push("/admin/roles");
    router.refresh();
  };

  return (
    <>
      <AdminHeader title={editing ? t("Chỉnh sửa vai trò") : t("Tạo vai trò mới")} backHref="/admin/roles">
        {editing && !locked && (
          <AdminButton
            variant="neutral"
            icon="/images/admin/trash-red.svg"
            disabled={busy}
            onClick={onDelete}
            className="border-[#d32f2f]! text-[#d32f2f]!"
          >
            {t("Xóa")}
          </AdminButton>
        )}
        <AdminButton
          type="submit"
          form={formId}
          disabled={busy}
          icon={editing ? "/images/admin/floppy.svg" : "/images/admin/plus.svg"}
        >
          {busy ? t("Đang lưu…") : editing ? t("Lưu lại") : t("Tạo")}
        </AdminButton>
      </AdminHeader>

      <form id={formId} onSubmit={onSubmit} className="mx-auto flex w-full max-w-[836px] flex-col gap-6 px-4 py-6">
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[#d32f2f]/30 bg-[#d32f2f]/8 px-4 py-2.5 text-sm text-[#d32f2f]"
          >
            {error}
          </p>
        )}

        <Card title={t("Thông tin chung")}>
          <Field label={t("Tên vai trò")} htmlFor="role-name">
            <input
              id="role-name"
              name="name"
              required
              maxLength={MAX_ROLE_NAME}
              defaultValue={role?.name}
              placeholder={t("Điền thông tin")}
              className={`${fieldClass} h-14`}
            />
          </Field>
          <Field label={t("Mô tả")} htmlFor="role-description">
            <input
              id="role-description"
              name="description"
              maxLength={MAX_ROLE_DESCRIPTION}
              defaultValue={role?.description}
              placeholder={t("Điền thông tin")}
              className={`${fieldClass} h-14`}
            />
          </Field>
        </Card>

        <section className="overflow-hidden rounded-2xl border border-black/12 bg-white font-roboto">
          <div className="flex flex-col gap-1 p-6">
            <h2 className="text-xl leading-[30px] font-medium text-black/90">{t("Quyền hạn")}</h2>
            {locked && (
              <p className="text-sm leading-5 text-black/60">
                {t("Admin luôn có mọi quyền, kể cả quản lý tài khoản và vai trò.")}
              </p>
            )}
          </div>
          {PERMISSION_GROUPS.map((group) => {
            const keys = group.items.map((item) => item.key as string);
            const count = keys.filter((key) => granted.includes(key)).length;
            return (
              <div key={group.code} role="group" aria-labelledby={`${formId}-${group.code}`}>
                <div className="flex items-center justify-between gap-4 bg-[#f2f2f2] px-4 py-3">
                  <h3 id={`${formId}-${group.code}`} className="text-sm leading-5 font-semibold text-black/90">
                    {group.code}. {t(group.title)}
                  </h3>
                  {!locked && (
                    <Checkbox
                      checked={count === keys.length}
                      indeterminate={count > 0 && count < keys.length}
                      onChange={(on) => toggle(keys, on)}
                      label={t("Chọn tất cả quyền {group}", { group: t(group.title) })}
                    />
                  )}
                </div>
                {group.items.map((item) => {
                  const checked = granted.includes(item.key);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      disabled={locked}
                      onClick={() => toggle([item.key], !checked)}
                      className="flex w-full items-center justify-between gap-4 border-b border-black/12 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-black/2 disabled:cursor-default disabled:hover:bg-transparent"
                    >
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="text-sm leading-5 font-semibold text-black/90">
                          {t(item.name)}
                          {"planned" in item && <PlannedBadge />}
                        </span>
                        <span className="text-sm leading-5 text-black/60">{t(item.description)}</span>
                      </span>
                      <span className={locked ? "opacity-50" : ""}>
                        <CheckboxBox checked={checked} />
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </section>
      </form>
    </>
  );
}
