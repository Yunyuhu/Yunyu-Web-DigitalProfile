import { CookieSettingsButton } from "@/components/CookieConsent";
import { GA_ID } from "@/lib/consent";

export const metadata = { title: "隱私權與 Cookie 政策｜胡芸毓的數位履歷" };

const UPDATED = "2026 年 12 月 4 日";
const GA_COOKIE = `_ga_${GA_ID.replace(/^G-/, "")}`;

// 左邊項目、右邊說明，列與列之間用細橫線對齊（和案例頁的範圍說明同一種寫法）
const DATA = [
  { label: "瀏覽統計", by: "Google Analytics 4", detail: "看了哪些頁面、點了哪些作品、從哪裡連進來，以及裝置類型與大略地區。不會知道你的姓名或聯絡方式。" },
  { label: "主機紀錄", by: "Vercel", detail: "網站主機為了傳送網頁與防範攻擊，會處理 IP 位址等連線紀錄。" },
  { label: "寄信給我", by: "Email", detail: "你的 email 與信件內容只用來回覆你。" },
];

const STORAGE = [
  { label: `_ga、${GA_COOKIE}`, by: "Cookie", detail: "Google Analytics 用來計算訪客數，保存 2 年。" },
  { label: "cookie-consent、theme、yunyu-fragments", by: "localStorage", detail: "記住你的統計選擇、晝夜模式與標題旁記號的收集進度，只存在你的瀏覽器。" },
];

const LINK = "text-mark underline decoration-teal-300 decoration-1 underline-offset-4 hover:decoration-2 dark:decoration-teal-300/40";

const Section = ({ id, title, children }) => (
  <section aria-labelledby={id} className="mt-10 first:mt-8">
    <h2 id={id} className="text-lg font-semibold text-ink">
      {title}
    </h2>
    <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink-2">{children}</div>
  </section>
);

const Rows = ({ items, mono }) => (
  <dl className="divide-y divide-line">
    {items.map((item) => (
      <div key={item.label} className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[12rem_1fr] sm:gap-4">
        <dt>
          <span className={`block text-ink ${mono ? "font-mono text-[13px]" : "font-medium"}`}>{item.label}</span>
          <span className="block text-xs text-ink-3">{item.by}</span>
        </dt>
        <dd>{item.detail}</dd>
      </div>
    ))}
  </dl>
);

// 隱私權與 Cookie 政策：只寫訪客需要知道的——記錄了什麼、怎麼拒絕、誰處理。著作權在側欄底部，聯絡方式在側欄
export default function Privacy() {
  return (
    <div className="w-full h-full bg-sheet text-ink flex flex-col justify-start items-center rounded-2xl py-8 sm:py-12 px-4 sm:px-6 overflow-y-auto">
      <div className="flex flex-col w-full">
        <h1 className="text-2xl font-semibold text-ink">隱私權與 Cookie 政策 / Privacy</h1>
        <p className="mt-2 text-sm text-ink-2">最後更新：{UPDATED}</p>
        <div className="w-full h-px bg-line mt-4" />
      </div>

      <div className="w-full max-w-3xl self-start pb-6">
        <Section id="data" title="會記錄哪些資料">
          <p>網站沒有會員或表單，不會要求你輸入個人資料。會記錄的只有：</p>
          <Rows items={DATA} />
        </Section>

        <Section id="cookies" title="Cookie 與瀏覽器儲存">
          <Rows items={STORAGE} mono />
        </Section>

        <Section id="opt-out" title="不想被統計">
          <p>
            網站預設會統計瀏覽。按「不同意」就會停止，已寫入的統計 cookie 也會刪除；也可以安裝{" "}
            <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className={LINK}>
              Google Analytics 停用外掛程式
            </a>
            。
          </p>
          <CookieSettingsButton />
        </Section>

        <Section id="use" title="資料怎麼使用">
          <p>
            只用來了解哪些作品被看過；網站上的訪客數與愛心數，也是從這裡讀出的整體數字。網站沒有廣告，也不販售資料。資料由 Google 與 Vercel
            處理，可能存放在台灣以外，依{" "}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className={LINK}>
              Google
            </a>{" "}
            與{" "}
            <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className={LINK}>
              Vercel
            </a>{" "}
            的隱私權政策處理。
          </p>
        </Section>

      </div>
    </div>
  );
}
