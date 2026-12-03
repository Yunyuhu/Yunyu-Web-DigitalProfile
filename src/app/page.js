"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Mail } from "lucide-react";
import HeartImg from "@/../public/heart.png";
import TrueFocus from "@/components/TextAnimations/TrueFocus";
import ResumeButton from "@/components/ResumeButton";
import { handwriting } from "@/lib/fonts";
import { DOTS } from "@/lib/notebook";

// 首頁是筆記本的扉頁：點格紙上一句對焦動畫、手寫副標，下方是可以點的 3D 愛心。
// 作品留給專案頁，這裡只放「下載履歷」和「寄信給我」兩個動作
export default function Home() {
  const [hearts, setHearts] = useState(0);
  const [pops, setPops] = useState([]);
  const popId = useRef(0);

  // 每點一下愛心，上方跳出一個 +1 再淡掉；計數只在這次瀏覽有效
  const addHeart = () => {
    setHearts((n) => n + 1);
    const id = ++popId.current;
    setPops((list) => [...list, id]);
    setTimeout(() => setPops((list) => list.filter((x) => x !== id)), 700);
  };

  return (
    <div className={`flex w-full min-h-[70vh] items-center justify-center rounded-2xl bg-sheet px-6 py-16 lg:h-full ${DOTS}`}>
      <div className="flex flex-col items-center text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-6xl">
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
          <p className={`${handwriting.className} mt-1 text-base text-ink-3`} aria-live="polite">
            收到 {hearts} 顆心
          </p>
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
