import { NextResponse } from "next/server";
import { ensureDatabaseReady, getDatabaseStatus } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureDatabaseReady();
  const status = getDatabaseStatus();
  const safeStatus = {
    ...status,
    // Never return connection details to the browser.
    error: status.error,
  };
  const httpStatus = status.configured && !status.connected ? 503 : 200;
  return NextResponse.json(safeStatus, { status: httpStatus });
}
