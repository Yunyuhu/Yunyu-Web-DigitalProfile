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
const ROW = 40; // 寬螢幕目錄每一站的高度（px），串連線的長度依此計算
const SNAP = 0.45; // 換張時串連線先補到目前這站的秒數，剩下的時間再慢慢長向下一站
const EASE_OUT = [0.22, 1, 0.36, 1];

const CARD =
  "rounded-xl bg-white p-5 sm:p-6 ring-1 ring-teal-900/5 shadow-[0_14px_32px_-16px_rgba(19,78,74,0.35),0_2px_6px_rgba(19,78,74,0.06)]";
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

// 卡片內容：顯示用的卡片與量高度用的隱形卡片共用，尺寸才會一致。
// 右上角的大編號是手寫頁碼，只給眼睛看；報讀軟體改讀「第幾張，共幾張」
const CardBody = ({ item, number, count }) => (
  <>
    <div className="flex items-start justify-between gap-4">
      <p className={`${handwriting.className} text-xl leading-snug text-teal-800 sm:text-2xl`}>
        <span className="sr-only">
          第 {number} 張，共 {count} 張：
        </span>
        {item.tag}
      </p>
      <p aria-hidden="true" className={`${handwriting.className} -mt-1 shrink-0 leading-none text-teal-600/40`}>
        <span className="text-3xl sm:text-4xl">{pad(number)}</span>
        <span className="text-base">/{pad(count)}</span>
      </p>
    </div>
    <p className="mt-3 text-base leading-[1.85] text-gray-700">
      <Highlighted text={item.text} />
    </p>
  </>
);

// 紙膠帶的兩端剪成鋸齒，看起來像手撕的
const TAPE_EDGE = "polygon(0 12%, 5% 0, 95% 6%, 100% 0, 97% 50%, 100% 100%, 5% 92%, 0 100%, 3% 50%)";

