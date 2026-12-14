import { db } from "@/db";
import { activities } from "@/db/schema";
import { getWorkspaceForRequest } from "@/lib/data";
import { readHostRadar } from "@/lib/radar";

export const dynamic = "force-dynamic";

/**
 * ORBIT Radar returns only values measured on the real ORBIT host process.
 * Client-side device capabilities are read in the browser via official Web APIs.
 */
export async function GET() {
  try {
    const { userId } = await getWorkspaceForRequest();
    const host = await readHostRadar();

    await db
      .insert(activities)
      .values({ userId, title: "Radar sampled live host metrics", kind: "radar" })
      .catch(() => undefined);

    return Response.json({
      ok: true,
      host,
      note: "Values are measured from the running ORBIT host process. No simulated specifications.",
    });
  } catch (error) {
    console.error("radar failed", error);
    return Response.json({ ok: false, error: "Radar unavailable" }, { status: 500 });
  }
}
