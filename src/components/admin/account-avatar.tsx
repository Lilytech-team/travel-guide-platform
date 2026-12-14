import Image from "next/image";

const COLORS = ["#dbeafe", "#dcfce7", "#fef3c7", "#fce7f3", "#e0e7ff", "#ccfbf1"];

/** Ảnh đại diện; chưa có ảnh thì hiện chữ cái đầu trên nền màu cố định theo tên. */
export function AccountAvatar({ name, image, size = 40 }: { name: string; image: string | null; size?: number }) {
  if (image) {
    return (
      <Image
        src={image}
        alt=""
        width={size}
        height={size}
        unoptimized
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  const words = name.trim().split(/\s+/);
  const initials = (words.length > 1 ? words[0][0] + words[words.length - 1][0] : name.slice(0, 2)).toUpperCase();
  const color = COLORS[[...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % COLORS.length];
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-full font-roboto text-sm font-medium text-black/70"
      style={{ width: size, height: size, backgroundColor: color }}
    >
      {initials}
    </span>
  );
}
