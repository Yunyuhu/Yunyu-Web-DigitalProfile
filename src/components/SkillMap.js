"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { handwriting } from "@/lib/fonts";
import { DOTS } from "@/lib/notebook";

const EASE = [0.22, 1, 0.36, 1];

// 依證據類型顯示：站內專案、外部連結，或沒有連結的經歷；站內專案也開新分頁，讀完回來技能樹還停在原處
const LINK = "inline-flex items-center gap-0.5 text-mark underline decoration-teal-300 decoration-2 underline-offset-4 transition-colors hover:text-teal-900 dark:decoration-teal-300/40 dark:hover:text-teal-200";
const Evidence = ({ item }) => {
  if (item.href?.startsWith("/")) {
    return (
      <Link href={item.href} target="_blank" rel="noopener" data-track-source="skill_tree" className={LINK}>
        {item.label}
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    );
  }
  if (item.href) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className={LINK}>
        {item.label}
        <ArrowUpRight className="h-3.5 w-3.5" />
      </a>
    );
  }
  return <span className="text-ink-3">{item.label}</span>;
};

// 技能樹：每個方向是主幹上的一站，接上它用到的技術。白天是點格紙上的筆記（手寫字、螢光筆標出工程類技術），
// 夜間是安靜的黑底版。平常收合成預告（五個方向與幾個代表技術），按按鈕才往下展開，可再收合；每次展開送一筆 GA4 事件。
// 點選方向展開說明與相關專案；滑過（手機上是點）技術時，沒用到它的方向會變淡
export default function SkillMap({ areas, groups }) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(areas[0].id);
  const [hoverSkill, setHoverSkill] = useState(null);
  const reduceMotion = useReducedMotion();
  const engineering = new Set(groups.filter((group) => group.emphasis).flatMap((group) => group.items));
  const skillCount = new Set(groups.flatMap((group) => group.items)).size;

  // 預告用的代表技術：五個方向輪流各挑一個還沒選過的工程類技術，挑滿 8 個，避免全來自同一個方向
  const teaser = [];
  for (let round = 0; teaser.length < 8 && round < 10; round++) {
    areas.forEach((area) => {
      const pick = area.skills.filter((skill) => engineering.has(skill) && !teaser.includes(skill))[0];
      if (pick && teaser.length < 8) teaser.push(pick);
    });
  }

  const toggle = () => {
    if (!open) window.gtag?.("event", "skill_tree_open");
    setOpen(!open);
  };

  return (
    <div className={`rounded-2xl bg-teal-50/70 p-5 ring-1 ring-line sm:p-7 ${DOTS} dark:bg-[#0f1718] dark:[background-image:none]`}>
      {open ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-sm text-ink-3">
            {areas.length} 個方向・{skillCount} 項技術
          </span>
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls="skill-tree-body"
            className="ml-auto inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-mark ring-1 ring-line transition-colors hover:bg-sheet dark:hover:bg-white/5"
          >
            收合
            <ChevronDown className="h-4 w-4 rotate-180" />
          </button>
        </div>
      ) : (
        // 收合時的預告：五個方向的名稱、幾個代表技術，讓人一眼看到內容、想點開看細節
        <div>
          {/* 每個方向是一個不斷開的詞，用間距分開、詞與詞之間可以換行，手機上才不會擠出畫面 */}
          <p className={`${handwriting.className} flex flex-wrap gap-x-6 gap-y-1 text-xl leading-relaxed text-teal-800 dark:font-sans dark:text-base dark:font-medium dark:text-ink`}>
            {areas.map((area) => (
              <span key={area.id} className="whitespace-nowrap">
                {area.title}
              </span>
            ))}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {teaser.map((skill) => (
              <span key={skill} className="rounded bg-teal-100/80 px-2 py-0.5 text-[13px] text-teal-900 dark:bg-teal-400/15 dark:text-teal-100">
                {skill}
              </span>
            ))}
            <span className="ml-1 text-xs text-ink-3">…共 {skillCount} 項技術</span>
          </div>
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls="skill-tree-body"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-teal-700 px-4 py-1.5 text-sm font-medium text-teal-800 transition-colors hover:bg-teal-700 hover:text-white dark:border-teal-300/60 dark:text-teal-200 dark:hover:bg-teal-300 dark:hover:text-teal-950"
          >
            展開看每個方向的技術與作品
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      )}

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="skill-tree-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.4, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-5 rounded-sm bg-teal-100/80 dark:bg-teal-400/15" />
                程式・系統・資料
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-5 rounded-sm bg-sheet ring-1 ring-line dark:bg-transparent dark:ring-white/15" />
                研究與設計方法
              </span>
            </div>

            <ol className="relative mt-5">
              {/* 主幹：串起各個方向 */}
              <span aria-hidden="true" className="absolute bottom-6 left-[9px] top-6 w-0.5 rounded-full bg-line" />
              {areas.map((area, index) => {
                const active = area.id === activeId;
                const dimmed = hoverSkill && !area.skills.includes(hoverSkill);
                return (
                  <motion.li
                    key={area.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.3, ease: EASE, delay: reduceMotion ? 0 : 0.1 + index * 0.05 }}
                    className={`relative py-2.5 transition-opacity duration-200 ${dimmed ? "opacity-35!" : ""}`}
                  >
                    <div className="grid gap-3 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-6">
                      <button type="button" onClick={() => setActiveId(area.id)} aria-expanded={active} className="group flex items-start gap-3 rounded-md text-left">
                        <span
                          aria-hidden="true"
                          className={`relative mt-1 size-5 shrink-0 rounded-full border-2 transition-colors ${
                            active ? "border-teal-600 bg-teal-600 dark:border-teal-300 dark:bg-teal-300" : "border-ink-3/40 bg-sheet group-hover:border-teal-600/60 dark:bg-[#0f1718] dark:group-hover:border-teal-300/60"
                          }`}
                        />
                        <span className={`mt-1 w-5 shrink-0 text-xs font-semibold tabular-nums ${active ? "text-mark" : "text-ink-3"}`}>
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0">
                          <span
                            className={`block w-fit px-0.5 text-base font-medium transition-colors ${
                              active ? "bg-[linear-gradient(transparent_55%,var(--highlight)_55%)] text-ink" : "text-ink-2 group-hover:text-ink"
                            }`}
                          >
                            {area.title}
                          </span>
                          <span className="block text-xs text-ink-3">{area.en}</span>
                        </span>
                      </button>

                      <div className="flex flex-wrap content-start gap-1.5 pl-[4.25rem] md:pl-0 md:pt-0.5">
                        {area.skills.map((skill) => (
                          <span
                            key={skill}
                            onMouseEnter={() => setHoverSkill(skill)}
                            onMouseLeave={() => setHoverSkill(null)}
                            onClick={() => setHoverSkill((current) => (current === skill ? null : skill))}
                            className={`cursor-default select-none rounded px-2 py-0.5 text-[13px] transition-colors ${
                              engineering.has(skill)
                                ? "bg-teal-100/80 text-teal-900 dark:bg-teal-400/15 dark:text-teal-100"
                                : "bg-sheet text-ink-2 ring-1 ring-line dark:bg-transparent dark:ring-white/15"
                            } ${hoverSkill === skill ? "ring-2 ring-teal-600/50 dark:ring-teal-300/50" : ""}`}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* 點選後展開：說明與相關專案 */}
                    <AnimatePresence initial={false}>
                      {active && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: reduceMotion ? 0 : 0.3, ease: EASE }}
                          className="overflow-hidden md:pl-[18rem]"
                        >
                          <div className="mt-3 rounded-xl bg-sheet p-4 ring-1 ring-line shadow-[0_10px_24px_-16px_rgba(19,78,74,0.35)] dark:bg-white/[0.04] dark:shadow-none">
                            <p className="text-sm leading-relaxed text-ink-2">{area.summary}</p>
                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                              {area.evidence.map((item) => (
                                <Evidence key={item.label} item={item} />
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.li>
                );
              })}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
