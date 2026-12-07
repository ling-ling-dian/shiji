import { redirect } from "next/navigation";
import { saveSettings, selectCity } from "@/lib/db";
import { geocode } from "@/lib/weather";

export async function POST(request: Request) {
  const form = await request.formData();
  const intent = String(form.get("intent") || "add");
  if (intent === "select") {
    await selectCity(String(form.get("id") || ""));
    redirect("/season");
  }
  const city = String(form.get("city") || "").trim();
  if (!city || [...city].length > 32) redirect("/season?error=city");
  let point: { latitude: number; longitude: number } | null = null;
  try {
    point = await geocode(city);
  } catch {
    point = null;
  }
  if (!point) redirect("/season?error=city");
  try {
    await saveSettings(city, point.latitude, point.longitude);
  } catch {
    redirect("/season?error=save");
  }
  redirect("/season");
}
