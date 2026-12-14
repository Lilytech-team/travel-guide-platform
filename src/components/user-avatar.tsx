/** Hai chữ cái đầu của tên, vd. "hoang anh" → "HA". */
export function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

type UserAvatarProps = {
  name: string;
  image?: string | null;
  /** Đường kính, px */
  size?: number;
  className?: string;
};

/** Ảnh đại diện tròn, chưa có ảnh thì hiện chữ cái đầu trên nền xanh. */
export function UserAvatar({ name, image, size = 40, className = "" }: UserAvatarProps) {
  if (image) {
    return (
      // Ảnh do người dùng tải lên (local hoặc R2): không qua bộ tối ưu ảnh
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt=""
        width={size}
        height={size}
        className={`shrink-0 rounded-full object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-700 ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.33) }}
    >
      {initialsOf(name)}
    </span>
  );
}
