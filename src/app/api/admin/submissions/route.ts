import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { verifyAdmin } from "../../../../lib/admin-auth";

export async function GET(request: Request) {
  const isAdmin = await verifyAdmin(request);

  if (!isAdmin) {
    return NextResponse.json(
      { error: "Unauthorized access." },
      { status: 401 }
    );
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!
  );

  const { data, error } = await supabase
    .from("property_submissions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Seller submissions error:", error);

    return NextResponse.json(
      { error: "Unable to load seller submissions." },
      { status: 500 }
    );
  }

  return NextResponse.json({ submissions: data });
}