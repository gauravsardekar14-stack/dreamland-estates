import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const requiredFields = [
      "title",
      "property_type",
      "area",
      "area_unit",
      "price",
      "state",
      "district",
      "seller_name",
      "seller_phone",
    ];

    for (const field of requiredFields) {
      const value = formData.get(field);

      if (!value || String(value).trim() === "") {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        );
      }
    }

    const area = Number(formData.get("area"));
    const price = Number(formData.get("price"));

    if (
      !Number.isFinite(area) || area <= 0 ||
      !Number.isFinite(price) || price <= 0
    ) {
      return NextResponse.json(
        { error: "Invalid area or price" },
        { status: 400 }
      );
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!
    );
    const authHeader = request.headers.get("authorization");

if (!authHeader?.startsWith("Bearer ")) {
  return NextResponse.json(
    { error: "Please login before submitting a property." },
    { status: 401 }
  );
}

const token = authHeader.substring(7);

const { data: { user }, error: authError } =
  await supabase.auth.getUser(token);

if (authError || !user) {
  return NextResponse.json(
    { error: "Invalid session. Please login again." },
    { status: 401 }
  );
}
    const files = formData.getAll("images") as File[];

    if (files.length > 5) {
      return NextResponse.json(
        { error: "Maximum 5 photos are allowed." },
        { status: 400 }
      );
    }

    const imageUrls: string[] = [];

    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Each photo must be smaller than 5 MB." },
          { status: 400 }
        );
      }

      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        return NextResponse.json(
          { error: "Only JPG, PNG and WEBP photos are allowed." },
          { status: 400 }
        );
      }

      const filePath = `${crypto.randomUUID()}`;

      const { error: uploadError } = await supabase.storage
        .from("property-images")
        .upload(filePath, await file.arrayBuffer(), {
          contentType: file.type,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage
        .from("property-images")
        .getPublicUrl(filePath);

      imageUrls.push(data.publicUrl);
    }

    const { error } = await supabase
      .from("property_submissions")
      .insert({
        user_id: user.id,
        title: String(formData.get("title")).trim(),
        description: formData.get("description") || null,
        property_type: formData.get("property_type"),
        state: String(formData.get("state")).trim(),
        district: String(formData.get("district")).trim(),
        city: formData.get("city") || null,
        village: formData.get("village") || null,
        area,
        area_unit: formData.get("area_unit"),
        price,
        road_access: formData.get("road_access") === "true",
        water_available: formData.get("water_available") === "true",
        electricity_available: formData.get("electricity_available") === "true",
        seller_name: String(formData.get("seller_name")).trim(),
        seller_phone: String(formData.get("seller_phone")).trim(),
        images: imageUrls,
        status: "pending",
      });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      message: "Property submitted successfully!",
    });

  } catch (error) {
    console.error("Property submission error:", error);

    return NextResponse.json(
      { error: "Unable to submit property. Please try again." },
      { status: 500 }
    );
  }
}