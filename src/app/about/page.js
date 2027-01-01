"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { ArrowUpRight, Briefcase, FlaskConical, Trophy, Users } from "lucide-react";
import { introParagraphs, introCards } from "@/data/intro";
import Highlighted from "@/components/Highlighted";
import IntroCards from "@/components/IntroCards";
import SkillMap from "@/components/SkillMap";
import { Fragment } from "@/components/Fragments";
import ResumeButton from "@/components/ResumeButton";

// 「查看專案」固定放在每一列的右側，各分頁同一種樣式；手機只留箭頭，避免擠壓左側文字。
// 開新分頁，看完專案關掉就回到原本讀到的經歷位置
const ProjectLink = ({ href }) => (
  <Link
    href={href}
    target="_blank"
    rel="noopener"
    aria-label="查看專案（開新分頁）"
    className="group shrink-0 inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-teal-200 p-1.5 sm:px-3 sm:py-1 text-xs font-medium text-mark transition-colors hover:bg-mark-soft dark:border-teal-300/30"
  >
    <span className="hidden sm:inline">查看專案</span>
    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
  </Link>
);

const Tags = ({ tags }) => (
  <div className="flex flex-wrap gap-2">
    {tags.map((tag) => (
      <span key={tag} className="text-xs bg-mark-soft text-mark px-2 py-0.5 rounded-full">
        {tag}
      </span>
    ))}
  </div>
);

// 日期小標籤：跨年的專案在年份分組裡標出完整期間
const DatePill = ({ children }) => (
  <span className="shrink-0 whitespace-nowrap rounded bg-sheet-2 px-1.5 py-px text-xs text-ink-2 tabular-nums">
    {children}
  </span>
);

const fadeUp = (index) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] },
});

