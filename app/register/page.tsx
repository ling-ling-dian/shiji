import Link from "next/link";

const text: Record<string, string> = {
  name: "名字用 1 到 16 个字。",
  password: "密码用 6 到 32 位。",
  taken: "这个名字已经注册了。去登录。",
};

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main>
      <h1>注册</h1>
      <p className="lead">原来的园子在名字「莳记」下面。第一次用这个名字注册，就是给它设密码，盆还在。用别的名字，会是一个新的空园子。</p>
      {error && text[error] ? <p className="banner">{text[error]}</p> : null}
      <form className="panel" action="/api/session" method="post">
        <input type="hidden" name="intent" value="register" />
        <label htmlFor="name">名字</label>
        <input id="name" name="name" maxLength={16} required />
        <label htmlFor="password">密码</label>
        <input id="password" name="password" type="password" maxLength={32} required />
        <button className="button wide" type="submit">
          注册
        </button>
      </form>
      <p className="hint">
        <Link href="/login">已有账号，去登录</Link>
      </p>
    </main>
  );
}
