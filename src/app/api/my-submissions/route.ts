import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(request: Request) {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!
    );

    const authHeader = request.headers.get("authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: "Invalid session." },
        { status: 401 }
      );
    }

    const { data, error } = await supabase
      .from("property_submissions")
      .select(
        "id, title, state, district, city, village, price, status, created_at"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json({ properties: data });

  } catch (error) {
    console.error("My submissions error:", error);

    return NextResponse.json(
      { error: "Unable to load your properties." },
      { status: 500 }
    );
  }
}
export async function DELETE(request: Request) {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!
    );

    const authHeader = request.headers.get("authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: "Invalid session." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const propertyId = Number(body.propertyId);

    if (!Number.isInteger(propertyId) || propertyId <= 0) {
      return NextResponse.json(
        { error: "Invalid property ID." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("property_submissions")
      .update({ status: "removed" })
      .eq("id", propertyId)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return NextResponse.json(
        { error: "Property not found or you don't own it." },
        { status: 404 }
      );
    }
    const { error: propertyError } = await supabase
  .from("properties")
  .update({ is_active: false })
  .eq("submission_id", propertyId);

if (propertyError) {
  console.error("Public property removal error:", propertyError);

  return NextResponse.json(
    { error: "Unable to hide property from public listings." },
    { status: 500 }
  );
}
    return NextResponse.json({
      success: true,
      message: "Property removed successfully.",
    });

  } catch (error) {
    console.error("Remove property error:", error);

    return NextResponse.json(
      { error: "Unable to remove property." },
      { status: 500 }
    );
  }
}
