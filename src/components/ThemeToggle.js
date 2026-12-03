"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { THEME_READY, applyTheme, inPreview, resolveTheme, saveTheme, storedTheme } from "@/lib/theme";

// 換頁時重新套用晝夜（進出 /resume 要切回淺色），沒選過的訪客跟著系統設定即時變化。放在 layout，不顯示任何東西
export function ThemeSync() {
  const pathname = usePathname();

  useEffect(() => {
    applyTheme(resolveTheme(pathname));
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (!storedTheme()) applyTheme(resolveTheme(pathname));
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [pathname]);

  return null;
}

// 側欄的太陽／月亮按鈕：顯示的是「按下去會切到哪一種」
export function ThemeToggle({ className = "" }) {
  const [theme, setTheme] = useState(null);

  // 主題要等到瀏覽器端才知道，先不畫按鈕，避免和伺服器的畫面對不上
  useEffect(() => {
    if (!THEME_READY && !inPreview()) return;
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  if (!theme) return null;

  const next = theme === "dark" ? "light" : "dark";
  const toggle = () => {
    saveTheme(next);
    applyTheme(next);
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={next === "dark" ? "切換成夜間模式" : "切換成白天模式"}
      title={next === "dark" ? "夜間模式" : "白天模式"}
      className={`flex h-10 w-10 items-center justify-center rounded-full bg-sheet-2 text-ink-2 transition-colors hover:bg-mark-soft hover:text-mark ${className}`}
    >
      {next === "dark" ? <Moon className="h-[18px] w-[18px]" strokeWidth={1.75} /> : <Sun className="h-[18px] w-[18px]" strokeWidth={1.75} />}
    </button>
  );
}
