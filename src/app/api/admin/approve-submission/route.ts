import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { verifyAdmin } from "../../../../lib/admin-auth";

export async function POST(request: Request) {
  try {
    const isAdmin = await verifyAdmin(request);

    if (!isAdmin) {
      return NextResponse.json(
        { error: "Unauthorized access." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const submissionId = Number(body.id);

    if (!Number.isInteger(submissionId) || submissionId <= 0) {
      return NextResponse.json(
        { error: "Invalid submission ID." },
        { status: 400 }
      );
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!
    );

    const { data: submission, error: fetchError } = await supabase
      .from("property_submissions")
      .select("*")
      .eq("id", submissionId)
      .single();

    if (fetchError || !submission) {
      return NextResponse.json(
        { error: "Submission not found." },
        { status: 404 }
      );
    }

    if (submission.status !== "pending") {
      return NextResponse.json(
        { error: "This submission has already been reviewed." },
        { status: 400 }
      );
    }

    const { data: property, error: insertError } = await supabase
      .from("properties")
      .insert({
        submission_id: submission.id,
        title: submission.title,
        description: submission.description,
        property_type: submission.property_type,
        state: submission.state,
        district: submission.district,
        city: submission.city,
        village: submission.village,
        area: submission.area,
        area_unit: submission.area_unit,
        price: submission.price,
        road_access: submission.road_access,
        water_available: submission.water_available,
        electricity_available: submission.electricity_available,
        images: submission.images,
      })
      .select("id")
      .single();

    if (insertError) {
      console.error("Property approval error:", insertError);

      return NextResponse.json(
        { error: "Unable to publish property." },
        { status: 500 }
      );
    }

    const { error: updateError } = await supabase
      .from("property_submissions")
      .update({ status: "approved" })
      .eq("id", submissionId);

    if (updateError) {
      await supabase
        .from("properties")
        .delete()
        .eq("id", property.id);

      return NextResponse.json(
        { error: "Unable to update submission status." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Property approved and published successfully!",
      property_id: property.id,
    });
  } catch (error) {
    console.error("Approval error:", error);

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}