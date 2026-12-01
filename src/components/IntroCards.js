"use client";
import { useCallback, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { LXGW_WenKai_TC } from "next/font/google";
import Highlighted from "@/components/Highlighted";

// 卡片短標、目錄與「下一張」的手寫字；中文字由 Google Fonts 依 unicode-range 分批載入，只下載用到的字
const handwriting = LXGW_WenKai_TC({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });

const INTERVAL = 6000; // 每張停留的毫秒數；卡片是文字，給足閱讀時間
const PEEK = 36; // 下一張從右邊露出的寬度（px），要和卡片區右側留的 mr-9 一致

const CARD = "rounded-lg bg-white p-5 shadow-[0_6px_18px_rgba(0,0,0,0.10)] ring-1 ring-gray-200";
const pad = (n) => String(n).padStart(2, "0");

// 每張卡片依它和目前這張的相對位置決定擺法：
// current 在最前面；next 往右退、只露出一條紙邊；previous 往左滑出並淡掉；其餘藏在 next 後面
const POSES = {
  current: { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 },
  next: { x: PEEK, y: 8, rotate: 1.5, scale: 0.97, opacity: 1 },
  previous: { x: -48, y: 4, rotate: -2, scale: 0.97, opacity: 0 },
  rest: { x: PEEK + 24, y: 12, rotate: 2.5, scale: 0.94, opacity: 0 },
};
const LAYERS = { current: 10, next: 9, previous: 8, rest: 7 };

// 卡片內容：顯示用的卡片與量高度用的隱形卡片共用，尺寸才會一致
const CardBody = ({ item, number, count }) => (
  <>
    <div className="flex items-baseline justify-between gap-3">
      <p className={`${handwriting.className} text-xl text-teal-800`}>{item.tag}</p>
      <p className="text-xs font-semibold text-teal-700 tabular-nums">
        {pad(number)} / {pad(count)}
      </p>
    </div>
    <p className="mt-3 text-base leading-relaxed text-gray-700">
      <Highlighted text={item.text} />
    </p>
  </>
);

// 自我介紹的文字卡片輪播：左邊是卡片，下一張從右邊露出紙邊、點了就翻過去；右邊是手寫目錄，
// 目前這張亮起、底線隨停留時間填滿，點任一項直接跳過去（手機上目錄改成卡片下方一排可橫滑的短標）。
// 滑鼠移入或鍵盤聚焦時暫停；系統設定「減少動態效果」時不自動播放，也不做滑動動畫
export default function IntroCards({ items }) {
  const count = items.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) setPaused(true);
  }, [reduceMotion]);

  const go = useCallback((step) => setIndex((i) => (i + step + count) % count), [count]);
  const playing = !paused && !hovering && !focused;

  // 每換一張就重新計時，手動切換後也會從頭等滿一個間隔
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => go(1), INTERVAL);
    return () => clearTimeout(id);
  }, [playing, index, go]);

  const onKeyDown = (event) => {
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
  };

  const roleOf = (i) => {
    const offset = (i - index + count) % count;
    if (offset === 0) return "current";
    if (offset === 1) return "next";
    if (offset === count - 1) return "previous";
    return "rest";
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="自我介紹卡片輪播"
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      // 只有鍵盤聚焦才暫停；滑鼠點完按鈕後焦點會留在按鈕上，不該因此一直停住
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) setFocused(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      className="grid gap-6 lg:grid-cols-[minmax(0,40rem)_minmax(0,1fr)] lg:items-center lg:gap-10"
    >
      {/* 卡片區：右側留 mr-9 給下一張露出的紙邊；點卡片換下一張 */}
      <div className="relative mr-9 cursor-pointer select-none" onClick={() => go(1)} aria-live={playing ? "off" : "polite"}>
        {/* 隱形量尺：所有卡片疊在同一格，取最高的那張當卡片區高度，換張時版面不跳動 */}
        <div className="invisible grid" aria-hidden="true">
          {items.map((item, i) => (
            <div key={item.tag} className={`[grid-area:1/1] ${CARD}`}>
              <CardBody item={item} number={i + 1} count={count} />
            </div>
          ))}
        </div>
        {items.map((item, i) => {
          const role = roleOf(i);
          return (
            <motion.div
              key={item.tag}
              aria-hidden={role !== "current"}
              initial={false}
              animate={POSES[role]}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 210, damping: 26, opacity: { duration: 0.25 } }
              }
              style={{ zIndex: LAYERS[role] }}
              className={`absolute inset-0 ${CARD}`}
            >
              {/* 只有最前面那張顯示內文，其他卡片不會從邊緣露出半截字 */}
              <div className={`transition-opacity duration-200 ${role === "current" ? "opacity-100" : "opacity-0"}`}>
                <CardBody item={item} number={i + 1} count={count} />
              </div>
              {/* 下一張露出的紙邊：直書手寫標題加一個箭頭。標題最長 8 個字，再加「下一張」會超過桌機卡片高度 */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-0 right-0 flex w-9 flex-col items-center justify-center gap-1 transition-opacity duration-300 ${role === "next" ? "opacity-100" : "opacity-0"}`}
              >
                <span className={`${handwriting.className} text-sm text-teal-700 [writing-mode:vertical-rl]`}>{item.tag}</span>
                <ChevronRight className="h-3.5 w-3.5 text-teal-600" />
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="min-w-0">
        {/* 手寫目錄：桌機是直排清單，手機是可橫滑的一排；目前這張的底線隨停留時間填滿 */}
        <nav aria-label="自我介紹目錄">
          <ol className="flex gap-5 overflow-x-auto pb-1 lg:block lg:space-y-1 lg:overflow-visible lg:pb-0">
            {items.map((item, i) => {
              const active = i === index;
              return (
                <li key={item.tag} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-current={active ? "true" : undefined}
                    className={`${handwriting.className} relative block whitespace-nowrap py-1.5 text-lg transition-colors lg:border-l-2 lg:pl-4 ${
                      active ? "text-gray-900 lg:border-teal-600" : "text-gray-500 hover:text-teal-800 lg:border-gray-200"
                    }`}
                  >
                    {item.tag}
                    {active && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 overflow-hidden rounded-full bg-gray-200 lg:left-4" aria-hidden="true">
                        <motion.span
                          key={`${index}-${playing}`}
                          className="block h-full bg-teal-600"
                          initial={{ width: playing ? "0%" : "100%" }}
                          animate={{ width: "100%" }}
                          transition={{ duration: playing ? INTERVAL / 1000 : 0, ease: "linear" }}
                        />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="mt-3 flex items-center gap-1 lg:mt-5 lg:pl-3">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="上一張"
            className="rounded-full p-1.5 text-gray-500 transition-colors hover:bg-teal-50 hover:text-teal-800"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? "繼續播放" : "暫停輪播"}
            className="rounded-full p-1.5 text-gray-500 transition-colors hover:bg-teal-50 hover:text-teal-800"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="下一張"
            className="rounded-full p-1.5 text-gray-500 transition-colors hover:bg-teal-50 hover:text-teal-800"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
