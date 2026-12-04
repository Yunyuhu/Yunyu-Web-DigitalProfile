"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Mail } from "lucide-react";
import HeartImg from "@/../public/heart.png";
import TrueFocus from "@/components/TextAnimations/TrueFocus";
import ResumeButton from "@/components/ResumeButton";
import { display, handwriting } from "@/lib/fonts";
import { DOTS } from "@/lib/notebook";
import useSiteStats from "@/lib/useSiteStats";
import HeartRain from "@/components/HeartRain";

// 點愛心後輪流出現的手寫小語
const NOTES = ["謝謝你看到這裡", "這顆心我收下了", "祝你今天一切順利", "有想聊的，歡迎寄信給我", "再點也可以，我都收著"];

// 首頁是筆記本的扉頁：點格紙上一句對焦動畫、手寫副標，下方是可以點的 3D 愛心；點了之後，紙的背景會掉下空心愛心堆在底部。
// 作品留給專案頁，這裡只放「下載履歷」和「寄信給我」兩個動作
export default function Home() {
  const [mine, setMine] = useState(0); // 這次瀏覽自己點了幾下
  const [pops, setPops] = useState([]);
  const [rain, setRain] = useState(0); // 背景掉下來的空心愛心數；第一次點時一次掉下累計的數量，之後每點一下多一顆
  const popId = useRef(0);
  const stats = useSiteStats();

  // 愛心：每點一下送一筆 GA4 事件（heart_click），下方換一句手寫小語，上方跳出 +1。
  // 累計數字來自 /api/stats（GA4 有幾小時延遲，加上快取 30 分鐘），自己剛點的先直接加上去；
  // 讀不到統計、或總數還是 0 時不顯示數字，只留小語
  const addHeart = () => {
    window.gtag?.("event", "heart_click");
    setMine((n) => n + 1);
    const totalNow = (typeof stats?.hearts === "number" ? stats.hearts : 0) + mine + 1;
    setRain((n) => (n === 0 ? totalNow : n + 1));
    const id = ++popId.current;
    setPops((list) => [...list, id]);
    setTimeout(() => setPops((list) => list.filter((x) => x !== id)), 700);
  };
  const total = typeof stats?.hearts === "number" ? stats.hearts + mine : null;
  const note = mine === 0 ? "按一下，送我一顆心" : NOTES[(mine - 1) % NOTES.length];

  return (
    <div className={`relative flex w-full min-h-[70vh] items-center justify-center rounded-2xl bg-sheet px-6 py-16 lg:h-full ${DOTS}`}>
      {rain > 0 && <HeartRain count={rain} />}
      <div className="relative z-10 flex flex-col items-center text-center">
        <h1 className={`${display.className} text-[2.5rem] italic leading-tight tracking-tight text-[#5b7874] sm:text-7xl dark:text-[#a3bcb8]`}>
          <TrueFocus sentence="Build with Intent" blurAmount={5} animationDuration={0.8} pauseBetweenAnimations={1.4} />
        </h1>
        <p className={`${handwriting.className} mt-6 text-2xl text-mark`}>把需求，做成能運作的系統</p>
        <p className="mt-2 text-sm text-ink-3">AI 應用開發・技術型 PM・人機互動研究</p>

        {/* 3D 愛心 */}
        <div className="mt-12 flex flex-col items-center">
          <motion.button type="button" onClick={addHeart} whileTap={{ scale: 0.9 }} aria-label="送一顆心" className="relative rounded-full">
            <Image src={HeartImg} alt="" className="h-[72px] w-[72px]" priority />
            <AnimatePresence>
              {pops.map((id) => (
                <motion.span
                  key={id}
                  aria-hidden="true"
                  className={`${handwriting.className} pointer-events-none absolute -top-2 left-1/2 text-lg text-mark`}
                  initial={{ opacity: 1, y: 0, x: "-50%" }}
                  animate={{ opacity: 0, y: -24, x: "-50%" }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                >
                  +1
                </motion.span>
              ))}
            </AnimatePresence>
          </motion.button>
          <p className={`${handwriting.className} mt-1 text-base text-ink-2`} aria-live="polite">
            {note}
          </p>
          {/* 先留好一行的高度，數字出現時下方按鈕不會跳動 */}
          <p className="mt-0.5 h-4 text-xs text-ink-3 tabular-nums">{total > 0 && `累計收到 ${total.toLocaleString("zh-TW")} 顆心`}</p>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <ResumeButton look="primary" align="center" />
          <a
            href="mailto:unayunyuhu@gmail.com"
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium text-ink-2 ring-1 ring-line transition-colors hover:bg-sheet-2 hover:text-ink"
          >
            <Mail className="h-4 w-4" />
            寄信給我
          </a>
        </div>
      </div>
    </div>
  );
}
