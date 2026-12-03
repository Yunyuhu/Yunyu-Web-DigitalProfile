// 研究筆記本的小道具，各頁共用：點格紙的底紋與紙膠帶的鋸齒邊

// 點格紙：18px 一格的小點，點的顏色跟著晝夜切換（globals.css 的 --dot）
export const DOTS = "[background-image:radial-gradient(var(--dot)_1px,transparent_1px)] [background-size:18px_18px]";

// 紙膠帶兩端剪成鋸齒，看起來像手撕的；用在 style={{ clipPath: TAPE_EDGE }}
export const TAPE_EDGE = "polygon(0 12%, 5% 0, 95% 6%, 100% 0, 97% 50%, 100% 100%, 5% 92%, 0 100%, 3% 50%)";

// 紙膠帶的顏色：半透明的淡青，夜間調暗一點才不會太亮
export const TAPE = "bg-teal-200/60 dark:bg-teal-300/25";
