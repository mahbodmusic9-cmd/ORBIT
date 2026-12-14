import { getWorkspaceForRequest } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { workspace, userId } = await getWorkspaceForRequest();
    return Response.json({ ok: true, userId, workspace });
  } catch (error) {
    console.error("orbit workspace failed", error);
    return Response.json({ ok: false, error: "Workspace unavailable" }, { status: 500 });
  }
}
