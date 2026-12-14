import Image from "next/image";
import { AdminBackLink } from "./admin-locale";

type AdminHeaderProps = {
  title: string;
  /** Dòng mô tả ngắn dưới tiêu đề (ẩn trên mobile) */
  subtitle?: string;
  /** Có thì hiện nút quay lại bên trái tiêu đề; trên mobile các nút thao tác dời xuống thanh cố định ở đáy */
  backHref?: string;
  /** Nhãn cạnh tiêu đề (ví dụ trạng thái), luôn nằm trên thanh tiêu đề */
  badge?: React.ReactNode;
  /** Trên mobile, nút thao tác (thường là nút tạo mới) thành nút tròn nổi ở góc dưới */
  mobileFab?: boolean;
  children?: React.ReactNode;
};

const ACTIONS_DETAIL =
  "max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-30 max-lg:flex-wrap-reverse max-lg:gap-3 max-lg:border-t max-lg:border-[#e3e3e3] max-lg:bg-white max-lg:p-4 max-lg:pb-[max(1rem,env(safe-area-inset-bottom))] max-lg:[&>*]:h-11 max-lg:[&>*]:flex-1 max-lg:[&>*]:basis-[calc(33.333%-8px)] max-lg:[&>*:last-child]:basis-full";
const FAB_POSITION =
  "max-lg:fixed max-lg:right-4 max-lg:bottom-[calc(max(12px,env(safe-area-inset-bottom))+76px)] max-lg:z-30";
/** Nút tròn nổi: bỏ khoảng cách giữa icon và nhãn (nhãn chỉ còn cho trình đọc màn hình) để icon nằm chính giữa. */
const FAB_BUTTON =
  "max-lg:size-14 max-lg:gap-0 max-lg:rounded-full max-lg:p-0 max-lg:text-[0px] max-lg:shadow-[0_4px_12px_rgba(37,99,235,0.35)] max-lg:animate-fab-in max-lg:transition-transform max-lg:active:scale-90 max-lg:[&_img]:size-7";
const ACTIONS_FAB =
  `${FAB_POSITION} max-lg:flex-col max-lg:gap-3 max-lg:[&>*]:size-14 max-lg:[&>*]:gap-0 max-lg:[&>*]:rounded-full max-lg:[&>*]:p-0 max-lg:[&>*]:text-[0px] max-lg:[&>*]:shadow-[0_4px_12px_rgba(37,99,235,0.35)] max-lg:[&>*]:animate-fab-in max-lg:[&>*]:transition-transform max-lg:[&>*]:active:scale-90 max-lg:[&>*_img]:size-7`;

/** Một nút đặt ngoài AdminHeader nhưng trên mobile cũng thành nút tròn nổi (nhãn vẫn đọc được bằng trình đọc màn hình). */
export const mobileFabClass = `${FAB_POSITION} ${FAB_BUTTON}`;

export function AdminHeader({ title, subtitle, backHref, badge, mobileFab, children }: AdminHeaderProps) {
  const actions = backHref ? ACTIONS_DETAIL : mobileFab ? ACTIONS_FAB : "";
  return (
    <header
      className={`z-20 flex shrink-0 items-center justify-between gap-4 border-b border-[#e3e3e3] bg-[#f1f1f1]/95 px-4 py-3 backdrop-blur lg:sticky lg:top-14 lg:min-h-16 lg:border-b-0 lg:px-4 lg:pt-6 lg:pb-3 ${
        backHref ? "max-lg:sticky max-lg:top-0" : ""
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {backHref && (
          <AdminBackLink href={backHref} />
        )}
        <div className="min-w-0">
          <h1 className="truncate text-lg leading-7 font-bold tracking-[-0.01em] text-[#303030] lg:text-xl">
            {title}
          </h1>
          {subtitle && <p className="truncate text-[13px] leading-5 text-[#616161] max-lg:hidden">{subtitle}</p>}
        </div>
        {badge && <div className="ml-auto shrink-0 lg:ml-2">{badge}</div>}
      </div>
      {children && <div className={`flex shrink-0 items-center gap-2 ${actions}`}>{children}</div>}
    </header>
  );
}

type AdminButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: AdminButtonVariant;
  icon?: string;
};

type AdminButtonVariant = "primary" | "outline" | "neutral";

export function adminButtonClass(variant: AdminButtonVariant = "primary") {
  const base =
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] leading-5 font-semibold transition-[color,background-color,transform] enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 lg:h-8 [&_img]:size-4";
  // Nút chính đen, nút phụ trắng viền nổi như Shopify Polaris
  if (variant === "primary") return `${base} bg-[#303030] text-white shadow-btn-primary hover:bg-[#1a1a1a] [&_img]:brightness-0 [&_img]:invert`;
  return `${base} bg-white text-[#303030] shadow-btn hover:bg-[#f7f7f7] [&_img]:brightness-0 [&_img]:opacity-75`;
}

export function AdminButton({ variant = "primary", icon, children, className = "", type = "button", ...props }: AdminButtonProps) {
  return (
    <button type={type} className={`${adminButtonClass(variant)} ${className}`} {...props}>
      {icon && <Image src={icon} alt="" width={20} height={20} className="shrink-0" />}
      {children}
    </button>
  );
}
