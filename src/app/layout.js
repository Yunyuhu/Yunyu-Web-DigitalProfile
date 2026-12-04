import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Analytics from "@/components/Analytics";
import CookieConsent from "@/components/CookieConsent";
import ProjectClickTracker from "@/components/ProjectClickTracker";
import EasterEgg from "@/components/EasterEgg";
import { FragmentProgress } from "@/components/Fragments";
import { ThemeSync } from "@/components/ThemeToggle";
import { themeScript } from "@/lib/theme";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 分頁標題與分享描述：貼到 LinkedIn、通訊軟體時的預覽也是這兩行
const SITE_TITLE = "胡芸毓的數位履歷｜AI 應用開發・技術型 PM";
const SITE_DESCRIPTION = "具人機互動研究背景的 AI 應用開發者，也在團隊專案中擔任 PM，習慣從需求釐清、系統實作到資料分析一路做完。";

export const metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: "胡芸毓的數位履歷",
    locale: "zh_TW",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    // 晝夜模式由 <head> 裡的腳本在畫面出現前加上 dark，和伺服器輸出的 class 不同是預期的
    <html lang="zh-Hant" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* 分頁圖示：app/icon.svg（新瀏覽器）與 app/favicon.ico（舊瀏覽器），由 Next.js 自動加上 */}
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >

        {/* 用鍵盤操作時，第一個 Tab 會出現這個連結，按下去略過側欄、直接到內容 */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-sheet focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-mark focus:ring-2 focus:ring-mark print:hidden"
        >
          跳到主要內容
        </a>

        {/* 1024px 以上側欄與內容並排；較窄時側欄在上方，頁面選單收合 */}
        <div className="w-full min-h-screen lg:h-screen lg:overflow-y-auto flex flex-col lg:flex-row gap-4 lg:gap-5 p-3 sm:p-6 lg:p-8 box-border bg-[linear-gradient(to_top,var(--paper-low),var(--paper-high))] print:block print:h-auto print:min-h-0 print:overflow-visible print:p-0 print:bg-none">

          <Sidebar />

          {children}

        </div>

        <ThemeSync />
        <FragmentProgress />
        <EasterEgg />
        <Analytics />
        <CookieConsent />
        <ProjectClickTracker />
      </body>
    </html>
  );
}
