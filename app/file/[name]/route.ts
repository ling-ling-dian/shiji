import { readFile } from "node:fs/promises";
import path from "node:path";

const types: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const base = path.basename(name);
  const ext = path.extname(base).toLowerCase();
  if (!/^[a-z0-9-]+$/.test(path.basename(base, ext)) || !types[ext]) {
    return new Response(null, { status: 404 });
  }
  try {
    const file = await readFile(path.join(process.cwd(), "uploads", base));
    return new Response(file, {
      headers: {
        "Content-Type": types[ext],
        "Cache-Control": "public, max-age=60",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
