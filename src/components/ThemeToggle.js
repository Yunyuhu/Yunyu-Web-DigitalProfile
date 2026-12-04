"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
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

// 角度以頭貼正上方為 0 度、順時針為正。看得到的那顆停在左上；落下時順時針繞過頂端到右下，
// 另一顆從左下沿著左側升到左上，像一天從白晝走到黑夜
const UP = -45;
const SET = 135;
const RISE = -135;
const EASE = [0.45, 0, 0.25, 1];

// 頭貼圓周上的一顆太陽或月亮：--a 是它在圓周上的角度，--r 是離頭貼中心的距離（由外層決定）
function Body({ visible, animate, children, className }) {
  const reduceMotion = useReducedMotion();
  const target = visible
    ? { "--a": [`${RISE}deg`, `${UP}deg`], opacity: [0, 1, 1] }
    : { "--a": [`${UP}deg`, `${SET}deg`], opacity: [1, 1, 0] };
  const transition =
    animate && !reduceMotion
      ? { duration: 1.1, ease: EASE, opacity: { duration: 1.1, times: visible ? [0, 0.3, 1] : [0, 0.7, 1] } }
      : { duration: 0 };
  return (
    <motion.span
      aria-hidden="true"
      initial={false}
      animate={target}
      transition={transition}
      className={`pointer-events-none absolute left-1/2 top-1/2 -ml-3.5 -mt-3.5 flex size-7 items-center justify-center rounded-full ${className}`}
      style={{ transform: "rotate(var(--a)) translateY(calc(var(--r) * -1)) rotate(calc(var(--a) * -1))" }}
    >
      {children}
    </motion.span>
  );
}

// 晝夜切換：太陽和月亮貼在頭貼的圓周上。按下去時，現在這顆沿著頭貼的弧線從左上繞過頂端、往右下落下，
// 另一顆從左下升起停到左上；頭貼同時蓋上一層夜色（在 Sidebar）。系統開啟「減少動態效果」時直接切換。
// 放在頭貼外層的 relative 容器裡，大小跟頭貼一樣
export function ThemeOrbit() {
  const [theme, setTheme] = useState(null);
  const [animate, setAnimate] = useState(false); // 只有自己按的時候才播動畫；跟著系統變化時直接換

  // 主題要等到瀏覽器端才知道，先不畫；之後跟著 <html> 的 class 同步（系統切換、換頁進出 /resume）
  useEffect(() => {
    if (!THEME_READY && !inPreview()) return;
    const root = document.documentElement;
    const read = () => setTheme(root.classList.contains("dark") ? "dark" : "light");
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  if (!theme) return null;

  const night = theme === "dark";
  const next = night ? "light" : "dark";
  const toggle = () => {
    setAnimate(true);
    saveTheme(next);
    applyTheme(next);
    setTheme(next);
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 [--r:54px] short:[--r:40px]">
      {/* 半透明的空心圓：只留一圈細框，底下的頭貼與頁面透得出來。白天青綠、夜間淡青，同一套做法只是明暗對調 */}
      <Body visible={!night} animate={animate} className="bg-white/30 text-teal-700 ring-[1.5px] ring-teal-700/45 backdrop-blur-[2px]">
        <Sun className="h-4 w-4" strokeWidth={2} />
      </Body>
      <Body visible={night} animate={animate} className="bg-black/15 text-teal-100 ring-[1.5px] ring-teal-200/45 backdrop-blur-[2px]">
        <Moon className="h-4 w-4" strokeWidth={2} />
      </Body>
      {/* 可以點的範圍固定在左上那顆的位置 */}
      <button
        type="button"
        onClick={toggle}
        aria-label={night ? "切換成白天模式" : "切換成夜間模式"}
        title={night ? "白天模式" : "夜間模式"}
        className="pointer-events-auto absolute left-1/2 top-1/2 -ml-4 -mt-4 size-8 rounded-full"
        style={{ transform: `rotate(${UP}deg) translateY(calc(var(--r) * -1)) rotate(${-UP}deg)` }}
      />
    </div>
  );
}
