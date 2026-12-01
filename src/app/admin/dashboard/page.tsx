"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

type Inquiry = {
  id: number;
  property_id: number | null;
  buyer_name: string;
  buyer_phone: string;
  message: string | null;
  status: string;
  created_at: string;
};
type Submission = {
  id: number;
  title: string;
  property_type: string;
  seller_name: string;
  seller_phone: string;
  state: string;
  district: string;
  city: string | null;
  village: string | null;
  area: number;
  area_unit: string;
  price: number;
  description: string | null;
  images: string[] | null;
  status: string;
  created_at: string;
};
export default function AdminDashboard() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [error, setError] = useState("");
  const [approvingId, setApprovingId] = useState<number | null>(null);
  const [rejectingId, setRejectingId] = useState<number | null>(null);
const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    async function checkAdmin() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/admin");
        return;
      }

      setAdminEmail(data.user.email || "");

      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;

      if (!token) {
        router.replace("/admin");
        return;
      }

      const response = await fetch("/api/admin/inquiries", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        setError("You are not authorized to access the admin dashboard.");
        setLoading(false);
        return;
      }

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Unable to load inquiries.");
        setLoading(false);
        return;
      }

      setInquiries(result.inquiries || []);
      const submissionsResponse = await fetch("/api/admin/submissions", {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

const submissionsResult = await submissionsResponse.json();

if (!submissionsResponse.ok) {
  setError(submissionsResult.error || "Unable to load seller submissions.");
  setLoading(false);
  return;
}

setSubmissions(submissionsResult.submissions || []);
      setLoading(false);
    }

    checkAdmin();
  }, [router]);
  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/admin");
  }
  async function handleApprove(submissionId: number) {
  setApprovingId(submissionId);
  setActionMessage("");

  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;

    if (!token) {
      throw new Error("Please log in again.");
    }

    const response = await fetch("/api/admin/approve-submission", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ id: submissionId }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Approval failed.");
    }

    setSubmissions((previous) =>
      previous.map((submission) =>
        submission.id === submissionId
          ? { ...submission, status: "approved" }
          : submission
      )
    );

    setActionMessage("Property approved and published successfully!");
  } catch (error) {
    setActionMessage(
      error instanceof Error ? error.message : "Something went wrong."
    );
  } finally {
    setApprovingId(null);
  }
}
async function handleReject(submissionId: number) {
  if (!window.confirm("Are you sure you want to reject this property?")) {
    return;
  }

  setRejectingId(submissionId);
  setActionMessage("");

  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;

    if (!token) {
      throw new Error("Please log in again.");
    }

    const response = await fetch("/api/admin/reject-submission", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ id: submissionId }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Rejection failed.");
    }

    setSubmissions((previous) =>
      previous.map((submission) =>
        submission.id === submissionId
          ? { ...submission, status: "rejected" }
          : submission
      )
    );

    setActionMessage("Property submission rejected successfully!");
  } catch (error) {
    setActionMessage(
      error instanceof Error ? error.message : "Something went wrong."
    );
  } finally {
    setRejectingId(null);
  }
}
  if (loading) {
    return <div className="p-10 text-center">Checking admin access...</div>;
  }

  if (error) {
    return (
      <div className="p-10 text-center text-red-600">
        {error}
        <button
          onClick={handleLogout}
          className="ml-4 rounded bg-blue-950 px-4 py-2 text-white"
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between bg-blue-950 px-6 py-5 text-white">
        <div>
          <h1 className="text-2xl font-bold">Dreamland Estates</h1>
          <p className="text-sm text-slate-300">Admin Dashboard</p>
        </div>

        <button
          onClick={handleLogout}
          className="rounded-lg bg-yellow-600 px-5 py-2 font-semibold"
        >
          Logout
        </button>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10">
        <h2 className="text-2xl font-bold text-blue-950">
          Welcome, Administrator!
        </h2>

        <p className="mt-2 text-slate-600">{adminEmail}</p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            "Property Listings",
            "Buyer Inquiries",
            "Seller Submissions",
            "Commission Management",
          ].map((item) => (
            <div key={item} className="rounded-xl bg-white p-8 shadow">
              <h3 className="text-xl font-bold text-blue-950">{item}</h3>
              <p className="mt-3 text-sm text-slate-500">
                Manage {item.toLowerCase()} here.
              </p>
            </div>
          ))}
        </div>

        <section className="mt-10 rounded-xl bg-white p-6 shadow">
          <h2 className="text-2xl font-bold text-blue-950">
            Buyer Inquiries ({inquiries.length})
          </h2>

          {inquiries.length === 0 ? (
            <p className="mt-5 text-slate-500">
              No buyer inquiries received yet.
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              {inquiries.map((inquiry) => (
                <div
                  key={inquiry.id}
                  className="rounded-lg border border-slate-200 p-5"
                >
                  <h3 className="text-lg font-bold text-blue-950">
                    {inquiry.buyer_name}
                  </h3>

                  <p className="mt-2 text-slate-700">
                    Phone: {inquiry.buyer_phone}
                  </p>

                  <p className="text-slate-700">
                    Property ID: {inquiry.property_id ?? "Unavailable"}
                  </p>

                  <p className="mt-2 text-slate-600">
                    Message: {inquiry.message || "No message"}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Status: {inquiry.status}
                  </p>

                  <p className="text-sm text-slate-500">
                    Date: {new Date(inquiry.created_at).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          )}
                </section>

        {/* SELLER SUBMISSIONS SECTION */}
        <section className="mt-10 rounded-xl bg-white p-6 shadow">
          <h2 className="text-2xl font-bold text-blue-950">
            Seller Submissions ({submissions.length})
          </h2>
        {actionMessage && (
  <p className="mt-4 rounded-lg bg-blue-50 p-3 font-medium text-blue-900">
    {actionMessage}
  </p>
)}
          {submissions.length === 0 ? (
            <p className="mt-5 text-slate-500">
              No seller submissions received yet.
            </p>
          ) : (
            <div className="mt-6 space-y-6">
              {submissions.map((submission) => (
                <div
                  key={submission.id}
                  className="rounded-lg border border-slate-200 p-5"
                >
                  <h3 className="text-xl font-bold text-blue-950">
                    {submission.title}
                  </h3>

                  <p className="mt-2 text-slate-700">
                    Seller: {submission.seller_name}
                  </p>

                  <p className="text-slate-700">
                    Phone: {submission.seller_phone}
                  </p>

                  <p className="mt-2 text-slate-700">
                    Location: {submission.village || submission.city || ""},{" "}
                    {submission.district}, {submission.state}
                  </p>

                  <p className="text-slate-700">
                    Type: {submission.property_type}
                  </p>

                  <p className="text-slate-700">
                    Area: {submission.area} {submission.area_unit}
                  </p>

                  <p className="text-slate-700">
                    Price: ₹{Number(submission.price).toLocaleString("en-IN")}
                  </p>

                  <p className="mt-2 text-slate-600">
                    Description: {submission.description || "No description"}
                  </p>

                  <p className="mt-2 font-semibold text-yellow-700">
                    Status: {submission.status}
                  </p>
                  {submission.status === "pending" && (
  <div className="mt-4 flex flex-wrap gap-3">
    <button
      onClick={() => handleApprove(submission.id)}
      disabled={approvingId === submission.id || rejectingId === submission.id}
      className="rounded-lg bg-green-600 px-5 py-2 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
    >
      {approvingId === submission.id ? "Approving..." : "Approve & Publish"}
    </button>

    <button
      onClick={() => handleReject(submission.id)}
      disabled={rejectingId === submission.id || approvingId === submission.id}
      className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
    >
      {rejectingId === submission.id ? "Rejecting..." : "Reject"}
    </button>
  </div>
)}

                  {submission.images?.length ? (
                    <div className="mt-4 flex flex-wrap gap-3">
                      {submission.images.map((url, index) => (
                        <img
                          key={index}
                          src={url}
                          alt={`Property ${index + 1}`}
                          className="h-28 w-36 rounded-lg object-cover"
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}