// PDF 下載後的檔名。Vercel 會自動附上網址裡的檔名（例如 zh.pdf），蓋掉連結的 download 設定，所以在這裡指定
const PDF_NAMES = {
  "/resume/zh.pdf": "胡芸毓_履歷.pdf",
  "/resume/zh-photo.pdf": "胡芸毓_履歷.pdf",
  "/resume/en.pdf": "Yunyu_Hu_Resume.pdf",
  "/resume/en-photo.pdf": "Yunyu_Hu_Resume.pdf",
  "/resume/both.pdf": "胡芸毓_履歷_中英文.pdf",
  "/resume/both-photo.pdf": "胡芸毓_履歷_中英文.pdf",
  "/Yunyu_Hu_Portfolio_AI.pdf": "胡芸毓_作品集_AI應用.pdf",
};

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return Object.entries(PDF_NAMES).map(([source, name]) => ({
      source,
      headers: [{ key: "Content-Disposition", value: `inline; filename*=UTF-8''${encodeURIComponent(name)}` }],
    }));
  },
  // 水母與蜥蜴機器人合併成一個專案後，舊網址轉到新頁
  async redirects() {
    return [
      { source: "/projects/jellyfish-robot", destination: "/projects/jellyfish-lizard-robots", permanent: true },
      { source: "/projects/lizard-robot", destination: "/projects/jellyfish-lizard-robots", permanent: true },
    ];
  },
};

export default nextConfig;
