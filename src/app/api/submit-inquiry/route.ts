import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const propertyId = Number(body.property_id);
    const buyerName = String(body.buyer_name || "").trim();
    const buyerPhone = String(body.buyer_phone || "").trim();
    const message = String(body.message || "").trim();

    if (!Number.isInteger(propertyId) || propertyId <= 0) {
      return NextResponse.json(
        { error: "Invalid property." },
        { status: 400 }
      );
    }

    if (buyerName.length < 2 || buyerName.length > 80) {
      return NextResponse.json(
        { error: "Please enter a valid name." },
        { status: 400 }
      );
    }

    const phone = buyerPhone.replace(/[\s-]/g, "");

    if (!/^(?:\+91)?[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid Indian mobile number." },
        { status: 400 }
      );
    }

    if (message.length > 1000) {
      return NextResponse.json(
        { error: "Message must be under 1000 characters." },
        { status: 400 }
      );
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!
    );
    const authHeader = request.headers.get("authorization");

let userId: string | null = null;

if (authHeader?.startsWith("Bearer ")) {
  const token = authHeader.substring(7);

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);

  if (!authError && user) {
    userId = user.id;
  }
}
    const { data: property, error: propertyError } = await supabase
      .from("properties")
      .select("id")
      .eq("id", propertyId)
      .single();

    if (propertyError) {
  console.error("Property lookup failed:", propertyError);

  return NextResponse.json(
    { error: "Unable to verify property." },
    { status: 500 }
  );
}

if (!property) {
  return NextResponse.json(
    { error: "Property not found." },
    { status: 404 }
  );
}

    const { error } = await supabase
  .from("buyer_inquiries")
  .insert({
    user_id: userId,
    property_id: propertyId,
    buyer_name: buyerName,
    buyer_phone: phone,
    message: message || null,
    status: "new",
  });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: "Inquiry submitted successfully!",
    });
  } catch (error) {
    console.error("Inquiry submission error:", error);

    return NextResponse.json(
      { error: "Unable to submit inquiry. Please try again." },
      { status: 500 }
    );
  }
}