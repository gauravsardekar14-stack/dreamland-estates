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
      .select("id, status")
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

    const { error: updateError } = await supabase
      .from("property_submissions")
      .update({ status: "rejected" })
      .eq("id", submissionId)
      .eq("status", "pending");

    if (updateError) {
      console.error("Rejection error:", updateError);

      return NextResponse.json(
        { error: "Unable to reject submission." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Property submission rejected successfully!",
    });
  } catch (error) {
    console.error("Rejection error:", error);

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}