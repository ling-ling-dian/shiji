import Link from "next/link";

const text: Record<string, string> = {
  name: "名字用 1 到 16 个字。",
  password: "密码用 6 到 32 位。",
  mismatch: "名字或密码不对。还没设过密码的话，去注册。",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main>
      <h1>登录</h1>
      <p className="lead">进来才能看到自己的园子。</p>
      {error && text[error] ? <p className="banner">{text[error]}</p> : null}
      <form className="panel" action="/api/session" method="post">
        <input type="hidden" name="intent" value="login" />
        <label htmlFor="name">名字</label>
        <input id="name" name="name" maxLength={16} required />
        <label htmlFor="password">密码</label>
        <input id="password" name="password" type="password" maxLength={32} required />
        <button className="button wide" type="submit">
          登录
        </button>
      </form>
      <p className="hint">
        <Link href="/register">没有账号，去注册</Link>
      </p>
    </main>
  );
}
