"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { handwriting } from "@/lib/fonts";
import { DOTS } from "@/lib/notebook";

const EASE = [0.22, 1, 0.36, 1];

// 預告問句可以切換的技術：橫跨五個方向各挑代表，第一個是預設
const QUESTION_SKILLS = ["Python", "React", "Unity", "生成式 AI API", "統計檢定", "Figma"];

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
// 夜間是安靜的黑底版。平常收合成一個可以換技術的問句，按「看全部」才往下展開，可再收合；每次展開送一筆 GA4 事件。
// 點選方向展開說明與相關專案；滑過、用鍵盤移到或手機點技術時，沒用到它的方向會變淡
export default function SkillMap({ areas, groups }) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(areas[0].id);
  const [hoverSkill, setHoverSkill] = useState(null);
  const reduceMotion = useReducedMotion();
  const engineering = new Set(groups.filter((group) => group.emphasis).flatMap((group) => group.items));
  const skillCount = new Set(groups.flatMap((group) => group.items)).size;

  // 預告的問句：選一項技術，回答它用在哪些方向、哪些作品（同一份資料，換個從技術出發的問法）
  const [askSkill, setAskSkill] = useState(QUESTION_SKILLS[0]);
  const askAreas = areas.filter((area) => area.skills.includes(askSkill));
  const askEvidence = askAreas
    .flatMap((area) => area.evidence)
    .filter((item, i, list) => list.findIndex((other) => other.label === item.label) === i);

  const toggle = () => {
    if (!open) window.gtag?.("event", "skill_tree_open");
    setOpen(!open);
  };

  return (
    <div className={`rounded-2xl bg-teal-50/70 p-5 ring-1 ring-line sm:p-7 ${DOTS} dark:bg-[#0f1718] dark:[background-image:none]`}>
      {open ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-xs text-ink-3">點選方向看說明與相關專案；滑過技術，看它用在哪些方向</span>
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
        // 收合時的預告是一個問句：「想知道我用 ___ 做了哪些事？」，換一項技術就換一個答案（方向與作品，都是文字）。
        // 不放圖片、不先列出全部，想看完整的方向與技術再展開
        <div>
          <p className={`${handwriting.className} text-lg text-ink dark:font-sans dark:text-base dark:font-medium`}>
            想知道我用
            <span className="mx-1 bg-[linear-gradient(transparent_55%,var(--highlight)_55%)] px-0.5">{askSkill}</span>
            做了哪些事？
          </p>
          <div role="group" aria-label="換一項技術問問看" className="mt-3 flex flex-wrap gap-1.5">
            {QUESTION_SKILLS.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => setAskSkill(skill)}
                aria-pressed={skill === askSkill}
                className={`rounded px-2.5 py-1 text-[13px] transition-colors ${
                  skill === askSkill
                    ? "bg-teal-100/80 text-teal-900 dark:bg-teal-400/15 dark:text-teal-100"
                    : "bg-sheet text-ink-2 ring-1 ring-line hover:text-ink dark:bg-transparent dark:ring-white/15"
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="mt-4 text-sm leading-relaxed text-ink-2">
            用在
            {askAreas.map((area, i) => (
              <span key={area.id}>
                {i > 0 && "、"}
                <span className="font-medium text-ink">「{area.title}」</span>
              </span>
            ))}
            ，例如
            {askEvidence.map((item, i) => (
              <span key={item.label}>
                {i > 0 ? "、" : " "}
                <Evidence item={item} />
              </span>
            ))}
            。
          </p>
          {/* 展開鈕：橫線中間一顆膠囊按鈕，像「下面還有內容」的摺線，不另外包一層卡片；整條都可以點 */}
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls="skill-tree-body"
            className="group mt-6 flex w-full items-center gap-3"
          >
            <span aria-hidden="true" className="h-px flex-1 bg-teal-600/20 dark:bg-teal-300/20" />
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-sheet px-4 py-1.5 text-sm font-medium text-mark ring-1 ring-teal-600/30 transition-colors group-hover:ring-teal-600/60 dark:bg-transparent dark:ring-teal-300/30 dark:group-hover:ring-teal-300/60">
              展開 {areas.length} 個方向・{skillCount} 項技術
              <ChevronDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
            </span>
            <span aria-hidden="true" className="h-px flex-1 bg-teal-600/20 dark:bg-teal-300/20" />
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
                        {/* 技術標籤是按鈕：滑鼠滑過、鍵盤移到（Tab）或手機點一下，都會讓沒用到它的方向變淡；移開或離開焦點就恢復 */}
                        {area.skills.map((skill) => (
                          <button
                            key={skill}
                            type="button"
                            aria-pressed={hoverSkill === skill}
                            onMouseEnter={() => setHoverSkill(skill)}
                            onMouseLeave={() => setHoverSkill(null)}
                            onFocus={() => setHoverSkill(skill)}
                            onBlur={() => setHoverSkill(null)}
                            onClick={() => setHoverSkill(skill)}
                            className={`select-none rounded px-2 py-0.5 text-[13px] transition-colors ${
                              engineering.has(skill)
                                ? "bg-teal-100/80 text-teal-900 dark:bg-teal-400/15 dark:text-teal-100"
                                : "bg-sheet text-ink-2 ring-1 ring-line dark:bg-transparent dark:ring-white/15"
                            } ${hoverSkill === skill ? "ring-2 ring-teal-600/50 dark:ring-teal-300/50" : ""}`}
                          >
                            {skill}
                          </button>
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
