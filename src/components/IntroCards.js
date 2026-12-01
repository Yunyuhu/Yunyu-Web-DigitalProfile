"use client";
import { useCallback, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { LXGW_WenKai_TC } from "next/font/google";
import Highlighted from "@/components/Highlighted";

// 卡片上的手寫短標；中文字由 Google Fonts 依 unicode-range 分批載入，只下載用到的字
const handwriting = LXGW_WenKai_TC({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });

const INTERVAL = 6000; // 每張停留的毫秒數；卡片是文字，給足閱讀時間
// 壓在下面的卡片各自的傾斜角度。卡片撐滿整個區塊（桌機約 1000px 寬），1° 就會讓邊角上下偏移約 9px，
// 所以角度要很小，否則下層卡片會從上層底下露出一大塊、蓋到下面的進度條
const TILTS = [-0.6, 0.5, -0.4, 0.6, -0.5, 0.4];
const VISIBLE = 3; // 一疊最多露出幾張

const CARD = "rounded-lg bg-white p-5 shadow-[0_6px_18px_rgba(0,0,0,0.10)] ring-1 ring-gray-200";
const pad = (n) => String(n).padStart(2, "0");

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

// 自我介紹的文字卡片輪播：新的一張從上方落下、擺正放在最上面，舊的歪斜壓在下面。
// 滑鼠移入或鍵盤聚焦時暫停；系統設定「減少動態效果」時不自動播放，也不做落下動畫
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
    >
      {/* 一疊卡片：點最上面那張換下一張 */}
      <div className="relative mb-6 cursor-pointer select-none" onClick={() => go(1)} aria-live={playing ? "off" : "polite"}>
        {/* 隱形量尺：所有卡片疊在同一格，取最高的那張當這一疊的高度，換張時版面不跳動 */}
        <div className="invisible grid" aria-hidden="true">
          {items.map((item, i) => (
            <div key={item.tag} className={`[grid-area:1/1] ${CARD}`}>
              <CardBody item={item} number={i + 1} count={count} />
            </div>
          ))}
        </div>
        {items.map((item, i) => {
          const age = (index - i + count) % count; // 0 = 最上面這張
          const shown = age < VISIBLE;
          const tilt = TILTS[i % TILTS.length];
          return (
            <motion.div
              key={item.tag}
              aria-hidden={age !== 0}
              initial={false}
              animate={
                age === 0
                  ? { opacity: 1, y: 0, rotate: 0, scale: 1 }
                  : shown
                    ? { opacity: 1, y: age * 6, rotate: tilt * age, scale: 1 - age * 0.015 }
                    : { opacity: 0, y: -40, rotate: tilt * 3, scale: 1.03 }
              }
              // 位置用彈簧落下，不透明度則很快到位：新卡片一出現就蓋住舊卡片，兩張的字不會疊在一起
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 170, damping: 20, opacity: { duration: 0.15 } }
              }
              style={{ zIndex: 10 - age }}
              className={`absolute inset-0 ${CARD}`}
            >
              {/* 壓在下面的卡片只露出紙邊：文字在新卡片蓋上來時淡出，不會從邊緣露出半截字 */}
              <div className={`transition-opacity duration-300 ${age === 0 ? "opacity-100" : "opacity-0 delay-150"}`}>
                <CardBody item={item} number={i + 1} count={count} />
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-3">
        {/* 進度條：播放中，目前這格會在停留時間內填滿 */}
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {items.map((item, i) => (
            <div key={item.tag} className="h-1 flex-1 overflow-hidden rounded-full bg-gray-200">
              {i < index && <div className="h-full w-full bg-teal-600/40" />}
              {i === index && (
                <motion.div
                  key={`${index}-${playing}`}
                  className="h-full bg-teal-600"
                  initial={{ width: playing ? "0%" : "100%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: playing ? INTERVAL / 1000 : 0, ease: "linear" }}
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-1">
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
