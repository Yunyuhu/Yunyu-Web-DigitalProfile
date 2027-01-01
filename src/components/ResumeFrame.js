"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileDown, ImageDown, Printer } from "lucide-react";

// 履歷外框：螢幕上依可用寬度等比縮小 A4 紙張，提供中文／English／中英合併切換、照片開關、「下載 PDF」「下載 PNG」與「列印」；
// 切換會改網址參數（?lang=en、?lang=both、?photo=1），方便直接分享某個版本。列印時外框、按鈕都隱藏，只印紙張本身
// 「下載 PDF」給的是 public/resume/ 裡預先產生的檔案：瀏覽器自己存的 PDF，中文在 Mac 上會被倒著讀。
// 履歷內容（src/data/resume.js 或版面）改了，這六份 PDF 也要重新產生
export default function ResumeFrame({ lang, photo, fileName, children }) {
  const router = useRouter();
  const boxRef = useRef(null);
  const sheetRef = useRef(null);
  const [size, setSize] = useState({ scale: 1, height: null });
  const [busy, setBusy] = useState(false);

  // 依一張紙的寬度決定縮放比例，外框高度則跟著全部內容（中英合併時是兩張紙）；切換版本時內容高度改變，也要重新計算
  useEffect(() => {
    const fit = () => {
      const sheet = sheetRef.current?.querySelector(".resume-sheet");
      if (!sheet || !boxRef.current) return;
      const scale = Math.min(1, boxRef.current.clientWidth / sheet.offsetWidth);
      setSize({ scale, height: sheetRef.current.offsetHeight * scale });
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(boxRef.current);
    observer.observe(sheetRef.current);
    return () => observer.disconnect();
  }, [lang]);

  const setOptions = (next) => {
    const options = { lang, photo, ...next };
    const params = new URLSearchParams();
    if (options.lang !== "zh") params.set("lang", options.lang);
    if (options.photo) params.set("photo", "1");
    const query = params.toString();
    router.replace(query ? `/resume?${query}` : "/resume", { scroll: false });
  };

  const downloadPng = async () => {
    setBusy(true);
    try {
      const { toPng } = await import("html-to-image");
      const url = await toPng(document.getElementById("resume-sheet"), { pixelRatio: 3, backgroundColor: "#ffffff" });
      const link = document.createElement("a");
      link.href = url;
      link.download = `${fileName}.png`;
      link.click();
    } finally {
      setBusy(false);
    }
  };

  const button =
    "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors disabled:opacity-60";

  return (
    <div className="flex w-full flex-col items-center gap-4 py-2 sm:py-4 print:block print:p-0">
      <div className="flex w-full max-w-[210mm] flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/about" className="group flex flex-col">
          <span className="text-[11px] tracking-wide text-gray-400">繼續認識胡芸毓的研究與作品</span>
          <span className="inline-flex items-center gap-1 text-sm text-gray-600 group-hover:text-gray-900">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            返回關於我
          </span>
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          {/* 中英文切換 */}
          <div role="group" aria-label="語言" className="inline-flex rounded-full border border-gray-300 bg-white p-0.5 text-sm">
            {[
              { value: "zh", label: "中文" },
              { value: "en", label: "English" },
              { value: "both", label: "中英合併" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={lang === option.value}
                onClick={() => setOptions({ lang: option.value })}
                className={`rounded-full px-3 py-1 transition-colors ${lang === option.value ? "bg-teal-700 text-white" : "text-gray-600 hover:text-gray-900"}`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-gray-700">
            <input type="checkbox" checked={photo} onChange={(e) => setOptions({ photo: e.target.checked })} className="h-4 w-4 accent-teal-700" />
            放照片
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/resume/${lang}${photo ? "-photo" : ""}.pdf`} download={`${fileName}.pdf`} className={`${button} border-teal-700 bg-teal-700 text-white hover:bg-teal-800`}>
            <FileDown className="h-4 w-4" />
            下載 PDF
          </a>
          <button type="button" onClick={downloadPng} disabled={busy} className={`${button} border-teal-700 text-teal-800 hover:bg-teal-50`}>
            <ImageDown className="h-4 w-4" />
            {busy ? "產生中…" : "下載 PNG"}
          </button>
          <button type="button" onClick={() => window.print()} className={`${button} border-teal-700 text-teal-800 hover:bg-teal-50`}>
            <Printer className="h-4 w-4" />
            列印
          </button>
        </div>
      </div>

      <div ref={boxRef} className="w-full max-w-[210mm] print:max-w-none">
        <div className="resume-frame overflow-hidden rounded-sm shadow-xl print:overflow-visible print:shadow-none" style={{ height: size.height ?? undefined }}>
          <div ref={sheetRef} className="origin-top-left" style={{ transform: `scale(${size.scale})` }}>
            {children}
          </div>
        </div>
      </div>

      <p className="max-w-[210mm] text-center text-xs text-gray-500 print:hidden">
        列印時紙張選 A4、邊界選「無」。
      </p>
    </div>
  );
}
