"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "今日", icon: "home" },
  { href: "/garden", label: "园子", icon: "leaf" },
  { href: "/garden/new", label: "添加", icon: "plus" },
  { href: "/guide", label: "图鉴", icon: "book" },
  { href: "/season", label: "时令", icon: "sun" },
] as const;

export function TabBar() {
  const path = usePathname();
  if (path === "/login" || path === "/register") return null;
  return (
    <div className="dock">
      <nav className="tabbar" aria-label="页面">
        {tabs.map((tab) => {
          const active = tab.href === "/" ? path === "/" : tab.href === "/garden" ? path === "/garden" || (path.startsWith("/garden/") && path !== "/garden/new") : path.startsWith(tab.href);
          return (
            <Link key={tab.href} href={tab.href} className={active ? "active" : undefined} aria-current={active ? "page" : undefined} aria-label={tab.label}>
              <Icon name={tab.icon} />
              {active ? <span>{tab.label}</span> : null}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function Icon({ name }: { name: (typeof tabs)[number]["icon"] }) {
  if (name === "home") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
      </svg>
    );
  }
  if (name === "leaf") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 19c8 0 14-8 14-14-6 0-14 6-14 14Z" />
        <path d="M8 16c2-3 4-5 8-7" />
      </svg>
    );
  }
  if (name === "plus") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 5v14M5 12h14" />
      </svg>
    );
  }
  if (name === "book") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H20v16H7.5A2.5 2.5 0 0 0 5 21.5V5.5Z" />
        <path d="M5 19.2A2.5 2.5 0 0 1 7.5 17H20" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
    </svg>
  );
}
