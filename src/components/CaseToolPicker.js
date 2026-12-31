"use client";

import { useState } from "react";

// 選工具：左邊是使用者的問法，右邊是工具，只畫出目前這一句選到的那條線；下方是模型產生的要求。
// asks[].tool 是 tools 的索引。問法每列高 3rem，工具平分同樣的總高，線的位置才算得準
export default function CaseToolPicker({ asks, tools }) {
  const [active, setActive] = useState(0);
  const { tool: picked, input } = asks[active];
  const span = asks.length / tools.length; // 一個工具占幾列問法的高度
  const askY = active * 100 + 50;
  const toolY = (picked + 0.5) * span * 100;

  return (
    <div className="overflow-hidden rounded-2xl ring-1 ring-line">
      <div className="grid grid-cols-[minmax(0,1.4fr)_2.5rem_minmax(0,1fr)] px-4 py-4 sm:grid-cols-[minmax(0,1.25fr)_minmax(6rem,1fr)_minmax(0,0.75fr)] sm:px-9 sm:py-7">
        <ul>
          {asks.map((ask, i) => (
            <li key={ask.text}>
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={`flex h-12 w-full items-center justify-between gap-3 rounded-sm text-left text-[13px] leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 sm:text-base ${
                  i === active ? "font-semibold text-ink" : "text-ink-3"
                }`}
              >
                {ask.text}
                <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full transition-colors ${i === active ? "bg-teal-600 dark:bg-teal-300" : "bg-ink-3/25"}`} />
              </button>
            </li>
          ))}
        </ul>
        <div className="relative" aria-hidden="true">
          <svg viewBox={`0 0 100 ${asks.length * 100}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path
              key={active}
              d={`M0 ${askY} C 55 ${askY}, 45 ${toolY}, 100 ${toolY}`}
              vectorEffect="non-scaling-stroke"
              strokeWidth="2"
              className="fill-none stroke-teal-600 duration-300 animate-in fade-in dark:stroke-teal-300"
            />
          </svg>
        </div>
        <ul>
          {tools.map((tool, i) => (
            <li
              key={tool.name}
              style={{ height: `${span * 3}rem` }}
              className={`flex items-center gap-2 text-[13px] transition-colors sm:gap-3 sm:text-base ${i === picked ? "font-semibold text-mark" : "text-ink-3"}`}
            >
              <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full transition-colors ${i === picked ? "bg-teal-600 dark:bg-teal-300" : "bg-ink-3/25"}`} />
              {tool.name}
            </li>
          ))}
        </ul>
      </div>
      <div className="grid gap-3 bg-sheet-2 px-4 py-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] sm:gap-12 sm:px-9 sm:py-7" aria-live="polite">
        <div>
          <p className="text-xs font-medium text-mark">{tools[picked].name}</p>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{tools[picked].detail}</p>
        </div>
        <div>
          <p className="text-xs text-ink-3">模型產生的要求</p>
          <pre className="mt-1.5 min-h-[5.75rem] whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-ink sm:text-sm">{`${tools[picked].id}\n${input}`}</pre>
        </div>
      </div>
    </div>
  );
}
