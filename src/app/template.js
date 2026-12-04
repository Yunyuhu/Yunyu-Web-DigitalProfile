"use client";

import { motion, MotionConfig } from "framer-motion";

// 每次換頁時內容區淡入上移；系統開啟「減少動態效果」時自動關閉。
// 內容區是頁面的主要區塊（main），「跳到主要內容」連結跳到這裡
export default function Template({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.main
        id="main"
        tabIndex={-1}
        className="flex flex-1 min-w-0 lg:h-full focus:outline-none"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.main>
    </MotionConfig>
  );
}
