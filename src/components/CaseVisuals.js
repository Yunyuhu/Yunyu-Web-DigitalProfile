import Image from "next/image";
import CaseBars from "@/components/CaseBars";
import CaseMapping from "@/components/CaseMapping";
import CaseToolPicker from "@/components/CaseToolPicker";
import CaseWalkthrough from "@/components/CaseWalkthrough";

// 案例研究各章節的視覺，依 visual.type 選一種。欄位說明見 data/projects.js
const columns = (count) => (count >= 4 ? "grid-cols-2 sm:grid-cols-4" : count === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2");

const Chips = ({ items, tone = "gray" }) => (
  <ul className="mt-2 flex flex-wrap gap-1.5">
    {items.map((item) => (
      <li
        key={item}
        className={`rounded-full px-2 py-0.5 text-[11px] ${tone === "teal" ? "border border-teal-200 bg-mark-soft text-teal-900 dark:border-teal-300/30 dark:text-teal-100" : "bg-sheet-2 text-ink-2"}`}
      >
        {item}
      </li>
    ))}
  </ul>
);

// 大數字，排成一條以細豎線分隔的數字帶（不用卡片、上下不加橫線），每個數字可以附自己的資料來源
const Stats = ({ items }) => (
  <dl className={`grid gap-y-5 ${columns(items.length)} sm:divide-x sm:divide-line`}>
    {items.map((stat) => (
      <div key={stat.label} className="sm:px-5 sm:first:pl-0">
        <dt className="text-2xl font-semibold tabular-nums text-ink sm:text-3xl">{stat.value}</dt>
        <dd className="mt-1 text-sm leading-snug text-ink-2">{stat.label}</dd>
        {stat.source && <dd className="mt-1.5 text-[11px] leading-snug text-ink-3">{stat.source}</dd>}
      </div>
    ))}
  </dl>
);

// 成果清單：獎項、發表等，一列一項；左右兩欄，列與列之間用細橫線分開才對得齊（上下不另加框線）
const List = ({ items }) => (
  <ul className="divide-y divide-line">
    {items.map((item) => (
      <li key={item.label} className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[10rem_1fr] sm:gap-4">
        <span className="font-semibold text-mark">{item.value}</span>
        <span className="text-sm leading-relaxed text-ink-2">{item.label}</span>
      </li>
    ))}
  </ul>
);

// 範圍：場域、對象、範圍等，左標籤、右內容；列與列之間用細橫線分開，左右兩欄才對得齊（上下不另加框線）
const Scope = ({ items }) => (
  <dl className="divide-y divide-line">
    {items.map((item) => (
      <div key={item.label} className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[7rem_1fr] sm:gap-4">
        <dt className="pt-0.5 text-xs font-medium text-mark">{item.label}</dt>
        <dd>
          <p className="font-semibold leading-snug text-ink">{item.value}</p>
          {item.chips && <Chips items={item.chips} />}
        </dd>
      </div>
    ))}
  </dl>
);

// 調研方法：依序排成一條數字帶，每個方法的規模用大數字；沒有確切數字的方法只寫名稱
const Methods = ({ items }) => (
  <ol className={`grid gap-y-5 ${columns(items.length)} sm:divide-x sm:divide-line`}>
    {items.map((item) => (
      <li key={item.label} className="sm:px-5 sm:first:pl-0">
        {item.value && (
          <p className="text-2xl font-semibold tabular-nums text-ink">
            {item.value}
            {item.unit && <span className="ml-1 text-xs font-normal text-ink-3">{item.unit}</span>}
          </p>
        )}
        <p className="mt-1 text-sm font-semibold text-ink">{item.label}</p>
        {item.detail && <p className="mt-1 text-xs leading-snug text-ink-3">{item.detail}</p>}
      </li>
    ))}
  </ol>
);

// 流程：每一步寫做了什麼、用了什麼；左邊步驟、右邊說明，步驟之間用細橫線分開才對得齊（上下不另加框線）
const Flow = ({ steps }) => (
  <ol className="divide-y divide-line">
    {steps.map((step, i) => (
      <li key={step.title} className="grid gap-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[11rem_1fr] sm:gap-4">
        <div className="flex items-start gap-2.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-semibold tabular-nums text-white dark:bg-teal-300 dark:text-teal-950">
            {i + 1}
          </span>
          <p className="pt-0.5 font-semibold leading-snug text-ink">{step.title}</p>
        </div>
        <div>
          <p className="text-sm leading-relaxed text-ink-2">{step.detail}</p>
          {step.tools && <Chips items={step.tools} tone="teal" />}
        </div>
      </li>
    ))}
  </ol>
);

// 控制權的兩端：「人類主導」和「AI 自動執行」各有文獻指出的限制，問題都出在兩邊之間少了一條雙向管道。
// 中間畫兩支箭頭，就是本研究要補的東西：人向 AI 傳達意圖、AI 向人說明接下來要做什麼；
// 箭頭往下接到本研究。手機上兩端左右並排，箭頭移到兩端下方、橫跨整行
const Pole = ({ title, detail, cite, className = "" }) => (
  <div className={`pb-5 ${className}`}>
    <p className="font-semibold text-ink">{title}</p>
    <p className="mt-1 text-sm leading-relaxed text-ink-2">{detail}</p>
    <p className="mt-1.5 text-[11px] text-ink-3">{cite}</p>
  </div>
);

const Arrowhead = ({ flip }) => (
  <svg viewBox="0 0 8 10" aria-hidden="true" className={`h-2.5 w-2 shrink-0 fill-current ${flip ? "-mr-px rotate-180" : "-ml-px"}`}>
    <path d="M0 0 L8 5 L0 10 z" />
  </svg>
);

const BridgeArrow = ({ label, flip }) => (
  <div>
    <div className={`flex items-center text-teal-600 dark:text-teal-300 ${flip ? "flex-row-reverse" : ""}`}>
      <span className="h-0.5 flex-1 rounded-full bg-current" />
      <Arrowhead flip={flip} />
    </div>
    <p className="mt-1 text-center text-xs text-ink-2">{label}</p>
  </div>
);

const Spectrum = ({ left, right, bridge, gap }) => (
  <div>
    <div className="grid grid-cols-2 gap-x-5 md:grid-cols-[minmax(0,1fr)_12rem_minmax(0,1fr)] md:gap-x-8">
      <Pole {...left} className="md:order-1" />
      <Pole {...right} className="md:order-3" />
      {/* 雙向箭頭：本研究要補上的管道；下方的線接到本研究 */}
      <div className="col-span-2 flex flex-col md:order-2 md:col-span-1 md:pt-1">
        <BridgeArrow label={bridge[0]} />
        <div className="mt-3">
          <BridgeArrow label={bridge[1]} flip />
        </div>
        <span aria-hidden="true" className="mx-auto mt-3 min-h-5 w-0.5 flex-1 bg-teal-600 dark:bg-teal-300" />
      </div>
    </div>
    <div className="rounded-xl bg-mark-soft px-5 py-4 sm:px-6">
      <p className="text-xs font-medium text-mark">{gap.label}</p>
      <p className="mt-1 text-lg font-semibold text-ink">{gap.title}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{gap.detail}</p>
    </div>
  </div>
);

// 協調關係示意：人與 AI 之間的箭頭
const RelationArrows = ({ kind, accent }) => {
  const color = "currentColor"; // 顏色跟著外層的文字色，晝夜各用自己的青綠與灰
  const id = `arrow-${kind}-${accent ? "a" : "g"}`;
  return (
    <svg viewBox="0 0 80 40" className={`h-10 w-20 ${accent ? "text-teal-600 dark:text-teal-300" : "text-ink-3"}`} aria-hidden>
      <defs>
        <marker id={id} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L8,4 L0,8 z" fill={color} />
        </marker>
      </defs>
      {kind === "one-way" && <line x1="6" y1="20" x2="72" y2="20" stroke={color} strokeWidth="2" markerEnd={`url(#${id})`} />}
      {kind !== "one-way" && <line x1="6" y1="13" x2="72" y2="13" stroke={color} strokeWidth="2" markerEnd={`url(#${id})`} />}
      {kind === "mutual" && <line x1="74" y1="27" x2="8" y2="27" stroke={color} strokeWidth="2" markerEnd={`url(#${id})`} />}
      {kind === "confirm" && (
        <line x1="74" y1="27" x2="8" y2="27" stroke={color} strokeWidth="2" strokeDasharray="4 3" markerEnd={`url(#${id})`} />
      )}
    </svg>
  );
};

const Relations = ({ items }) => (
  <div className={`grid gap-3 ${columns(items.length)}`}>
    {items.map((item) => (
      <div key={item.title} className={`rounded-xl border p-4 ${item.accent ? "border-teal-600 bg-mark-soft dark:border-teal-300/50" : "border-line"}`}>
        <div className="flex items-center justify-center gap-1 py-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-xs font-semibold text-sheet">人</span>
          <RelationArrows kind={item.kind} accent={item.accent} />
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-xs font-semibold text-sheet">AI</span>
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-2 font-semibold text-ink">
          {item.title}
          {item.tag && (
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${item.accent ? "bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950" : "bg-sheet-2 text-ink-2"}`}>
              {item.tag}
            </span>
          )}
        </p>
        <p className="mt-1 text-sm leading-snug text-ink-2">{item.detail}</p>
      </div>
    ))}
  </div>
);

// 2×2 矩陣：上方是欄的條件，左側是列的條件
const Matrix = ({ rows, cols, cells }) => (
  <div className="grid grid-cols-[4.5rem_1fr_1fr] gap-2 sm:grid-cols-[6.5rem_1fr_1fr]">
    <span />
    {cols.map((col) => (
      <p key={col} className="pb-1 text-center text-xs font-medium text-ink-3">
        {col}
      </p>
    ))}
    {rows.map((row, r) => [
      <p key={row} className="self-center text-xs font-medium leading-snug text-ink-3">
        {row}
      </p>,
      ...cells[r].map((cell) => (
        <div key={cell.title} className="rounded-xl border border-line px-3 py-4 text-center">
          <p className="font-semibold text-ink">{cell.title}</p>
          <p className="mt-0.5 text-xs text-ink-3">{cell.detail}</p>
        </div>
      )),
    ])}
  </div>
);

// 比例光譜：例如墨水太稀、適中、太稠
const Scale = ({ items, caption }) => (
  <div>
    <div className="grid gap-[2px] overflow-hidden rounded-xl text-center" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((item) => (
        <div key={item.label} className={`px-2 py-4 ${item.accent ? "bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950" : "bg-sheet-2 text-ink"}`}>
          <p className="text-sm font-semibold">{item.label}</p>
          <p className={`mt-1 text-xs leading-snug ${item.accent ? "text-teal-50 dark:text-teal-900" : "text-ink-2"}`}>{item.rule}</p>
        </div>
      ))}
    </div>
    {caption && <p className="mt-2 text-xs leading-relaxed text-ink-3">{caption}</p>}
  </div>
);

const Table = ({ head, rows, caption }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">
      <thead className="border-b border-line">
        <tr className="text-xs text-ink-3">
          {head.map((cell) => (
            <th key={cell} className="whitespace-nowrap py-2.5 pr-4 font-medium">
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {rows.map((row) => (
          <tr key={row[0]} className="align-top">
            {row.map((cell, j) => (
              <td key={j} className={`py-3 pr-4 leading-relaxed ${j === 0 ? "whitespace-nowrap font-medium text-ink" : "min-w-[10rem] text-ink-2"}`}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    {caption && <p className="pt-3 text-xs leading-relaxed text-ink-2">{caption}</p>}
  </div>
);

// 並排的說明：欄與欄之間用細豎線分隔，和數字統計同一種排法；重點那一欄的標題用青綠色。手機上改成上下排、用細橫線分開
const Cards = ({ items }) => (
  <div className={`grid divide-y divide-line ${items.length >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"} sm:divide-x sm:divide-y-0`}>
    {items.map((item) => (
      <div key={item.title} className="py-3 first:pt-0 last:pb-0 sm:px-5 sm:py-0 sm:first:pl-0 sm:last:pr-0">
        <p className={`font-semibold ${item.accent ? "text-mark" : "text-ink"}`}>{item.title}</p>
        <p className="mt-1 text-sm leading-snug text-ink-2">{item.detail}</p>
      </div>
    ))}
  </div>
);

const Tags = ({ title, items }) => (
  <div>
    {title && <p className="mb-2 text-sm font-semibold text-ink">{title}</p>}
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} className="rounded-full border border-teal-200 bg-mark-soft px-3 py-1 text-sm text-teal-900 dark:border-teal-300/30 dark:text-teal-100">
          {item}
        </li>
      ))}
    </ul>
  </div>
);

const Figure = ({ src, alt, caption }) => (
  <figure>
    <div className="overflow-hidden rounded-xl border border-line bg-sheet-2">
      <Image src={src} alt={alt} sizes="(min-width: 1024px) 860px, 100vw" className="h-auto w-full dark:brightness-[0.85]" />
    </div>
    {caption && <figcaption className="mt-2 text-xs leading-relaxed text-ink-3">{caption}</figcaption>}
  </figure>
);

export default function CaseVisual({ visual: v }) {
  switch (v.type) {
    case "stats":
      return <Stats items={v.items} />;
    case "bars":
      return <CaseBars title={v.title} items={v.items} max={v.max} source={v.source} />;
    case "mapping":
      return <CaseMapping leftTitle={v.leftTitle} rightTitle={v.rightTitle} left={v.left} right={v.right} />;
    case "scope":
      return <Scope items={v.items} />;
    case "methods":
      return <Methods items={v.items} />;
    case "flow":
      return <Flow steps={v.steps} />;
    case "walkthrough":
      return <CaseWalkthrough steps={v.steps} sequence={v.sequence} initial={v.initial} label={v.label} />;
    case "tools":
      return <CaseToolPicker asks={v.asks} tools={v.tools} />;
    case "spectrum":
      return <Spectrum left={v.left} right={v.right} bridge={v.bridge} gap={v.gap} />;
    case "list":
      return <List items={v.items} />;
    case "relations":
      return <Relations items={v.items} />;
    case "matrix":
      return <Matrix rows={v.rows} cols={v.cols} cells={v.cells} />;
    case "scale":
      return <Scale items={v.items} caption={v.caption} />;
    case "table":
      return <Table head={v.head} rows={v.rows} caption={v.caption} />;
    case "cards":
      return <Cards items={v.items} />;
    case "tags":
      return <Tags title={v.title} items={v.items} />;
    case "image":
      return <Figure src={v.src} alt={v.alt} caption={v.caption} />;
    default:
      return null;
  }
}