// 自我介紹的文字卡片輪播：左邊是串連目錄，六站依序串成一條線，線會隨停留時間長向下一站；
// 右邊是卡片，下一張從右邊露出紙邊、點了就翻過去（視窗不到 1280px 時，包含手機和小筆電，目錄改成卡片上方一排編號圓點，卡片才不會被擠窄）。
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

  // 串連線填到哪裡：0 是第一站、1 是最後一站。播放時先補到目前這站，再用剩下的時間長到下一站，
  // 計時結束換張時剛好接上；暫停或停在最後一站時只填到目前這站
  const reached = index / (count - 1);
  const growing = playing && !reduceMotion && index < count - 1;
  const lineAnimate = growing ? { scaleY: [null, reached, (index + 1) / (count - 1)] } : { scaleY: reached };
  const lineTransition = reduceMotion
    ? { duration: 0 }
    : growing
      ? { duration: INTERVAL / 1000, times: [0, SNAP / (INTERVAL / 1000), 1], ease: [EASE_OUT, "linear"] }
      : { duration: SNAP, ease: EASE_OUT };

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
      // 淡青底加細點格，像子彈筆記的紙，讓白色卡片從頁面上浮出來
      className="grid gap-5 rounded-2xl bg-teal-50/70 p-4 ring-1 ring-teal-900/5 [background-image:radial-gradient(rgba(19,78,74,0.09)_1px,transparent_1px)] [background-size:18px_18px] sm:p-6 xl:grid-cols-[12.5rem_minmax(0,1fr)] xl:gap-8 xl:p-8"
    >
      <div className="min-w-0">
        {/* 寬螢幕（1280px 以上）：直排串連目錄。底下一條淡線是整條路，深色線是走過的部分 */}
        <nav aria-label="自我介紹目錄" className="hidden xl:block">
          <ol className="relative">
            <span
              aria-hidden="true"
              className="absolute left-[9px] w-0.5 rounded-full bg-teal-900/10"
              style={{ top: ROW / 2, height: (count - 1) * ROW }}
            />
            <motion.span
              aria-hidden="true"
              className="absolute left-[9px] w-0.5 origin-top rounded-full bg-teal-600"
              style={{ top: ROW / 2, height: (count - 1) * ROW }}
              initial={false}
              animate={lineAnimate}
              transition={lineTransition}
            />
            {items.map((item, i) => {
              const state = i < index ? "done" : i === index ? "current" : "todo";
              return (
                <li key={item.tag} style={{ height: ROW }}>
                  <button
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-current={state === "current" ? "step" : undefined}
                    className="group flex h-full w-full items-center gap-3 rounded-md text-left"
                  >
                    <span
                      aria-hidden="true"
                      className={`relative z-10 grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors duration-300 ${
                        state === "done"
                          ? "border-teal-600 bg-teal-600"
                          : state === "current"
                            ? "border-teal-600 bg-white ring-4 ring-teal-600/15"
                            : "border-teal-900/20 bg-white group-hover:border-teal-600/60"
                      }`}
                    >
                      {state === "current" && <span className="size-2 rounded-full bg-teal-600" />}
                    </span>
                    <span
                      className={`w-5 shrink-0 text-xs font-semibold tabular-nums transition-colors ${
                        state === "todo" ? "text-gray-400" : "text-teal-700"
                      }`}
                    >
                      {pad(i + 1)}
                    </span>
                    <span
                      className={`${handwriting.className} whitespace-nowrap text-lg transition-colors ${
                        state === "current" ? "text-gray-900" : state === "done" ? "text-teal-900/70" : "text-gray-500 group-hover:text-teal-800"
                      }`}
                    >
                      {item.tag}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* 較窄的視窗（手機、小筆電）：卡片上方一排編號圓點，用線串起來；標題就看卡片本身 */}
        <nav aria-label="自我介紹目錄" className="xl:hidden">
          <ol className="flex items-center">
            {items.map((item, i) => {
              const state = i < index ? "done" : i === index ? "current" : "todo";
              return (
                <li key={item.tag} className={`flex items-center ${i < count - 1 ? "flex-1" : ""}`}>
                  <button
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-current={state === "current" ? "step" : undefined}
                    aria-label={`${pad(i + 1)} ${item.tag}`}
                    className="-m-1.5 rounded-full p-1.5"
                  >
                    <span
                      className={`grid size-7 place-items-center rounded-full text-xs font-semibold tabular-nums transition-colors duration-300 ${
                        state === "done"
                          ? "bg-teal-100 text-teal-800"
                          : state === "current"
                            ? "bg-teal-600 text-white ring-4 ring-teal-600/15"
                            : "bg-white text-gray-500 ring-1 ring-teal-900/15"
                      }`}
                    >
                      {pad(i + 1)}
                    </span>
                  </button>
                  {i < count - 1 && (
                    <span
                      aria-hidden="true"
                      className={`mx-1.5 h-0.5 flex-1 rounded-full transition-colors duration-300 ${i < index ? "bg-teal-600" : "bg-teal-900/10"}`}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      <div className="flex min-w-0 flex-col">
        {/* 卡片區：右側留 mr-9 給下一張露出的紙邊；點卡片換下一張 */}
        <div className="relative mr-9 flex-1 cursor-pointer select-none" onClick={() => go(1)} aria-live={playing ? "off" : "polite"}>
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
                {/* 紙膠帶：只貼在最前面那張，翻過去的卡片不會在上緣露出一截膠帶 */}
                <span
                  aria-hidden="true"
                  className={`absolute -top-2.5 left-10 h-5 w-20 -rotate-3 bg-teal-200/60 transition-opacity duration-300 ${role === "current" ? "opacity-100" : "opacity-0"}`}
                  style={{ clipPath: TAPE_EDGE }}
                />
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

        <div className="mr-9 mt-3 flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="上一張"
            className="rounded-full p-1.5 text-teal-800/70 transition-colors hover:bg-white hover:text-teal-900"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? "繼續播放" : "暫停輪播"}
            className="rounded-full p-1.5 text-teal-800/70 transition-colors hover:bg-white hover:text-teal-900"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="下一張"
            className="rounded-full p-1.5 text-teal-800/70 transition-colors hover:bg-white hover:text-teal-900"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
