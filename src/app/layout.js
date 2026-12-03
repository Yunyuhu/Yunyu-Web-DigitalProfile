import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Analytics from "@/components/Analytics";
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

export const metadata = {
  title: "🍃胡芸毓的數位履歷💚",
  description: "這裡有一顆硬硬的肝，看起來很好用☕️",

};

export default function RootLayout({ children }) {
  return (
    // 晝夜模式由 <head> 裡的腳本在畫面出現前加上 dark，和伺服器輸出的 class 不同是預期的
    <html lang="zh-Hant" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >

        {/* 1024px 以上側欄與內容並排；較窄時側欄在上方，頁面選單收合 */}
        <div className="w-full min-h-screen lg:h-screen lg:overflow-y-auto flex flex-col lg:flex-row gap-4 lg:gap-5 p-3 sm:p-6 lg:p-8 box-border bg-[linear-gradient(to_top,var(--paper-low),var(--paper-high))] print:block print:h-auto print:min-h-0 print:overflow-visible print:p-0 print:bg-none">

          <Sidebar />

          {children}

        </div>

        <ThemeSync />
        <FragmentProgress />
        <EasterEgg />
        <Analytics />
        <ProjectClickTracker />
      </body>
    </html>
  );
}
