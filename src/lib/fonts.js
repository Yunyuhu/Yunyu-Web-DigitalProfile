import { LXGW_WenKai_TC } from "next/font/google";

// 手寫字（霞鶩文楷 TC）：卡片短標、側欄便條、彩蛋等「筆記」語氣的地方共用這一份。
// 中文字由 Google Fonts 依 unicode-range 分批載入，只下載用到的字
export const handwriting = LXGW_WenKai_TC({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
