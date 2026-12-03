"use client";

import CircularGallery from "@/components/TextAnimations/CircularGallery";
import { Fragment } from "@/components/Fragments";
import KeywordPop from "@/components/KeywordPop";
import { Croissant, Drumstick, MapPinned, Sparkles, Users, Wine } from "lucide-react";

export default function Interests() {

  return (
    <div className="w-full h-full bg-sheet text-ink flex flex-col justify-start items-center rounded-2xl py-8 sm:py-12 px-4 sm:px-6 overflow-y-auto">
      
      <div className="flex flex-col w-full">
        <h1 className="max-h-full w-full max-w-5xl text-2xl font-semibold text-ink">
          興趣 / Interests<Fragment id="interests" />
        </h1>
        {/* 帶虛線的關鍵字，滑過或點一下會冒出小圖示 */}
        <h3 className="text-sm text-ink-2 mt-2 leading-relaxed">
          INFJ，熱愛踩點各種<KeywordPop icon={MapPinned}>好吃地圖</KeywordPop>（偏愛<KeywordPop icon={Drumstick}>鹹食</KeywordPop>和<KeywordPop icon={Wine}>酒精</KeywordPop>），<KeywordPop icon={Croissant}>可頌</KeywordPop>拯救世界。樂於和<KeywordPop icon={Users}>人群</KeywordPop>相處，但更會對一些奇妙且<KeywordPop icon={Sparkles}>浪漫的小事</KeywordPop>感興趣。
        </h3>
        <div className="w-full h-px bg-line mt-4" />
      </div>
      <div className="w-full h-[400px] sm:h-[500px] md:h-[650px] lg:h-[700px] mt-6">
        <CircularGallery />
      </div>
    </div>
  );
}
