import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!
  );
}

async function verifyUser(request: Request) {
  const supabase = getSupabase();

  const authHeader = request.headers.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return { supabase, user: null };
  }

  const token = authHeader.substring(7);

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);

  if (error || !user) {
    return { supabase, user: null };
  }

  return { supabase, user };
}

// GET: Load buyer's enquiries
export async function GET(request: Request) {
  try {
    const { supabase, user } = await verifyUser(request);

    if (!user) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    const { data, error } = await supabase
      .from("buyer_inquiries")
      .select(`
        id,
        property_id,
        buyer_name,
        message,
        status,
        created_at,
        properties (
          title,
          district,
          state
        )
      `)
      .eq("user_id", user.id)
      .eq("buyer_hidden", false)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ inquiries: data });

  } catch (error) {
    console.error("My inquiries error:", error);

    return NextResponse.json(
      { error: "Unable to load your enquiries." },
      { status: 500 }
    );
  }
}

// DELETE: Hide buyer's enquiry
export async function DELETE(request: Request) {
  try {
    const { supabase, user } = await verifyUser(request);

    if (!user) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const inquiryId = Number(body.inquiryId);

    if (!Number.isInteger(inquiryId) || inquiryId <= 0) {
      return NextResponse.json(
        { error: "Invalid enquiry ID." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("buyer_inquiries")
      .update({ buyer_hidden: true })
      .eq("id", inquiryId)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { error: "Enquiry not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Enquiry removed successfully.",
    });

  } catch (error) {
    console.error("Remove enquiry error:", error);

    return NextResponse.json(
      { error: "Unable to remove enquiry." },
      { status: 500 }
    );
  }
}