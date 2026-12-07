"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "今日" },
  { href: "/garden", label: "我的园" },
  { href: "/guide", label: "图鉴" },
  { href: "/season", label: "时令" },
];

export function TabBar() {
  const path = usePathname();
  return (
    <nav className="tabbar" aria-label="页面">
      {tabs.map((tab) => {
        const active = tab.href === "/" ? path === "/" : path.startsWith(tab.href);
        return (
          <Link key={tab.href} href={tab.href} className={active ? "active" : undefined} aria-current={active ? "page" : undefined}>
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
