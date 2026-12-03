// 晝夜模式：預設跟隨訪客系統的深淺色，側欄的切換鈕可手動改，選擇記在 localStorage。
// 一頁式履歷（/resume）一律淺色，列印才不會出問題。
//
// THEME_READY：全站各頁都有夜間樣式了，所以是 true，訪客會跟隨系統、也看得到切換鈕。
// 之後若新增頁面還沒做夜間樣式，可以先改回 false，訪客就一律看到淺色。
// 開發時在網址加 ?theme=dark 或 ?theme=light 可以強制預覽，同一個分頁內換頁會沿用（記在 sessionStorage）
export const THEME_READY = true;

const STORE_KEY = "theme";
const PREVIEW_KEY = "theme-preview";

const read = (storage, key) => {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

const write = (storage, key, value) => {
  try {
    storage.setItem(key, value);
  } catch {
    // 無痕模式或封鎖儲存空間時就不記住，不影響切換
  }
};

const isTheme = (value) => value === "dark" || value === "light";

export const inPreview = () => isTheme(read(sessionStorage, PREVIEW_KEY));

// 訪客自己選過的；沒選過就是 null，代表跟隨系統
export const storedTheme = () => {
  const preview = read(sessionStorage, PREVIEW_KEY);
  if (isTheme(preview)) return preview;
  if (!THEME_READY) return null;
  const stored = read(localStorage, STORE_KEY);
  return isTheme(stored) ? stored : null;
};

export const systemTheme = () => (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

export const resolveTheme = (pathname) => {
  if (pathname.startsWith("/resume")) return "light";
  if (!THEME_READY && !inPreview()) return "light";
  return storedTheme() ?? systemTheme();
};

export const applyTheme = (theme) => {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
};

export const saveTheme = (theme) => {
  if (inPreview()) write(sessionStorage, PREVIEW_KEY, theme);
  else write(localStorage, STORE_KEY, theme);
};

// 放在 <head> 最前面、畫面出現前就執行，避免重新整理時先閃一下白底；邏輯和上面的 resolveTheme 相同
export const themeScript = `(function(){try{
var ready=${THEME_READY};
var q=new URLSearchParams(location.search).get("theme");
if(q==="dark"||q==="light")sessionStorage.setItem("${PREVIEW_KEY}",q);
var p=sessionStorage.getItem("${PREVIEW_KEY}");
var preview=p==="dark"||p==="light";
var s=localStorage.getItem("${STORE_KEY}");
var t="light";
if(location.pathname.indexOf("/resume")!==0&&(ready||preview)){
t=preview?p:(s==="dark"||s==="light")?s:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
}
if(t==="dark")document.documentElement.classList.add("dark");
document.documentElement.style.colorScheme=t;
}catch(e){}})();`;
