"use client";

// 改寫自 React Bits 的 TrueFocus 元件（https://reactbits.dev，作者 David Haz）。
// 原始授權：MIT + Commons Clause License Condition v1.0，Copyright (c) 2026 David Haz；
// 可以用在網站、應用程式或產品裡，但不可單獨販售、再授權或轉發元件本身。完整條款見同資料夾的 LICENSE-react-bits.md

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

// 對焦字：一次只有一個字清楚，其他字模糊，四角的對焦框在字之間移動。
// 對焦框是青綠墨水色的細角，不發光；系統開啟「減少動態效果」時不輪播、也不模糊，整句直接清楚顯示
const TrueFocus = ({
  sentence = "True Focus",
  manualMode = false,
  blurAmount = 5,
  animationDuration = 0.5,
  pauseBetweenAnimations = 1,
  className = "",
}) => {
  const words = sentence.split(" ");
  // 伺服器不知道訪客是否開啟「減少動態效果」，先照一般版輸出；掛載後才換成實際設定，
  // 讓 React 重新畫一次（hydration 時不會修正 style，直接用 useReducedMotion 會卡在模糊）
  const prefersReduced = useReducedMotion();
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => setReduceMotion(Boolean(prefersReduced)), [prefersReduced]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastActiveIndex, setLastActiveIndex] = useState(null);
  const containerRef = useRef(null);
  const wordRefs = useRef([]);
  const [focusRect, setFocusRect] = useState(null);

  useEffect(() => {
    if (manualMode || reduceMotion) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % words.length);
    }, (animationDuration + pauseBetweenAnimations) * 1000);
    return () => clearInterval(interval);
  }, [manualMode, reduceMotion, animationDuration, pauseBetweenAnimations, words.length]);

  // 對焦框的位置與大小跟著目前的字；視窗縮放、字型載入後換行時也重新量
  useLayoutEffect(() => {
    const measure = () => {
      const word = wordRefs.current[currentIndex];
      if (!word || !containerRef.current) return;
      const parentRect = containerRef.current.getBoundingClientRect();
      const activeRect = word.getBoundingClientRect();
      setFocusRect({
        x: activeRect.left - parentRect.left,
        y: activeRect.top - parentRect.top,
        width: activeRect.width,
        height: activeRect.height,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [currentIndex]);

  const handleMouseEnter = (index) => {
    if (manualMode) {
      setLastActiveIndex(index);
      setCurrentIndex(index);
    }
  };

  const handleMouseLeave = () => {
    if (manualMode) setCurrentIndex(lastActiveIndex);
  };

  const corner = "absolute h-4 w-4 border-teal-600 dark:border-teal-300";

  return (
    // 外層用 span，才能放進標題（h1）裡；字之間補上空白，報讀軟體才會分開唸，排版上 flex 會忽略這些空白
    <span className={`relative flex flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:gap-x-4 ${className}`} ref={containerRef}>
      {words.map((word, index) => (
        <span
          key={index}
          ref={(el) => (wordRefs.current[index] = el)}
          className="relative"
          style={{
            filter: reduceMotion || index === currentIndex ? "blur(0px)" : `blur(${blurAmount}px)`,
            transition: `filter ${animationDuration}s ease`,
          }}
          onMouseEnter={() => handleMouseEnter(index)}
          onMouseLeave={handleMouseLeave}
        >
          {word}
        </span>
      )).flatMap((node, index) => (index === 0 ? [node] : [" ", node]))}

      {focusRect && !reduceMotion && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0"
          initial={false}
          animate={{ x: focusRect.x, y: focusRect.y, width: focusRect.width, height: focusRect.height }}
          transition={{ duration: animationDuration, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className={`${corner} -left-2.5 -top-1.5 rounded-tl-[3px] border-l-[2.5px] border-t-[2.5px]`} />
          <span className={`${corner} -right-2.5 -top-1.5 rounded-tr-[3px] border-r-[2.5px] border-t-[2.5px]`} />
          <span className={`${corner} -bottom-1.5 -left-2.5 rounded-bl-[3px] border-b-[2.5px] border-l-[2.5px]`} />
          <span className={`${corner} -bottom-1.5 -right-2.5 rounded-br-[3px] border-b-[2.5px] border-r-[2.5px]`} />
        </motion.span>
      )}
    </span>
  );
};

export default TrueFocus;
