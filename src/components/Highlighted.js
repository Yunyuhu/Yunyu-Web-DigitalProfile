// 自述中用 **…** 標記的重點：螢光筆式底色（只塗文字下半部），換行時每一行各自上色
export default function Highlighted({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <mark
        key={i}
        className="bg-transparent bg-[linear-gradient(transparent_55%,#ccfbf1_55%)] box-decoration-clone px-0.5 font-medium text-gray-900"
      >
        {part.slice(2, -2)}
      </mark>
    ) : (
      part
    )
  );
}
