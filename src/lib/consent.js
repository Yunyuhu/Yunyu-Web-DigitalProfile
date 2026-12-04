// 統計同意：預設照常用 Google Analytics 統計，訪客按「不同意」就停止，並刪掉統計用的 cookie。
// 選擇記在這台瀏覽器的 localStorage（cookie-consent = granted 或 denied，沒選過是空的）。選擇改變時送出 cookie-consent 事件，
// Analytics 的初始化腳本沒看到 denied 就載入 GA；隱私權政策頁的「打開 Cookie 設定」送出 cookie-consent-open，重新打開視窗
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-5LFP4FWF5J";
export const CONSENT_KEY = "cookie-consent";
export const CONSENT_EVENT = "cookie-consent";
export const OPEN_EVENT = "cookie-consent-open";

const NOTRACK_KEY = "ga-notrack"; // 本人加 ?notrack=1 排除自己的瀏覽，見 Analytics

const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export function readConsent() {
  const value = read(CONSENT_KEY);
  return value === "granted" || value === "denied" ? value : null;
}

// 不同意時刪掉 GA 已經寫入的 cookie（_ga、_ga_ 開頭），網域寫法不一，三種都試
const clearGaCookies = () => {
  const host = window.location.hostname;
  document.cookie
    .split(";")
    .map((pair) => pair.split("=")[0].trim())
    .filter((name) => name === "_ga" || name.startsWith("_ga_") || name === "_gid")
    .forEach((name) => {
      for (const domain of ["", host, `.${host}`]) {
        document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
      }
    });
};

export function saveConsent(value) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {}
  // 不同意：這一頁之後的統計立刻停止，並清掉 cookie；同意：解除停用（本人排除的瀏覽器除外）
  window[`ga-disable-${GA_ID}`] = value === "denied" || read(NOTRACK_KEY) === "1";
  if (value === "denied") clearGaCookies();
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}

export const openConsentSettings = () => window.dispatchEvent(new Event(OPEN_EVENT));
