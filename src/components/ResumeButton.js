"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, FileDown } from "lucide-react";

const OPTIONS = [
  { href: "/resume", label: "中文版" },
  { href: "/resume?lang=en", label: "English" },
  { href: "/resume?lang=both", label: "中英合併" },
];

// 按鈕外觀：outline 是關於我頁標題旁的細框版，primary 是首頁的實心主按鈕
const LOOKS = {
  outline:
    "border border-teal-700 text-teal-800 hover:bg-teal-700 hover:text-white dark:border-teal-300/60 dark:text-teal-200 dark:hover:bg-teal-300 dark:hover:text-teal-950",
  primary: "bg-teal-700 text-white hover:bg-teal-800 dark:bg-teal-300 dark:text-teal-950 dark:hover:bg-teal-200",
};

// 選單對齊按鈕的哪一側
const ALIGN = { right: "right-0", left: "left-0", center: "left-1/2 -translate-x-1/2" };

// 「下載履歷」按鈕：點開選中文、英文或中英合併版，前往 /resume 頁下載 PDF／PNG；點外面或按 Esc 收起
export default function ResumeButton({ look = "outline", align = "right" }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${LOOKS[look]}`}
      >
        <FileDown className="h-4 w-4" />
        下載履歷
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className={`absolute ${ALIGN[align]} z-20 mt-2 w-36 overflow-hidden rounded-xl bg-sheet py-1 ring-1 ring-line shadow-[0_12px_28px_-14px_rgba(19,78,74,0.4)]`}
          >
            {OPTIONS.map((option) => (
              <Link
                key={option.href}
                href={option.href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-left text-sm text-ink-2 transition-colors hover:bg-mark-soft hover:text-mark"
              >
                {option.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
