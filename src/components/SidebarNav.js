"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { UserCircle, Croissant, LayoutDashboard, BookOpenCheck } from "lucide-react";

const NAV_ITEMS = [
  { href: "/about", label: "關於我", en: "About Me", icon: UserCircle },
  { href: "/projects", label: "專案", en: "Projects", icon: LayoutDashboard },
  { href: "/research", label: "研究與活動", en: "Research & Activities", icon: BookOpenCheck },
  { href: "/interests", label: "興趣", en: "Interests", icon: Croissant },
];

// 各尺寸都是同一份直式選單（圖示、中文、英文）。選單是一組緊湊的列，不是一張張卡片；
// 目前頁面以滑動的淡青底標示，滑過其他項目只換淺一階的底色
export default function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="flex w-full flex-col gap-1">
      {NAV_ITEMS.map(({ href, label, en, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`group relative w-full rounded-lg transition-colors ${active ? "" : "hover:bg-sheet-2"}`}
          >
            {active && (
              <motion.span
                layoutId="nav-active"
                className="absolute inset-0 rounded-lg bg-mark-soft"
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
            <span className="relative flex h-12 items-center gap-3 px-3">
              <Icon
                aria-hidden="true"
                strokeWidth={1.75}
                className={`h-[18px] w-[18px] shrink-0 transition-colors ${active ? "text-mark" : "text-ink-3 group-hover:text-ink-2"}`}
              />
              <span className="flex flex-col leading-tight">
                <span className={`text-sm font-medium ${active ? "text-ink" : "text-ink-2 group-hover:text-ink"}`}>{label}</span>
                <span className="text-xs text-ink-3">{en}</span>
              </span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
