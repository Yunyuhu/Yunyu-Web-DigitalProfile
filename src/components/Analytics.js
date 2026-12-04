import Script from "next/script";
import { CONSENT_EVENT, CONSENT_KEY, GA_ID } from "@/lib/consent";

// Google Analytics 4：評估 ID 會出現在網頁原始碼，屬公開資訊；要換 ID 可設環境變數 NEXT_PUBLIC_GA_ID
// 只在正式網址載入，本機開發與 Vercel 的預覽網址都不計入；換頁由 GA4 的「依瀏覽器記錄變更網頁」自動記錄
// 預設統計、可以拒絕：訪客沒按「不同意」就照常載入 GA；按了「不同意」之後不載入、不寫 cookie，各處的 window.gtag?.() 也不送出事件
// 排除本人：開一次任何頁面加上 ?notrack=1，這台瀏覽器之後都不記錄；?notrack=0 恢復
const IS_LIVE = process.env.NODE_ENV === "production" && (process.env.VERCEL_ENV ?? "production") === "production";

const init = `(function () {
  var ID = ${JSON.stringify(GA_ID)};
  try {
    var notrack = new URLSearchParams(location.search).get('notrack');
    if (notrack === '1') localStorage.setItem('ga-notrack', '1');
    if (notrack === '0') localStorage.removeItem('ga-notrack');
    if (localStorage.getItem('ga-notrack') === '1') window['ga-disable-' + ID] = true;
  } catch (e) {}
  var started = false;
  function start() {
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }
  var choice = null;
  try { choice = localStorage.getItem(${JSON.stringify(CONSENT_KEY)}); } catch (e) {}
  if (choice !== 'denied') start();
  window.addEventListener(${JSON.stringify(CONSENT_EVENT)}, function (e) {
    if (e.detail === 'granted') start();
  });
})();`;

export default function Analytics() {
  if (!GA_ID || !IS_LIVE) return null;

  return (
    <Script id="ga4-init" strategy="afterInteractive">
      {init}
    </Script>
  );
}
