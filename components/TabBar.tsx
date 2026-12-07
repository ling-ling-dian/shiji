"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function TabBar() {
  const path = usePathname();
  const today = path === "/";
  const garden = path === "/garden" || (path.startsWith("/garden/") && path !== "/garden/new");
  const adding = path === "/garden/new";
  const guide = path.startsWith("/guide");
  const season = path.startsWith("/season");
  return (
    <nav className="tabbar" aria-label="页面">
      <Link href="/" className={today ? "active" : undefined} aria-current={today ? "page" : undefined}>
        <HomeIcon />
        今日
      </Link>
      <Link href="/garden" className={garden ? "active" : undefined} aria-current={garden ? "page" : undefined}>
        <LeafIcon />
        我的园
      </Link>
      <Link href="/garden/new" className={adding ? "fab active" : "fab"} aria-label="添一盆" aria-current={adding ? "page" : undefined}>
        <PlusIcon />
      </Link>
      <Link href="/guide" className={guide ? "active" : undefined} aria-current={guide ? "page" : undefined}>
        <BookIcon />
        图鉴
      </Link>
      <Link href="/season" className={season ? "active" : undefined} aria-current={season ? "page" : undefined}>
        <SunIcon />
        时令
      </Link>
    </nav>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
    </svg>
  );
}

function LeafIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 19c8 0 14-8 14-14-6 0-14 6-14 14Z" />
      <path d="M8 16c2-3 4-5 8-7" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H20v16H7.5A2.5 2.5 0 0 0 5 21.5V5.5Z" />
      <path d="M5 19.2A2.5 2.5 0 0 1 7.5 17H20" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
    </svg>
  );
}
