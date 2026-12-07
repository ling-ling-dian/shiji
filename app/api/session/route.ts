import { redirect } from "next/navigation";
import { endSession, loginAccount, registerAccount, validName, validPassword } from "@/lib/auth";

export async function POST(request: Request) {
  const form = await request.formData();
  const intent = String(form.get("intent") || "");
  if (intent === "logout") {
    await endSession();
    redirect("/login");
  }
  const name = String(form.get("name") || "").trim();
  const password = String(form.get("password") || "");
  const back = intent === "register" ? "/register" : "/login";
  if (!validName(name)) redirect(`${back}?error=name`);
  if (!validPassword(password)) redirect(`${back}?error=password`);
  if (intent === "register") {
    const result = await registerAccount(name, password);
    if (result === "taken") redirect("/register?error=taken");
    redirect("/");
  }
  const ok = await loginAccount(name, password);
  if (!ok) redirect("/login?error=mismatch");
  redirect("/");
}
