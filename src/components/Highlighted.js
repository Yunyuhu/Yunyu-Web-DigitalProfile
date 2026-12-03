// 自述中用 **…** 標記的重點：螢光筆式底色（只塗文字下半部），換行時每一行各自上色；顏色跟著晝夜切換（globals.css 的 --highlight）
export default function Highlighted({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <mark
        key={i}
        className="bg-transparent bg-[linear-gradient(transparent_55%,var(--highlight)_55%)] box-decoration-clone px-0.5 font-medium text-ink"
      >
        {part.slice(2, -2)}
      </mark>
    ) : (
      part
    )
  );
}
