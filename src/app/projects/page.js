"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, FileDown } from "lucide-react";
import { projects } from "@/data/projects";
import { Fragment } from "@/components/Fragments";
import { trackProjectImpressions } from "@/lib/tracking";
import useSiteStats from "@/lib/useSiteStats";


// 把案例研究裡的所有文字攤平（含巢狀的陣列與物件），讓搜尋也找得到
const collectText = (value) =>
  typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(collectText) : [];

export default function Projects() {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const stats = useSiteStats();

  const filteredProjects = projects.filter((project) => {
    const term = searchTerm.trim().toLowerCase();
    const text = [
      project.title,
      project.context,
      project.tagline,
      ...collectText(project.caseStudy),
      ...project.stack,
    ].join(" ").toLowerCase();
    return text.includes(term);
  });

  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const currentItems = filteredProjects.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // 卡片有一半以上進入畫面才算「被看到」，同一次造訪同一張卡只記一次；短時間內看到的卡片合併成一筆送出
  const listRef = useRef(null);
  const seenRef = useRef(new Set());
  const visibleKey = currentItems.map((project) => project.slug).join(",");
  useEffect(() => {
    const queue = [];
    let timer;
    const flush = () => queue.length && trackProjectImpressions(queue.splice(0));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const { projectSlug: slug, projectIndex } = entry.target.dataset;
          if (!entry.isIntersecting || seenRef.current.has(slug)) return;
          seenRef.current.add(slug);
          queue.push({ slug, index: Number(projectIndex) });
          observer.unobserve(entry.target);
        });
        clearTimeout(timer);
        timer = setTimeout(flush, 500);
      },
      { threshold: 0.5 }
    );
    listRef.current?.querySelectorAll("[data-project-slug]").forEach((card) => observer.observe(card));
    return () => {
      observer.disconnect();
      clearTimeout(timer);
      flush();
    };
  }, [visibleKey]);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  return (
    <div className="w-full h-full bg-sheet text-ink flex flex-col justify-start items-center rounded-2xl py-8 sm:py-12 px-4 sm:px-6 overflow-y-auto">
      <div className="flex flex-col w-full">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <h1 className="text-2xl font-semibold text-ink">專案 / Projects<Fragment id="projects" /></h1>
          <a
            href="/Yunyu_Hu_Portfolio_AI.pdf"
            download="胡芸毓_作品集_AI應用.pdf"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-teal-700 px-4 py-1.5 text-sm font-medium text-teal-800 transition-colors hover:bg-teal-700 hover:text-white dark:border-teal-300/60 dark:text-teal-200 dark:hover:bg-teal-300 dark:hover:text-teal-950"
          >
            <FileDown className="h-4 w-4" />
            下載作品集
          </a>
        </div>
        <p className="text-sm text-ink-2 mt-3">
          人機互動研究、AI 應用與軟硬體互動原型的作品，精選專案排在最前面。點選卡片可查看專案的過程、成果與相關資源。
        </p>
        <input
          type="text"
          placeholder="搜尋專案、技術或關鍵字"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="mt-4 w-full rounded-md border border-line bg-sheet p-2 text-sm text-ink placeholder:text-ink-3"
        />
        <div className="w-full h-px bg-line mt-4" />
      </div>

      <div ref={listRef} className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-6 w-full">
        {currentItems.map((project, index) => (
          <motion.div
            key={project.slug}
            className="md:col-span-6 col-span-1 flex"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
          <Link
            href={`/projects/${project.slug}`}
            data-project-slug={project.slug}
            data-project-index={(currentPage - 1) * itemsPerPage + index}
            className="group relative w-full rounded-2xl border border-line shadow-sm hover:shadow-md hover:border-teal-300/70 dark:hover:border-teal-300/40 transition-[box-shadow,border-color] duration-300 bg-sheet overflow-hidden flex flex-col"
          >
            <div className="relative w-full h-40 md:h-56 overflow-hidden">
              <Image
                src={project.image}
                alt={project.title}
                fill
                className="object-cover"
              />
              {project.featured && (
                <span className="absolute top-3 left-3 px-2 py-0.5 text-[11px] font-medium rounded-full bg-sheet/95 text-mark ring-1 ring-line shadow-sm">
                  精選專案
                </span>
              )}
            </div>
            <div className="flex flex-col flex-1 p-4 bg-sheet-2 text-sm">
              <p className="text-[11px] text-ink-3 mb-1">
                {project.year} · {project.context}
              </p>
              <h2 className="text-base font-semibold text-ink break-words">{project.title}</h2>
              <p className="text-xs text-ink-2 mt-1 mb-3 leading-snug">{project.tagline}</p>
              {/* 卡片只放前 3 個，完整技術與方法留在專案頁 */}
              <div className="flex flex-wrap gap-2 mt-auto">
                {project.stack.slice(0, 3).map((item, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 text-[10px] bg-line text-ink-2 rounded-full"
                  >
                    {item}
                  </span>
                ))}
              </div>
              {/* 右邊的點擊次數在 GA4 有資料後才出現 */}
              <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-line text-xs">
                <span className="inline-flex items-center gap-1 font-medium text-mark">
                  查看專案
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
                {stats?.clicks?.[project.slug] > 0 && (
                  <span className="text-[11px] text-ink-3 tabular-nums">點擊 {stats.clicks[project.slug].toLocaleString("zh-TW")} 次</span>
                )}
              </div>
            </div>
          </Link>
          </motion.div>
        ))}
        {filteredProjects.length === 0 && (
          <div className="col-span-12 text-center text-sm text-ink-3 py-12">
            找不到符合「{searchTerm}」的專案。
          </div>
        )}
      </div>

      {/* 分頁控制 */}
      {totalPages > 1 && (
        <div className="flex gap-2 mt-8">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-1.5 text-sm rounded border border-line bg-sheet-2 text-ink-2 transition-colors hover:bg-mark-soft hover:text-mark disabled:opacity-40 disabled:hover:bg-sheet-2 disabled:hover:text-ink-2"
          >
            上一頁
          </button>
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => handlePageChange(i + 1)}
              className={`px-3 py-1.5 text-sm rounded border transition-colors ${currentPage === i + 1 ? "border-transparent bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950" : "border-line bg-sheet-2 text-ink-2 hover:bg-mark-soft hover:text-mark"}`}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 text-sm rounded border border-line bg-sheet-2 text-ink-2 transition-colors hover:bg-mark-soft hover:text-mark disabled:opacity-40 disabled:hover:bg-sheet-2 disabled:hover:text-ink-2"
          >
            下一頁
          </button>
        </div>
      )}
    </div>
  );
}
