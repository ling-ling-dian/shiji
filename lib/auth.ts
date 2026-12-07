import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { accountByToken, addCity, deleteSession, findAccountByName, insertAccount, insertSession, setPassword } from "./db";
import type { Account } from "./types";

const scryptAsync = promisify(scrypt);
const cookieName = "shiji_session";

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = (await scryptAsync(password, salt, 32)) as Buffer;
  return `${salt}:${hash.toString("hex")}`;
}

export async function checkPassword(password: string, stored: string | null) {
  if (!stored) return false;
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const next = (await scryptAsync(password, salt, 32)) as Buffer;
  const previous = Buffer.from(hash, "hex");
  if (next.length !== previous.length) return false;
  return timingSafeEqual(next, previous);
}

export function validName(name: string) {
  const length = [...name].length;
  return length >= 1 && length <= 16;
}

export function validPassword(password: string) {
  return password.length >= 6 && password.length <= 32;
}

export async function startSession(accountId: number) {
  const token = randomBytes(16).toString("hex");
  await insertSession(token, accountId);
  const jar = await cookies();
  jar.set(cookieName, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await deleteSession(token);
  jar.delete(cookieName);
}

export async function requireUser(): Promise<Account> {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  const account = token ? await accountByToken(token) : null;
  if (!account) redirect("/login");
  return account;
}

export async function registerAccount(name: string, password: string) {
  const existing = await findAccountByName(name);
  const passwordHash = await hashPassword(password);
  if (existing?.passwordHash) return "taken" as const;
  if (existing) {
    await setPassword(existing.id, passwordHash);
    await startSession(existing.id);
    return "ok" as const;
  }
  const id = await insertAccount(name, passwordHash);
  await addCity(id, "上海", 31.23, 121.47);
  await startSession(id);
  return "ok" as const;
}

export async function loginAccount(name: string, password: string) {
  const existing = await findAccountByName(name);
  if (!existing || !(await checkPassword(password, existing.passwordHash))) return false;
  await startSession(existing.id);
  return true;
}
