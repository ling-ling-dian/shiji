import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <h1>没有这一页</h1>
      <p className="place">回到今天的照料。</p>
      <div className="actions">
        <Link className="button" href="/">
          回今日
        </Link>
      </div>
    </main>
  );
}
