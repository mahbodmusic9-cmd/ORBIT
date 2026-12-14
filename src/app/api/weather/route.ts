import { getWorkspaceForRequest } from "@/lib/data";
import { getWeather } from "@/lib/live";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const cityParam = url.searchParams.get("city");
  try {
    const { workspace } = await getWorkspaceForRequest();
    const city = cityParam || workspace.prefs.city || "tehran";
    const weather = await getWeather(city, url.searchParams.get("refresh") === "1");
    return Response.json({ ok: true, weather });
  } catch (error) {
    console.error("weather failed", error);
    return Response.json({ ok: false, error: "Weather unavailable" }, { status: 503 });
  }
}
