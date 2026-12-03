// 少數地方只需要幾張作品封面（例如專長地圖的預告），從這裡拿，不必載入整份 projects.js，頁面才不會變重。
// 圖檔和 projects.js 裡的 image 是同一張；專案換封面時，這裡記得一起換
import ThesisImg from "@/image/projects/thesis-defense.jpg";
import WallImg from "@/image/projects/wall-ai.png";
import WeatherAssistantImg from "@/image/projects/weather-assistant.jpg";
import HandwritingImg from "@/image/projects/handwriting-notebook.jpg";

export const projectCovers = {
  "coordination-intent-thesis": ThesisImg,
  wallguard: WallImg,
  "weather-assistant": WeatherAssistantImg,
  "handwriting-notebook": HandwritingImg,
};
