import { getAssetHistory, getMarketSnapshot } from "@/lib/live";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const force = url.searchParams.get("refresh") === "1";
  const historyKey = url.searchParams.get("history");

  try {
    if (historyKey) {
      const history = await getAssetHistory(historyKey);
      return Response.json({ ok: true, history });
    }
    const snapshot = await getMarketSnapshot(force);
    return Response.json({ ok: true, ...snapshot });
  } catch (error) {
    console.error("market failed", error);
    return Response.json(
      { ok: false, error: "Market data unavailable", quotes: [], sources: [], fetchedAt: new Date().toISOString() },
      { status: 503 },
    );
  }
}
