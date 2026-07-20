import { NextResponse } from "next/server";
import { getGileLookups } from "@/lib/services/gile.service";

/**
 * Read-only lookup endpoint that hydrates the GILE (Group / Institute /
 * Location / Education Type) + Application Stage dropdowns used by the
 * Prompt Block and Workflow Rule builder screens.
 */
export async function GET() {
  try {
    const lookups = await getGileLookups();
    return NextResponse.json({ success: true, data: lookups });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to load GILE lookup data." },
      { status: 500 }
    );
  }
}
