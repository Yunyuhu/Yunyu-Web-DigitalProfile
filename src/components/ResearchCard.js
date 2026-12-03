"use client";

import Image from "next/image";

// 研究與活動的卡片：照片上蓋一層深色說明，滑過時說明淡出、露出完整照片；
// 卡片本身只換邊框與陰影，不傾斜、不放大，也不閃反光
export default function ResearchCard({ item }) {
  return (
    <div className="group relative h-full min-h-[260px] w-full overflow-hidden rounded-2xl border border-line bg-sheet shadow-sm transition-[box-shadow,border-color] duration-300 hover:border-teal-300/70 hover:shadow-md dark:hover:border-teal-300/40">
      <Image src={item.image} alt={item.title} fill className="object-cover" />

      {/* 說明層：預設顯示，滑過時淡出 */}
      <div className="absolute inset-0 z-10 flex flex-col justify-end bg-black/65 p-5 text-white opacity-100 transition-opacity duration-300 group-hover:opacity-0 sm:p-6">
        <h2 className="mb-2 break-words text-base font-semibold">{item.title}</h2>
        <p className="mb-2 text-sm leading-snug text-white/90">{item.description}</p>
        <span className="mb-4 self-start rounded-full bg-white px-2 py-0.5 text-[11px] font-medium tabular-nums text-gray-900">{item.year}</span>
      </div>
    </div>
  );
}
