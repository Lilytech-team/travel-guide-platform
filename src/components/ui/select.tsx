"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type SelectOption = {
  value: string;
  label: string;
};

type SelectProps = {
  name: string;
  options: SelectOption[];
  placeholder?: string;
  defaultValue?: string;
  required?: boolean;
  onChange?: (value: string) => void;
  size?: keyof typeof SIZES;
  /** Nhãn đứng trước giá trị, vd. "Sắp xếp:" */
  prefix?: string;
};

const PANEL_MAX_HEIGHT = 240;
const PANEL_GAP = 4;

type PanelPosition = { left: number; width: number; top?: number; bottom?: number };

const SIZES = {
  md: { trigger: "font-roboto py-4 px-3.5 text-base leading-6 border-black/23", value: "text-black/90", icon: 24, option: "text-base leading-6" },
  sm: { trigger: "font-roboto py-2.5 px-3 text-sm leading-5 border-black/12", value: "text-black/73", icon: 20, option: "text-sm leading-5" },
  lg: { trigger: "py-3 pr-3 pl-4 text-base leading-6 border-black/12", value: "text-black/90", icon: 24, option: "text-base leading-6" },
  // Trang quản trị: ô chọn trong form và nút lọc trên thanh công cụ
  field: { trigger: "py-2 px-3.5 text-base leading-6 border-black/23", value: "text-black/90", icon: 24, option: "text-base leading-6" },
  filter: { trigger: "py-2.5 pr-2 pl-4 text-sm leading-5 font-medium border-black/23", value: "text-black/90", icon: 20, option: "text-sm leading-5" },
};

export function Select({ name, options, placeholder, defaultValue = "", required, onChange, size = "md", prefix }: SelectProps) {
  const styles = SIZES[size];
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(defaultValue);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [position, setPosition] = useState<PanelPosition | null>(null);

  const selected = options.find((option) => option.value === value);

  const updatePosition = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const spaceBelow = window.innerHeight - rect.bottom;
    // Không đủ chỗ phía dưới thì mở lên trên
    const openUp = spaceBelow < PANEL_MAX_HEIGHT + PANEL_GAP && rect.top > spaceBelow;
    setPosition({
      left: rect.left,
      width: rect.width,
      ...(openUp
        ? { bottom: window.innerHeight - rect.top + PANEL_GAP }
        : { top: rect.bottom + PANEL_GAP }),
    });
  }, []);

  const openPanel = () => {
    setActiveIndex(Math.max(0, options.findIndex((option) => option.value === value)));
    updatePosition();
    setOpen(true);
  };

  const closePanel = (focusTrigger = true) => {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  };

  const choose = (option: SelectOption) => {
    setValue(option.value);
    onChange?.(option.value);
    closePanel();
  };

  useLayoutEffect(() => {
    if (!open) return;
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!triggerRef.current?.contains(target) && !panelRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    panelRef.current?.children[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openPanel();
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((i) => Math.min(options.length - 1, i + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
        break;
      case "Home":
        e.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        e.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (options[activeIndex]) choose(options[activeIndex]);
        break;
      case "Escape":
        // Chặn để Escape chỉ đóng dropdown, không đóng modal chứa nó
        e.preventDefault();
        e.stopPropagation();
        closePanel();
        break;
      case "Tab":
        closePanel(false);
        break;
    }
  };

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        aria-activedescendant={open && activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined}
        onClick={() => (open ? closePanel() : openPanel())}
        onKeyDown={onKeyDown}
        className={`flex w-full items-center gap-2 rounded-xl border bg-white text-left outline-none transition-colors ${styles.trigger} ${
          open ? "!border-blue-600" : "hover:border-black/60 focus-visible:border-blue-600"
        }`}
      >
        <span className={`flex-1 truncate ${selected ? styles.value : "text-black/60"}`}>
          {prefix && <span className="text-black/60">{prefix} </span>}
          {selected?.label ?? placeholder}
        </span>
        <Image
          src="/images/icon-caret-down.svg"
          alt=""
          width={styles.icon}
          height={styles.icon}
          className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* Input ẩn để form nhận giá trị và trình duyệt kiểm tra required */}
      <input
        tabIndex={-1}
        aria-hidden="true"
        name={name}
        value={value}
        required={required}
        onChange={() => {}}
        onFocus={() => triggerRef.current?.focus()}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0"
      />

      {open &&
        position &&
        createPortal(
          <ul
            ref={panelRef}
            id={`${id}-listbox`}
            role="listbox"
            style={{ ...position, maxHeight: PANEL_MAX_HEIGHT }}
            className="fixed z-[110] overflow-y-auto rounded-xl border border-black/12 bg-white p-1 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              return (
                <li
                  key={option.value}
                  id={`${id}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  onPointerEnter={() => setActiveIndex(index)}
                  onClick={() => choose(option)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2.5 font-roboto ${styles.option} ${
                    index === activeIndex ? "bg-blue-50" : ""
                  } ${isSelected ? "font-medium text-blue-600" : "text-black/90"}`}
                >
                  {option.label}
                  {isSelected && (
                    <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </div>
  );
}
