"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, Linkedin, Github, Menu, X } from "lucide-react";
import AvatarImg from "@/../public/Avatar.jpg";
import SidebarNav from "@/components/SidebarNav";
import { ThemeOrbit } from "@/components/ThemeToggle";
import { EASTER_EGG_EVENT } from "@/components/EasterEgg";
import useSiteStats from "@/lib/useSiteStats";
import { openConsentSettings } from "@/lib/consent";
import { handwriting } from "@/lib/fonts";

// 滑過頭像時輪流冒出的小語，前兩句順便提示彩蛋
const FUN_FACTS = [
  "每頁標題旁藏著可以點的小記號",
  "連點我五下試試看",
  "可頌拯救世界",
  "INFJ，對奇妙浪漫的事特別有感",
  "愛踩點好吃地圖，偏愛鹹食和酒精",
  "最近在研究人與 AI 怎麼讀懂彼此",
  "拿過 TAICHI 2024 Best Demo",
];

// 社群連結：安靜的圓形按鈕，滑過只換底色與字色
const SOCIAL_LINK = "flex h-10 w-10 items-center justify-center rounded-full bg-sheet text-ink-2 ring-1 ring-line transition-colors hover:bg-sheet-2 hover:text-mark";

// 頭像、名字、簡介在各尺寸都上下排列；1024px 以下頁面選單收在右上角的 ☰ 按鈕裡
export default function Sidebar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const stats = useSiteStats();
  const pathname = usePathname();

  // 換頁後自動收起選單
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const [factIndex, setFactIndex] = useState(-1);
  const [showFact, setShowFact] = useState(false);
  const nextFact = () => {
    setFactIndex((i) => (i + 1) % FUN_FACTS.length);
    setShowFact(true);
  };

  // 兩秒內連點頭像五下，觸發彩蛋
  const avatarClicks = useRef([]);
  const countAvatarClick = () => {
    const now = Date.now();
    avatarClicks.current = [...avatarClicks.current.filter((t) => now - t < 2000), now];
    if (avatarClicks.current.length >= 5) {
      avatarClicks.current = [];
      window.dispatchEvent(new Event(EASTER_EGG_EVENT));
    }
  };

  // 履歷頁是獨立的一張紙，不顯示側欄
  if (pathname.startsWith("/resume")) return null;

  // 桌機：側欄和右側頁面一樣固定在視窗高度內；螢幕較矮時自動縮小（short），仍放不下才在側欄內捲動
  return (
    <div className="w-full lg:w-[320px] lg:min-w-[320px] lg:h-full lg:overflow-y-auto lg:[scrollbar-width:thin] rounded-2xl bg-sheet text-ink flex
    justify-start items-center flex-col p-5 sm:p-6 lg:p-8 lg:pt-[clamp(32px,9vh,80px)]">

      <div className="relative flex flex-col items-center w-full lg:w-auto">
        {/* 頭貼與晝夜切換：太陽／月亮貼在頭貼的圓周上 */}
        <div className="relative shrink-0">
        <Link
          href="/"
          className="relative block"
          onClick={countAvatarClick}
          onMouseEnter={nextFact}
          onMouseLeave={() => setShowFact(false)}
        >
          <AnimatePresence>
            {showFact && factIndex >= 0 && (
              <motion.span
                key={factIndex}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={`${handwriting.className} pointer-events-none absolute z-20 left-1/2 bottom-full mb-3 -translate-x-1/2 w-max whitespace-nowrap rounded-lg bg-sheet px-3 py-1.5 text-sm text-ink-2 ring-1 ring-line shadow-[0_8px_20px_-10px_rgba(19,78,74,0.35)]`}
              >
                {FUN_FACTS[factIndex]}
              </motion.span>
            )}
          </AnimatePresence>
          <div className="relative w-[100px] h-[100px] short:w-[72px] short:h-[72px] rounded-full overflow-hidden ring-1 ring-line cursor-pointer">
            <Image
              src={AvatarImg}
              alt="Avatar"
              className="w-full h-full object-cover"
            />
            {/* 夜色：切到夜間時頭貼慢慢蓋上一層深藍，像天黑了 */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#0b1d2e] opacity-0 mix-blend-multiply transition-opacity duration-1000 dark:opacity-45" />
          </div>
        </Link>
        <ThemeOrbit />
        </div>
        <div className="flex flex-col items-center">
          <h1 className="mt-3 font-semibold">胡芸毓 Yunyu Hu</h1>
          <p className="max-w-[380px] text-center text-xs leading-relaxed text-ink-2 mt-2 short:line-clamp-3">
          從資管出發、以人機互動研究為底，專注 AI 應用開發，也在團隊專案中擔任 PM，把需求一路做成能運作的系統。
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          aria-label={menuOpen ? "收起選單" : "開啟選單"}
          className="lg:hidden absolute right-0 top-0 w-10 h-10 rounded-full flex items-center justify-center bg-sheet-2 text-ink-2 hover:bg-mark-soft hover:text-mark transition-colors"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* 社群連結與累計訪客（訪客數抓到才顯示） */}
      <div className="mt-4 lg:my-5 short:my-3">
        <div className="flex gap-3 justify-center">
          <a href="mailto:unayunyuhu@gmail.com" aria-label="Email" className={SOCIAL_LINK}>
            <Mail className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </a>
          <a href="https://www.linkedin.com/in/芸毓-胡-27a576213/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={SOCIAL_LINK}>
            <Linkedin className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </a>
          <a href="https://github.com/Yunyuhu" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={SOCIAL_LINK}>
            <Github className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </a>
        </div>
        {stats?.visitors > 0 && (
          <p className="mt-2 text-center text-[11px] text-ink-3 tabular-nums">累計 {stats.visitors.toLocaleString("zh-TW")} 位訪客</p>
        )}
        {/* 隨時可以改變統計的同意：重新打開同意視窗 */}
        <div className="mt-1 flex justify-center">
          <button
            type="button"
            onClick={openConsentSettings}
            className="rounded px-2 py-1 text-[11px] text-ink-3 underline-offset-2 transition-colors hover:text-mark hover:underline"
          >
            Cookie 設定
          </button>
        </div>
      </div>

      {/* 頁面切換：窄螢幕以高度展開／收合，桌機一律展開 */}
      <div
        id="site-nav"
        className={`grid w-full transition-[grid-template-rows] duration-300 ease-out lg:grid-rows-[1fr] ${menuOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className={`overflow-hidden lg:overflow-visible transition-[visibility] duration-300 ${menuOpen ? "visible" : "invisible lg:visible"}`}>
          <div className="pt-4 lg:pt-0">
            <SidebarNav />
          </div>
        </div>
      </div>

    </div>
  );
}
