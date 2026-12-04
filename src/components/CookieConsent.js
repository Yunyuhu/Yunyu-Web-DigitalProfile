"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { OPEN_EVENT, openConsentSettings, readConsent, saveConsent } from "@/lib/consent";

// 兩個選項用同一種樣式、同樣大小，不用顏色或大小把人推向任何一邊
const CHOICE =
  "rounded-lg px-3 py-2 text-sm font-medium text-ink ring-1 ring-line transition-colors hover:bg-sheet-2 dark:ring-white/15 dark:hover:bg-white/5";

// 統計告知視窗：第一次來、還沒選過時，出現在右下角（手機在底部），不擋住內容，也不搶鍵盤焦點。
// 預設照常統計；按「不同意」就停止並刪掉統計 cookie，按「知道了」只是收起視窗。選擇記在這台瀏覽器，
// 隱私權政策頁的「打開 Cookie 設定」可以重新打開來改
export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!readConsent()) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  const choose = (value) => {
    saveConsent(value);
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          aria-label="Cookie 與瀏覽統計"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : 12, transition: { duration: reduceMotion ? 0 : 0.18 } }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-3 bottom-3 z-50 rounded-2xl bg-sheet p-4 text-ink ring-1 ring-line shadow-[0_16px_40px_-16px_rgba(19,78,74,0.35)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[22rem] dark:shadow-none dark:ring-white/10 print:hidden"
        >
          <h2 className="text-sm font-semibold">Cookie 與瀏覽統計</h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">
            我用 Google Analytics 了解哪些頁面和作品被看過，只看整體數字，不用來辨識個人。不想被記錄可以按「不同意」，之後也能在
            <Link href="/privacy" className="mx-0.5 text-mark underline decoration-teal-300 underline-offset-4 dark:decoration-teal-300/40">
              隱私權政策
            </Link>
            頁面更改。
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => choose("denied")} className={CHOICE}>
              不同意
            </button>
            <button type="button" onClick={() => choose("granted")} className={CHOICE}>
              知道了
            </button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

// 隱私權政策頁裡的「打開 Cookie 設定」：重新打開統計視窗
export function CookieSettingsButton() {
  return (
    <button type="button" onClick={openConsentSettings} className={`mt-1 ${CHOICE}`}>
      打開 Cookie 設定
    </button>
  );
}
