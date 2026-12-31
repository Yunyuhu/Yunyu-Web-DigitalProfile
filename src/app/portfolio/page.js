import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, FileDown } from "lucide-react";
import Page01 from "@/image/portfolio/01.webp";
import Page02 from "@/image/portfolio/02.webp";
import Page03 from "@/image/portfolio/03.webp";
import Page04 from "@/image/portfolio/04.webp";
import Page05 from "@/image/portfolio/05.webp";
import Page06 from "@/image/portfolio/06.webp";
import Page07 from "@/image/portfolio/07.webp";
import Page08 from "@/image/portfolio/08.webp";
import Page09 from "@/image/portfolio/09.webp";
import Page10 from "@/image/portfolio/10.webp";
import Page11 from "@/image/portfolio/11.webp";
import Page12 from "@/image/portfolio/12.webp";
import Page13 from "@/image/portfolio/13.webp";
import Page14 from "@/image/portfolio/14.webp";

const TITLE = "作品集｜胡芸毓的數位履歷";
const DESCRIPTION = "胡芸毓的 AI 應用作品集，共 14 頁：財會問答系統、WallGuard、人機協作實驗系統、健保快易通改版與 FlexiTouch。";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, siteName: "胡芸毓的數位履歷", locale: "zh_TW", type: "website" },
};

// 作品集的每一頁。圖片和 public/Yunyu_Hu_Portfolio_AI.pdf 出自同一份檔案，換 PDF 時圖片也要一起換
const FINANCE = { slug: "finance-qa", name: "財會問答系統" };
const WALL = { slug: "wallguard", name: "WallGuard" };
const THESIS = { slug: "coordination-intent-thesis", name: "人機協作實驗系統" };
const NHI = { slug: "nhi-app-redesign", name: "健保快易通改版" };
const FLEXI = { slug: "flexitouch", name: "FlexiTouch" };
const PAGES = [
  { image: Page01, alt: "封面與目錄：財會問答系統、WallGuard、人機協作實驗系統、健保快易通改版、FlexiTouch" },
  { image: Page02, project: FINANCE, alt: "財會問答系統的系統圖：分流 Agent、主 Agent、查詢工具、權限與數字核對如何分工" },
  { image: Page03, project: FINANCE, alt: "財會問答系統的實作重點，以及一次工具呼叫從提問到回答的例子" },
  { image: Page04, project: FINANCE, alt: "模型評估與比較：Haiku、Sonnet、Opus 與先分流四種設定的品質、時間、輸出 tokens 與成本" },
  { image: Page05, project: FINANCE, alt: "評測方法與限制：標準答案另外計算，再和系統的回答比對" },
  { image: Page06, project: WALL, alt: "WallGuard 的訓練與使用流程，以及四組照片的辨識結果" },
  { image: Page07, project: WALL, alt: "WallGuard 模型的三個版本：分類、影像分割，以及重新標註後的完整版" },
  { image: Page08, project: WALL, alt: "WallGuard 展出版的問題與修正做法，以及完整版的 IoU 和限制" },
  { image: Page09, project: THESIS, alt: "人機協作實驗系統的系統圖、四種實驗條件與 AI 隊友的規則" },
  { image: Page10, project: THESIS, alt: "人機協作實驗的資料處理：從事件紀錄、清理、合併到統計分析" },
  { image: Page11, project: NHI, alt: "健保快易通改版前後的操作路徑、研究方法、設計決定與測試結果" },
  { image: Page12, project: NHI, alt: "AI 工具在五個設計環節的測試方式、幫得上忙的地方、不足與適合的用法" },
  { image: Page13, project: FLEXI, alt: "FlexiTouch 的照片，以及導電布、Arduino、VR 遊戲與觸覺腕帶的系統圖" },
  { image: Page14, project: FLEXI, alt: "FlexiTouch 的材料測試、訊號設計、程式設計與限制" },
];

// 封面上的目錄與聯絡方式疊上透明連結，點了會跳到那一頁。位置是占封面寬、高的百分比
const COVER_LINKS = [
  ...[
    { page: 2, name: FINANCE.name },
    { page: 6, name: WALL.name },
    { page: 9, name: THESIS.name },
    { page: 11, name: NHI.name },
    { page: 13, name: FLEXI.name },
  ].map(({ page, name }, i) => ({ href: `#page-${page}`, label: `跳到第 ${page} 頁：${name}`, left: 37.8, top: 8.6 + i * 16.53, width: 56.6, height: 16.4 })),
  { href: "/", label: "數位履歷首頁", left: 5.6, top: 80.7, width: 19.5, height: 3.7 },
  { href: "https://github.com/Yunyuhu", label: "GitHub", left: 5.6, top: 84.5, width: 19.5, height: 3.7 },
  { href: "mailto:unayunyuhu@gmail.com", label: "寄信給胡芸毓", left: 5.6, top: 88.3, width: 19.5, height: 3.7 },
];

const DownloadButton = () => (
  <a
    href="/Yunyu_Hu_Portfolio_AI.pdf"
    download="胡芸毓_作品集_AI應用.pdf"
    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 dark:bg-teal-300 dark:text-teal-950 dark:hover:bg-teal-200"
  >
    <FileDown className="h-4 w-4" />
    下載 PDF
  </a>
);

const BackLink = () => (
  <Link href="/projects" className="group inline-flex items-center gap-1 py-2 text-sm text-ink-2 transition-colors hover:text-ink">
    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
    返回專案列表
  </Link>
);

// 作品集預覽：由上往下看完每一頁，再決定要不要下載。和履歷頁一樣不顯示側欄
export default function Portfolio() {
  return (
    <div className="mx-auto w-full max-w-5xl py-2 sm:py-4">
      <h1 className="sr-only">胡芸毓的 AI 應用作品集</h1>
      <div className="flex items-center justify-between gap-4">
        <BackLink />
        <DownloadButton />
      </div>

      <ol className="mt-4 space-y-8 sm:mt-6 sm:space-y-12">
        {PAGES.map(({ image, alt, project }, i) => (
          <li key={i} id={`page-${i + 1}`} className="scroll-mt-4">
            <div className="relative overflow-hidden rounded-lg ring-1 ring-line">
              <Image src={image} alt={alt} sizes="(min-width: 1088px) 1024px, 100vw" quality={85} priority={i === 0} className="block h-auto w-full" />
              {i === 0 &&
                COVER_LINKS.map(({ href, label, left, top, width, height }) => (
                  <a
                    key={href}
                    href={href}
                    aria-label={label}
                    className="absolute rounded-md transition-colors hover:bg-teal-700/5 focus-visible:outline-2 focus-visible:outline-teal-700"
                    style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
                  />
                ))}
            </div>
            <div data-track-source="portfolio" className="mt-2 flex items-center justify-between gap-4 text-sm text-ink-2">
              <span className="tabular-nums">
                {i + 1} / {PAGES.length}
              </span>
              {project && (
                <Link href={`/projects/${project.slug}`} aria-label={`看${project.name}的專案介紹`} className="group inline-flex items-center gap-1 py-1 transition-colors hover:text-mark">
                  看專案介紹
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-6 sm:mt-12">
        <BackLink />
        <DownloadButton />
      </div>
    </div>
  );
}
