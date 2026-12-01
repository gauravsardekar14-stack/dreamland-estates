import { NextResponse } from "next/server";
import { verifyAdmin } from "../../../../lib/admin-auth";

export async function GET(request: Request) {
  const isAdmin = await verifyAdmin(request);

  return NextResponse.json({ isAdmin });
}