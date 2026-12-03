"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { NOTE } from "@/components/Fragments";
import { handwriting } from "@/lib/fonts";

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
export const EASTER_EGG_EVENT = "yunyu:easter-egg";

// 彩蛋「藍圖模式」：輸入 ↑↑↓↓←→←→BA，或連點頭像五下開啟；全站疊上方格紙的格線、游標旁顯示座標，
// 下方冒出一張手寫便條。再觸發一次或按 Esc 關閉
export default function EasterEgg() {
  const [on, setOn] = useState(false);
  const [cursor, setCursor] = useState(null);

  useEffect(() => {
    let progress = 0;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOn(false);
        return;
      }
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      progress = key === KONAMI[progress] ? progress + 1 : key === KONAMI[0] ? 1 : 0;
      if (progress === KONAMI.length) {
        progress = 0;
        setOn((value) => !value);
      }
    };
    const toggle = () => setOn((value) => !value);
    window.addEventListener("keydown", onKey);
    window.addEventListener(EASTER_EGG_EVENT, toggle);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(EASTER_EGG_EVENT, toggle);
    };
  }, []);

  useEffect(() => {
    if (!on) return;
    let frame;
    const onMove = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setCursor({ x: e.clientX, y: e.clientY }));
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, [on]);

  return (
    <AnimatePresence>
      {on && (
        <motion.div
          key="blueprint"
          aria-hidden={false}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="pointer-events-none fixed inset-0 z-[60]"
        >
          {/* 格線 */}
          <div className="absolute inset-0 [background-image:linear-gradient(rgba(13,148,136,0.18)_1px,transparent_1px),linear-gradient(90deg,rgba(13,148,136,0.18)_1px,transparent_1px)] [background-size:24px_24px]" />

          {/* 十字準線與座標 */}
          {cursor && (
            <>
              <div className="absolute inset-x-0 h-px bg-teal-500/40" style={{ top: cursor.y }} />
              <div className="absolute inset-y-0 w-px bg-teal-500/40" style={{ left: cursor.x }} />
              <span
                className="absolute rounded-md bg-sheet px-1.5 py-0.5 text-[11px] text-ink-2 tabular-nums ring-1 ring-line"
                style={{ top: cursor.y + 10, left: cursor.x + 10 }}
              >
                x:{Math.round(cursor.x)} y:{Math.round(cursor.y)}
              </span>
            </>
          )}

          {/* 手寫便條 */}
          <div className="absolute inset-x-0 bottom-4 flex justify-center px-4">
            <motion.div
              role="status"
              initial={{ y: 8 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className={`max-w-sm ${NOTE}`}
            >
              <p className={`${handwriting.className} text-lg text-ink`}>藍圖模式</p>
              <p className="mt-1 leading-relaxed">你找到彩蛋了，謝謝你這麼仔細地逛。</p>
              <p className="mt-1 text-xs text-ink-3">按 Esc 或再觸發一次就會關閉</p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
