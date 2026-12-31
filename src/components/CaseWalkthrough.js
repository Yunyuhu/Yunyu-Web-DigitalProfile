"use client";

import { useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";

// 分步圖：上方選步驟，下方一次只看一步，左邊一句說明（note 是補充的小字）、右邊一個畫面。
// 所有步驟疊在同一格，高度固定，切換時版面不會跳。sequence 為 true 時有先後順序，走過的步驟會留色並顯示「下一步」

const Mark = ({ ok }) =>
  ok ? (
    <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-mark" strokeWidth={2.5} />
  ) : (
    <X aria-hidden="true" className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" strokeWidth={2.5} />
  );

const Status = ({ ok, children }) => (
  <p className="flex items-center gap-1.5 text-sm text-ink-2">
    <Mark ok={ok} />
    {children}
  </p>
);

// 對話：user 靠右、app 靠左
const Chat = ({ lines, status }) => (
  <div className="w-full space-y-3">
    {lines.map((line) => (
      <p
        key={line.text}
        className={`w-fit max-w-full rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed sm:px-5 sm:text-base ${
          line.user ? "ml-auto rounded-br-sm bg-teal-700 text-white dark:bg-teal-300 dark:text-teal-950" : "rounded-bl-sm bg-sheet text-ink ring-1 ring-line"
        }`}
      >
        {line.text}
      </p>
    ))}
    {status && (
      <div className="flex justify-end pt-1">
        <Status ok={status.ok}>{status.text}</Status>
      </div>
    )}
  </div>
);

// 二選一：選中的亮起來
const Choice = ({ options }) => (
  <ul className="w-full space-y-3">
    {options.map((option) => (
      <li key={option.from} className={`grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-line pb-3 text-[15px] last:border-0 last:pb-0 sm:text-lg ${option.on ? "font-semibold text-ink" : "text-ink-3"}`}>
        <span>{option.from}</span>
        <ArrowRight aria-hidden="true" className={`h-4 w-4 ${option.on ? "text-mark" : ""}`} />
        <span className={`w-[8.5rem] sm:w-40 ${option.on ? "text-mark" : ""}`}>{option.to}</span>
      </li>
    ))}
  </ul>
);

const Code = ({ code }) => <pre className="w-full whitespace-pre-wrap break-words font-mono text-[13px] leading-loose text-ink sm:text-[15px]">{code}</pre>;

// 帳本式的算式：最後一列是結果，下面畫雙線
const Ledger = ({ rows, status }) => (
  <div className="w-full">
    {status && (
      <div className="mb-4">
        <Status ok>{status}</Status>
      </div>
    )}
    <dl className="tabular-nums">
      {rows.map((row, i) => {
        const last = i === rows.length - 1;
        return (
          <div key={row[0]} className={`flex items-baseline justify-between py-2 ${last ? "border-t border-ink-3 pt-3 text-xl font-semibold text-ink sm:text-2xl" : "text-base text-ink-2 sm:text-lg"}`}>
            <dt className={last ? "text-base sm:text-lg" : ""}>{row[0]}</dt>
            <dd className={last ? "border-b-4 border-double border-teal-600 pb-0.5 dark:border-teal-300" : ""}>{row[1]}</dd>
          </div>
        );
      })}
    </dl>
  </div>
);

// 逐項結果：左邊內容、右邊判斷
const Results = ({ rows }) => (
  <ul className="w-full divide-y divide-line">
    {rows.map((row) => (
      <li key={row.text} className="flex items-center justify-between gap-4 py-3 text-[15px] first:pt-0 last:pb-0 sm:text-base">
        <span className="tabular-nums text-ink">{row.text}</span>
        <span className="flex shrink-0 items-center gap-1.5 text-sm text-ink-2">
          <Mark ok={row.ok} />
          {row.result}
        </span>
      </li>
    ))}
  </ul>
);

const SCREENS = { chat: Chat, choice: Choice, code: Code, ledger: Ledger, results: Results };

export default function CaseWalkthrough({ steps, sequence = false, initial = 0, label }) {
  const [active, setActive] = useState(initial);
  const last = active === steps.length - 1;

  return (
    <div className="overflow-hidden rounded-2xl ring-1 ring-line">
      <div role="group" aria-label={label} className="grid gap-x-1.5 px-5 pt-5 sm:gap-x-2.5 sm:px-9 sm:pt-7" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step, i) => {
          const on = i === active;
          return (
            <button
              key={step.title}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(i)}
              className="group pb-4 text-left focus-visible:outline-none sm:pb-5"
            >
              <span
                className={`block h-[3px] rounded-full transition-colors duration-300 group-focus-visible:ring-2 group-focus-visible:ring-teal-400 ${
                  on || (sequence && i < active) ? "bg-teal-600 dark:bg-teal-300" : "bg-ink-3/20 group-hover:bg-ink-3/50"
                }`}
              />
              <span className={`mt-2.5 block text-[13px] leading-snug transition-colors sm:text-[15px] ${on ? "font-semibold text-ink" : "text-ink-3 group-hover:text-ink"}`}>{step.title}</span>
            </button>
          );
        })}
      </div>

      <div className="grid bg-sheet-2" aria-live="polite">
        {steps.map((step, i) => {
          const Screen = SCREENS[step.screen.kind];
          return (
            <div
              key={step.title}
              className={`col-start-1 row-start-1 grid gap-7 px-5 py-7 transition-opacity duration-300 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] sm:gap-12 sm:px-9 sm:py-11 ${
                i === active ? "opacity-100" : "invisible opacity-0"
              }`}
            >
              <div className="flex flex-col">
                <p className="text-xs font-medium text-mark">{step.by}</p>
                <p className="mt-2 text-base leading-relaxed text-ink sm:text-[17px] sm:leading-[1.8]">{step.text}</p>
                {step.note && <p className="mt-3 text-[13px] leading-relaxed text-ink-2 sm:text-sm sm:leading-relaxed">{step.note}</p>}
                {sequence && (
                  <button
                    type="button"
                    onClick={() => setActive(last ? 0 : active + 1)}
                    className="mt-5 flex w-fit items-center gap-1.5 rounded-sm text-sm font-medium text-mark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 sm:mt-auto sm:pt-6"
                  >
                    {last ? "從頭看" : "下一步"}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="flex min-h-40 items-center sm:min-h-48">
                <Screen {...step.screen} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
