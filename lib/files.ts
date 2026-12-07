import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const types: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function saveUpload(file: File, stem: string) {
  const ext = types[file.type];
  if (!ext || file.size <= 0 || file.size > 5 * 1024 * 1024 || !/^[a-z0-9-]+$/.test(stem)) return null;
  const name = `${stem}.${ext}`;
  const dir = path.join(process.cwd(), "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return name;
}
