"use client";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  const text = error.message.includes("初始化")
    ? "数据库还没准备好。在项目目录运行 npm run db:setup。"
    : "这一页没打开。先回今日再试一次。";
  return (
    <main>
      <h1>没打开</h1>
      <p className="place">{text}</p>
      <div className="actions">
        <button type="button" onClick={reset}>
          再试一次
        </button>
      </div>
    </main>
  );
}