// 單欄列表（工作與教學、研究與發表、社群參與）：外層分頁已經是框，條目之間只用細線分隔、不再包卡片；
// 日期在標題左上方，和年份分組的年份同色呼應；下方依序是單位／說明、條列、標籤與「查看專案」
const EntryList = ({ items }) => (
  <ul className="divide-y divide-line">
    {items.map((item, index) => (
      <motion.li key={`${item.period ?? item.year}-${item.role ?? item.title}`} {...fadeUp(index)} className="group py-4 first:pt-0 last:pb-0">
        <p className="text-xs font-semibold text-mark tabular-nums">{item.period ?? item.year}</p>
        <p className="mt-0.5 text-sm font-semibold text-ink transition-colors group-hover:text-mark">{item.role ?? item.title}</p>
        {(item.org ?? item.description) && <p className="text-sm text-ink-2 mt-0.5">{item.org ?? item.description}</p>}
        {(item.points ?? item.details)?.length > 0 && (
          <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-ink-2 leading-relaxed marker:text-ink-3">
            {(item.points ?? item.details).map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        )}
        {(item.tags || item.href) && (
          <div className="flex items-end justify-between gap-3 mt-2.5">
            {item.tags ? <Tags tags={item.tags} /> : <span />}
            {item.href && <ProjectLink href={item.href} />}
          </div>
        )}
      </motion.li>
    ))}
  </ul>
);

// 依年份分組（獲獎展出）：年份當小標題只出現一次；跨年的項目歸在結束那年，並標出完整期間
const YearGroups = ({ items }) => {
  const groups = [];
  items.forEach((item) => {
    const year = String(item.year).slice(-4);
    const group = groups.find((g) => g.year === year);
    if (group) group.items.push(item);
    else groups.push({ year, items: [item] });
  });
  let index = 0;
  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={group.year}>
          <h3 className="mb-2 flex items-center gap-3 text-sm font-semibold text-mark tabular-nums">
            {group.year}
            <span className="h-px flex-1 bg-line" />
          </h3>
          <ul className="space-y-3">
            {group.items.map((item) => (
              <motion.li key={item.title + item.description} {...fadeUp(index++)} className="group flex items-center justify-between gap-3 sm:gap-6">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink transition-colors group-hover:text-mark">
                    {item.title}
                    {item.year !== group.year && <span className="ml-2 align-middle"><DatePill>{item.year}</DatePill></span>}
                  </p>
                  {item.description && <p className="text-sm text-ink-2 mt-0.5">{item.description}</p>}
                  {item.tags && (
                    <div className="mt-1.5">
                      <Tags tags={item.tags} />
                    </div>
                  )}
                </div>
                {item.href && <ProjectLink href={item.href} />}
              </motion.li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

// 學歷由新到舊，橫向三欄；en 是給外國招募方看的英文名稱
const EDUCATION = [
  {
    period: "2023–2026",
    school: "國立政治大學",
    program: "數位內容碩士學位學程",
    en: "M.S. Student, Digital Content and Technologies",
    gpa: "4.3",
    grade: "A+",
    notes: ["資訊科學系 × 傳播學院（雙指導教授制）", "曾任媒體心理實驗室（林日璇教授）與 MR 創意實驗室（周嘉年教授）研究助理"],
  },
  {
    period: "2026.01–2026.06",
    school: "北京清華大學",
    program: "美術學院信息藝術設計系 交換研修",
    en: "Exchange Study, Information Art & Design, Tsinghua University",
    gpa: "4.0",
    grade: "A",
    notes: ["參與未來實驗室 Future Lab"],
  },
  {
    period: "2019–2023",
    school: "輔仁大學",
    program: "資訊管理學系 學士",
    en: "B.S. in Information Management, Fu Jen Catholic University",
    gpa: "3.8",
    grade: "A",
    notes: ["修畢電子商務學分學程、跨域醫療服務設計思考微學程"],
  },
];

const TABS = [
  { value: "work", label: "工作與教學", icon: Briefcase },
  { value: "research", label: "研究與發表", icon: FlaskConical },
  { value: "awards", label: "獲獎展出", icon: Trophy },
  { value: "community", label: "社群參與", icon: Users },
];

// 自我介紹的兩種讀法：預設是精簡版，用卡片輪播把自述濃縮講完、佔固定高度；想細看再切到完整自述
const INTRO_VIEWS = [
  { value: "cards", label: "精簡版" },
  { value: "full", label: "完整自述" },
];

const Introduction = () => {
  const [view, setView] = useState("cards");
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">自我介紹 / Introduction</h2>
        <div role="group" aria-label="自我介紹的閱讀方式" className="inline-flex rounded-full border border-line p-0.5 text-xs">
          {INTRO_VIEWS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={view === option.value}
              onClick={() => setView(option.value)}
              className={`rounded-full px-3 py-1.5 font-medium transition-colors ${
                view === option.value ? "bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950" : "text-ink-2 hover:text-mark"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      {view === "cards" && <IntroCards items={introCards} />}
      {view === "full" && (
        <div className="space-y-3 text-sm text-ink-2 leading-relaxed">
          {introParagraphs.map((paragraph) => (
            <p key={paragraph}><Highlighted text={paragraph} /></p>
          ))}
        </div>
      )}
    </section>
  );
};

export default function About() {
  const [activeTab, setActiveTab] = useState("work");

  // 專長地圖的右側：技術依類型分組，工程類放前面並加重底色；每一項都至少對應到一個方向
  const skillGroups = [
    {
      label: "程式與系統開發",
      emphasis: true,
      items: ["Python", "JavaScript", "Java", "FastAPI", "React", "React Native", "pygame", "Unity", "Arduino", "感測器整合", "MySQL", "Firebase", "AWS", "Git"],
    },
    {
      label: "資料與 AI",
      emphasis: true,
      items: ["資料清理與整併", "行為指標建構", "統計檢定", "事件日誌設計", "Streamlit 分析儀表板", "U-Net 影像分割", "電腦視覺", "生成式 AI API", "情緒分析與文本分類"],
    },
    {
      label: "研究與設計方法",
      items: ["實驗設計", "問卷設計", "使用者研究", "服務設計", "資訊架構", "Figma", "對話設計"],
    },
  ];

  // 專長地圖的左側：每個方向寫實際做了什麼、用到哪些技術（skills 對應右側）、以哪些專案或經歷為證
  const focusAreas = [
    {
      id: "collaboration",
      title: "人機協作",
      en: "Human–AI Collaboration",
      summary: "自行開發 pygame 即時協作系統、FastAPI 後端與 Streamlit 分析工具，研究人與 AI 如何表達、理解彼此的意圖",
      skills: ["實驗設計", "問卷設計", "Python", "pygame", "FastAPI", "資料清理與整併", "行為指標建構", "統計檢定", "事件日誌設計", "Streamlit 分析儀表板"],
      evidence: [{ label: "碩士論文", href: "/projects/coordination-intent-thesis" }],
    },
    {
      id: "ai",
      title: "AI 應用",
      en: "AI for Social Good",
      summary: "串接 AI API 做評論情緒辨識與內容分類，以 U-Net 影像分割辨識牆面損傷與範圍，把 AI 用在民眾日常的真實問題",
      skills: ["Python", "情緒分析與文本分類", "U-Net 影像分割", "電腦視覺", "生成式 AI API", "對話設計"],
      evidence: [
        { label: "台灣設計研究院實習" },
        { label: "WallGuard", href: "/projects/wallguard" },
        { label: "天氣問問", href: "/projects/weather-assistant" },
        { label: "數字辨識筆記", href: "/projects/handwriting-notebook" },
      ],
    },
    {
      id: "fullstack",
      title: "全端開發",
      en: "Full-stack Development",
      summary: "從銀行專案的前後端實作，到本網站的開發與部署",
      skills: ["JavaScript", "Java", "React", "React Native", "MySQL", "Firebase", "AWS", "Git"],
      evidence: [
        { label: "北祥全端實習" },
        { label: "DeepLink", href: "/projects/deeplink" },
        { label: "本網站原始碼", href: "https://github.com/Yunyuhu/Yunyu-Web-DigitalProfile" },
      ],
    },
    {
      id: "immersive",
      title: "沉浸式與實體互動",
      en: "Immersive & Physical",
      summary: "整合 Unity 場景與 Arduino 感測，打造結合空間、敘事與觸覺的互動體驗",
      skills: ["Unity", "Arduino", "感測器整合", "對話設計"],
      evidence: [
        { label: "FlexiTouch", href: "/projects/flexitouch" },
        { label: "Memory Maze", href: "/projects/memory-maze" },
        { label: "Tears of Ancestors", href: "/projects/tears-of-ancestors" },
      ],
    },
    {
      id: "empathy",
      title: "共感互動與服務設計",
      en: "Empathetic Interaction Design",
      summary: "從使用者處境出發，重新設計服務流程、資訊架構與介面",
      skills: ["使用者研究", "服務設計", "資訊架構", "Figma"],
      evidence: [
        { label: "健保快易通", href: "/projects/nhi-app-redesign" },
        { label: "iHarbor", href: "/projects/iharbor" },
        { label: "政大場地管理系統", href: "/projects/nccu-venue-redesign" },
      ],
    },
  ];

  // 工作與教學合併成一條時間軸，由新到舊（進行中的排最前面）；每筆最多兩點，動詞開頭、有數字的放數字
  const experience = [
    {
      period: "2025.09–2025.12、2026.09–2026.12",
      role: "「人機互動設計」課程助教",
      org: "國立政治大學",
      tags: ["互動設計", "使用者研究", "使用者評估", "專題指導"],
      points: [
        "兩學期共支援 35 組、139 位學生的互動設計專題，涵蓋使用者研究、資訊架構、互動原型到使用者評估。",
        "批改作業並給予回饋，協助學生檢視需求、設計方案與測試結果是否一致。",
      ],
    },
    {
      period: "2025.07–2025.08",
      role: "設計研發組 實習生",
      org: "財團法人台灣設計研究院 TDRI",
      points: [
        "研究 AI 工具、RAG 與多 Agent 在設計領域的應用，比較技術、目標使用者與需求缺口，彙整為競品分析，並規劃 AI 協作使用情境。",
        "串接 AI API 進行評論情緒辨識與內容分類，把非結構化文字轉為可分析的資料。",
      ],
      tags: ["競品分析", "情境規劃", "AI API", "RAG 與多 Agent 研究"],
    },
    {
      period: "2025.03–2025.07",
      role: "UX 設計師",
      org: "FreeSEED R2｜台灣在地 LLM 計畫",
      points: [
        "負責社群主頁改版與社群遊戲設計，依使用者研究規劃介面流程與參與機制。",
        "將互動構想做成可操作的原型，作為團隊開發討論與使用者驗證的依據。",
      ],
      tags: ["使用者研究", "UI／UX 設計", "遊戲設計", "Figma"],
    },
    {
      period: "2025.02–2025.06",
      role: "「設計思考與人工智慧」課程助教",
      org: "國立政治大學",
      tags: ["設計思考", "AI 應用", "原型開發"],
      points: [
        "支援約 50 位學生的設計思考與 AI 應用實作，協助釐清使用情境與 AI 適合介入的任務。",
        "指導原型開發與實作除錯，協助學生完成可展示、可測試的應用原型。",
      ],
    },
    {
      period: "2024",
      role: "技術助教",
      org: "OpenHCI 24th",
      tags: ["Unity AR", "感測器整合", "技術指導"],
      points: ["指導學員團隊整合 Unity AR、LED 燈光與感測器，完成二手衣永續主題的多感官互動裝置《衣二衫 Action》。"],
      href: "/projects/secondhand-action",
    },
    {
      period: "2024.01–2024.06",
      role: "研究助理",
      org: "國立政治大學 MR 創意實驗室（周嘉年教授）",
      points: [
        "參與 AR 專案建置，整理相關文獻，並以 8th Wall（WebAR）與 Unity 測試不同的開發方式。",
        "負責程式開發，完成可操作的 AR 互動原型。",
      ],
      tags: ["AR", "Unity", "8th Wall", "原型開發"],
    },
    {
      period: "2023.09–2024.02",
      role: "研究助理",
      org: "國立政治大學 媒體心理實驗室（林日璇教授）",
      points: [
        "參與科技與幸福感相關研究，協助醫療主題新聞遊戲的使用者反應實驗，以及 VR 中的敬畏感（Awe）實驗。",
        "負責招募受試者、主持實驗與整理實驗資料。",
      ],
      tags: ["實驗執行", "受試者招募", "VR"],
    },
    {
      period: "2023.01–2023.08",
      role: "金融科技實習生（全端開發）",
      org: "北祥科技服務股份有限公司",
      points: [
        "參與銀行專案，用 React 開發前端、Java 撰寫 API，實作銀行客戶端功能的新增、修改與刪除。",
        "撰寫資訊架構文件與 UI 設計規格，作為開發協作的依據。",
      ],
      tags: ["React", "Java", "資訊架構", "UI 規格"],
    },
    {
      period: "2022.02–2022.06",
      role: "「行動裝置應用」課程助教",
      org: "天主教輔仁大學",
      tags: ["React Native", "行動應用", "程式除錯"],
      points: ["支援全班以 React Native 開發行動應用，負責課堂技術說明、實作指導與程式除錯。"],
    },
    {
      period: "2021",
      role: "系所工讀生（機房）",
      org: "輔仁大學 資訊管理學系",
      tags: ["電腦教室管理", "上機考監考"],
      points: [
        "管理系上電腦教室的進出登記，掌握教室與設備的使用狀況。",
        "協助程式設計上機考試監考，維持考場秩序與考試流程順暢。",
      ],
    },
  ];

  const data = {
    research: [
      {
        year: "2026",
        title: "碩士論文",
        description: "《探索協調意圖對人機協作的影響》Exploring the Effects of Coordination Intent on Human–AI Collaboration",
        details: [
          "以 2×2 組間實驗操弄人類與 AI 能否表達協調意圖，60 名參與者與 AI 完成 6 回合即時協作任務。",
          "自建實驗系統與分析工具，結合問卷、逐筆協作過程數據與訪談，提出人機協調的設計建議。",
        ],
        href: "/projects/coordination-intent-thesis",
      },
      {
        year: "2025.11",
        title: "2025 SNU–UTokyo–NCCU 三校聯合論文發表會（首爾）",
        description: "受國立政治大學推薦代表出席，與首爾大學、東京大學學生同場發表個人研究論文",
        details: ["發表碩士論文的研究成果，主題是人類與 AI 在即時協作中表達協調意圖的作用。"],
      },
      {
        year: "2025.08",
        title: "TAICHI'25 第十一屆台灣人機互動研討會",
        description: "發表碩士論文的研究架構構想",
        details: ["說明為何要研究人機協作中的協調意圖，以及規劃中的實驗設計與研究問題。"],
      },
      {
        year: "2024",
        title: "TAICHI'24 Demo｜Best Demo",
        description: "第十屆台灣人機互動研討會，展出 FlexiTouch 並獲選 Best Demo",
        details: [
          "以柔性材質的電阻變化同時偵測按壓與拉伸，即時轉為遊戲中的視覺與觸覺回饋。",
          "Demo 論文：FlexiTouch: Simultaneous stretching and pressing of the soft material, generating both visual and haptic feedback",
        ],
        href: "/projects/flexitouch",
      },
      {
        year: "2022.03",
        title: "科技部大專學生研究計畫",
        description: "《探索使用線上自主學習平台關鍵因素之個案研究》",
        details: ["以個案研究探討使用者使用線上自主學習平台的關鍵因素。"],
      },
      {
        year: "2021.12",
        title: "TANET 台灣網際網路研討會暨 NCS 全國計算機會議",
        description: "兩篇論文獲接受，受邀至東海大學發表，探討疫情期間的支付習慣與行動支付使用",
        details: ["《支付習慣影響數位振興券使用意願之研究》", "《疫情對行動支付使用情形之影響》"],
      },
    ],
    community: [
      {
        year: "2023",
        title: "DeepLink 營運公關與活動企劃",
        description: "協辦 25 場線上分享會、主辦 5 場分享會",
      },
      {
        year: "2019",
        title: "攝影社寒期攝影訓練營 總召",
        description: "籌辦 80 人、兩天一夜的攝影營隊",
      },
      { year: "2019", title: "攝影社 活動幹部" },
    ],
    awards: [
      { year: "2024", title: "TAICHI 2024 台灣人機互動研討會", description: "Best Demo｜FlexiTouch", href: "/projects/flexitouch" },
      { year: "2024", title: "League of VR Final 2024", description: "最佳技術獎｜FlexiTouch", href: "/projects/flexitouch" },
      { year: "2024", title: "InnoFest@ICI 2024", description: "受邀展出｜WallGuard 牆面危害 AI 辨識系統", href: "/projects/wallguard" },
      { year: "2024", title: "AI Junior Award 2024", description: "決選入圍｜iHarbor AI 長照資訊共享 App", href: "/projects/iharbor" },
      { year: "2023", title: "台灣大專院校創意遊戲設計競賽", description: "決選入圍｜Tears of Ancestors", href: "/projects/tears-of-ancestors" },
      { year: "2023", title: "文化科技發展協會「文化科技創意提案」", description: "獲兩間企業推薦，入圍協會獎決選" },
      { year: "2022", title: "大專院校資訊應用服務創新競賽", description: "資訊應用組 IPv4 第一名｜DeepLink", href: "/projects/deeplink" },
      { year: "2022", title: "全國大專院校智慧創新暨跨域整合創作競賽", description: "最佳注目獎｜DeepLink", href: "/projects/deeplink" },
      { year: "2022", title: "輔仁大學資訊管理學系 畢業專題", description: "專題優秀組別獎｜DeepLink", href: "/projects/deeplink" },
    ],
  };

  return (
    <div className="w-full h-full bg-sheet flex flex-col justify-start items-center rounded-2xl py-8 sm:py-12 px-4 sm:px-6 overflow-y-auto">
      <div className="flex flex-col w-full">
        <div className="flex flex-wrap items-center justify-between gap-3 max-w-5xl">
          <h1 className="min-w-0 text-2xl font-semibold text-ink">
            關於我 / About me<Fragment id="about" />
          </h1>
          <ResumeButton />
        </div>
        <p className="text-sm text-ink-2 mt-2">
          從人與科技的互動中尋找靈感，這裡記錄著我一路走來的足跡。
        </p>
        <div className="w-full h-px bg-line mt-4" />
      </div>

      <div className="sm:px-2 py-8 space-y-8 text-ink w-full max-w-5xl">
        <Introduction />

        {/* 學歷：橫向三欄，用細豎線分隔、不加外框；期間是灰色小字，GPA 是一行內文，整區不用青綠色。
            上方一條「現在 → 2019」的細時間線：捲到這裡時線由左往右畫出，三欄跟著由今到古依序淡入，只播一次。
            三欄共用列高（subgrid），GPA 對齊在同一條線上；手機上改成上下三段 */}
        <section>
          <h2 className="font-semibold mb-4">學歷 / Education</h2>
          <motion.div initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.3 }}>
            <div aria-hidden="true" className="mb-4 flex items-center gap-3 text-xs text-ink-3">
              <span>現在</span>
              <motion.span
                className="h-px flex-1 origin-left bg-line"
                variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } } }}
              />
              <span className="tabular-nums">2019</span>
            </div>
            <div className="grid divide-y divide-line sm:grid-cols-3 sm:grid-rows-[repeat(6,auto)] sm:divide-x sm:divide-y-0">
              {EDUCATION.map((edu, i) => (
                <motion.div
                  key={edu.school}
                  variants={{
                    hidden: { opacity: 0, y: 8 },
                    shown: { opacity: 1, y: 0, transition: { duration: 0.4, delay: 0.2 + i * 0.15, ease: [0.22, 1, 0.36, 1] } },
                  }}
                  className="py-4 first:pt-0 last:pb-0 sm:row-span-6 sm:grid sm:grid-rows-subgrid sm:gap-y-0 sm:px-5 sm:py-0 sm:first:pl-0 sm:last:pr-0"
                >
                  <p className="text-xs text-ink-3 tabular-nums">{edu.period}</p>
                  <p className="mt-1 text-sm font-semibold text-ink">{edu.school}</p>
                  <p className="text-sm text-ink-2">{edu.program}</p>
                  <p className="mt-0.5 text-xs leading-snug text-ink-3">{edu.en}</p>
                  <p className="mt-2 text-sm text-ink-2">
                    GPA <span className="font-semibold text-ink tabular-nums">{edu.gpa}</span>（{edu.grade}）
                  </p>
                  <ul className="mt-2 space-y-1 text-xs leading-relaxed text-ink-3">
                    {edu.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Skills & Research：方向與技術互相對應，滑過任一邊會畫出連線 */}
        <section>
          <h2 className="font-semibold mb-4">專長與研究方向 / Skills & Research</h2>
          <SkillMap areas={focusAreas} groups={skillGroups} />
        </section>

        {/* TABS */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Mobile dropdown */}
          <div className="block sm:hidden">
            <select
              id="tab-select"
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value)}
              className="w-full border border-line bg-sheet text-ink text-sm rounded-lg p-2 mb-4"
            >
              {TABS.map((tab) => (
                <option key={tab.value} value={tab.value}>{tab.label}</option>
              ))}
            </select>
          </div>

          {/* Desktop tabs：底線式分頁列，內容直接接在下方，不另外包框 */}
          <div className="hidden sm:block">
            <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-none border-b border-line bg-transparent p-0 mb-5">
              {TABS.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="-mb-px h-auto flex-none gap-1.5 rounded-none border-0 border-b-2 border-transparent px-3 pb-2 pt-1 text-ink-3 hover:text-ink dark:text-ink-3 data-[state=active]:border-teal-600 data-[state=active]:bg-transparent data-[state=active]:text-mark data-[state=active]:shadow-none dark:data-[state=active]:border-teal-300 dark:data-[state=active]:bg-transparent dark:data-[state=active]:text-mark"
                >
                  <tab.icon aria-hidden="true" strokeWidth={1.75} />
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value="work">
            <EntryList items={experience} />
          </TabsContent>
          <TabsContent value="research">
            <EntryList items={data.research} />
          </TabsContent>
          <TabsContent value="awards">
            <YearGroups items={data.awards} />
          </TabsContent>
          <TabsContent value="community">
            <EntryList items={data.community} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
