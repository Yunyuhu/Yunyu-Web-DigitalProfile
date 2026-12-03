"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, X } from "lucide-react";
import { handwriting } from "@/lib/fonts";

// 碎片收集彩蛋：關於我、興趣、專案、研究與活動四頁的標題旁各藏一個手寫星號，點了就收集；
// 收齊四個解鎖感謝訊息與聯絡方式。進度只存在訪客自己的瀏覽器，並送一筆 GA4 事件方便看有多少人在玩。
// 記號安靜地待在標題旁，不發光也不閃，靠側欄頭像的小語提示
const TOTAL = 4;
const STORAGE_KEY = "yunyu-fragments";
const COLLECT_EVENT = "yunyu:fragment";

// 便條：碎片進度與藍圖彩蛋共用的外觀
export const NOTE =
  "rounded-xl bg-sheet p-4 text-sm text-ink-2 ring-1 ring-line shadow-[0_16px_36px_-18px_rgba(19,78,74,0.45),0_2px_6px_rgba(19,78,74,0.08)]";

const readFound = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
};

const saveFound = (list) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // 無痕模式等無法寫入時，這次瀏覽仍可正常收集
  }
};

// 手寫星號：三筆稍微歪斜的線，像筆記邊上隨手畫的記號；收集過的會被圈起來、顏色變淡
function Asterisk({ found, className = "" }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeLinecap="round">
      <path d="M10.1 3.4 9.8 16.4M4.3 6.9l11.2 6.3M15.3 6.4 4.7 13.4" strokeWidth="1.9" />
      {found && <path d="M17.6 9.2c.4 4.3-3.4 8-7.9 7.8-4.4-.2-7.5-3.9-7.1-8 .4-4 4.1-6.8 8.3-6.4 2.4.3 4.4 1.5 5.5 3.3" strokeWidth="1.2" />}
    </svg>
  );
}

// 放在頁面標題旁的碎片
export function Fragment({ id }) {
  const [found, setFound] = useState(false);

  useEffect(() => {
    setFound(readFound().includes(id));
  }, [id]);

  const collect = () => {
    const before = readFound();
    const list = before.includes(id) ? before : [...before, id];
    saveFound(list);
    setFound(true);
    if (!before.includes(id)) window.gtag?.("event", "fragment_collect", { fragment_id: id, fragment_count: list.length });
    window.dispatchEvent(new CustomEvent(COLLECT_EVENT, { detail: { count: list.length, again: before.includes(id) } }));
  };

  return (
    <button
      type="button"
      onClick={collect}
      aria-label={found ? "已收集的碎片" : "收集藏在這裡的碎片"}
      title={found ? "已收集" : "這裡藏了一顆碎片"}
      className={`ml-2 inline-flex h-8 w-8 items-center justify-center rounded-md align-middle transition-[color,transform] active:scale-90 ${
        found ? "text-ink-3 hover:text-ink-2" : "text-teal-600 hover:text-teal-800 dark:text-teal-300 dark:hover:text-teal-200"
      }`}
    >
      <Asterisk found={found} className="h-5 w-5" />
    </button>
  );
}

// 收集進度提示與收齊後的解鎖便條，放在 layout 裡全站共用
export function FragmentProgress() {
  const [notice, setNotice] = useState(null); // { count, again }

  useEffect(() => {
    const onCollect = (e) => setNotice(e.detail);
    window.addEventListener(COLLECT_EVENT, onCollect);
    return () => window.removeEventListener(COLLECT_EVENT, onCollect);
  }, []);

  useEffect(() => {
    if (!notice || notice.count >= TOTAL) return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const complete = notice?.count >= TOTAL;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 sm:justify-end sm:px-6">
      <AnimatePresence>
        {notice && (
          <motion.div
            key={complete ? "complete" : "progress"}
            role="status"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-auto relative w-full max-w-xs ${NOTE}`}
          >
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="關閉"
              className="absolute right-2 top-2 rounded-md p-1 text-ink-3 transition-colors hover:bg-sheet-2 hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
            {/* 進度：四個手寫星號，收集到的上色 */}
            <div className="flex items-center gap-3">
              <p className={`${handwriting.className} text-lg text-ink`}>
                碎片 {Math.min(notice.count, TOTAL)}/{TOTAL}
              </p>
              <div className="flex gap-1">
                {Array.from({ length: TOTAL }, (_, i) => (
                  <Asterisk
                    key={i}
                    found={false}
                    className={`h-4 w-4 ${i < notice.count ? "text-teal-600 dark:text-teal-300" : "text-ink-3/40"}`}
                  />
                ))}
              </div>
            </div>
            {complete ? (
              <>
                <p className="mt-2 font-medium text-ink">四個都找到了</p>
                <p className="mt-1 leading-relaxed">謝謝你把整個作品集都逛完了。想聊聊合作，或聽我分享人機協作的研究嗎？</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href="mailto:unayunyuhu@gmail.com"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-teal-800 dark:bg-teal-300 dark:text-teal-950 dark:hover:bg-teal-200"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    寄信給我
                  </a>
                  <Link
                    href="/projects/coordination-intent-thesis"
                    onClick={() => setNotice(null)}
                    className="inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-medium text-mark ring-1 ring-line transition-colors hover:bg-sheet-2"
                  >
                    看碩士論文
                  </Link>
                </div>
              </>
            ) : (
              <p className="mt-2 leading-relaxed">
                {notice.again ? "這一個已經收集過了。" : "收集到一個碎片。"}
                其他頁面的標題旁還藏著 {TOTAL - notice.count} 個，去找找看。
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
