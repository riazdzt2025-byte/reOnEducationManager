import { NextResponse } from "next/server";
import { ensureDatabaseReady, getDatabaseStatus } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureDatabaseReady();
  } catch {
    const status = getDatabaseStatus();
    return NextResponse.json(status, { status: 503 });
  }
  const status = getDatabaseStatus();
  const safeStatus = {
    ...status,
    // Never return connection details to the browser.
    error: status.error,
  };
  const httpStatus = status.configured && !status.connected ? 503 : 200;
  return NextResponse.json(safeStatus, { status: httpStatus });
}
