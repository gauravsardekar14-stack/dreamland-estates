"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type Property = {
  id: number;
  title: string;
  state: string;
  district: string;
  city: string | null;
  village: string | null;
  price: number;
  status: string;
  created_at: string | null;
};
type Inquiry = {
  id: number;
  property_id: number;
  buyer_name: string;
  message: string | null;
  status: string;
  created_at: string | null;
  properties: {
    title: string;
    district: string;
    state: string;
  } | null;
};
export default function AccountPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [properties, setProperties] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const handleRemoveProperty = async (propertyId: number) => {
  const confirmed = window.confirm(
    "Are you sure you want to remove this property?"
  );

  if (!confirmed) return;

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    router.replace("/login");
    return;
  }

  const response = await fetch("/api/my-submissions", {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ propertyId }),
  });

  const result = await response.json();

  if (!response.ok) {
    alert(result.error || "Unable to remove property.");
    return;
  }

  setProperties((current) =>
    current.filter((property) => property.id !== propertyId)
  );

  alert("Property removed successfully.");
};
const handleRemoveInquiry = async (inquiryId: number) => {
  const confirmed = window.confirm(
    "Are you sure you want to remove this enquiry?"
  );

  if (!confirmed) return;

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    router.replace("/login");
    return;
  }

  const response = await fetch("/api/my-inquiries", {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ inquiryId }),
  });

  const result = await response.json();

  if (!response.ok) {
    alert(result.error || "Unable to remove enquiry.");
    return;
  }

  setInquiries((current) =>
    current.filter((inquiry) => inquiry.id !== inquiryId)
  );

  alert("Enquiry removed successfully.");
};
  useEffect(() => {
    async function getAccount() {
      const { data, error: authError } =
        await supabase.auth.getSession();

      const session = data.session;

      if (authError || !session) {
        router.replace("/login");
        return;
      }

      setEmail(session.user.email || "");

      try {
        const response = await fetch("/api/my-submissions", {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to load properties.");
        }

        setProperties(result.properties || []);
        const inquiryResponse = await fetch("/api/my-inquiries", {
  headers: {
    Authorization: `Bearer ${session.access_token}`,
  },
});

const inquiryResult = await inquiryResponse.json();

if (!inquiryResponse.ok) {
  throw new Error(
    inquiryResult.error || "Unable to load enquiries."
  );
}

setInquiries(inquiryResult.inquiries || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    getAccount();
  }, [router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="font-semibold text-blue-950">
          Loading Account...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-16">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-lg">

        <h1 className="text-3xl font-bold text-blue-950">
          My Account
        </h1>

        <p className="mt-2 text-slate-500">
          Welcome to Dreamland Estates.
        </p>

        <div className="mt-8 rounded-xl bg-slate-50 p-6">
          <h2 className="text-lg font-bold text-blue-950">
            Account Details
          </h2>

          <p className="mt-4 text-sm text-slate-500">
            Registered Email
          </p>

          <p className="mt-1 font-semibold text-slate-900">
            {email}
          </p>
        </div>

        <div className="mt-10">
          <h2 className="text-2xl font-bold text-blue-950">
            My Listings
          </h2>

          <p className="mt-2 text-slate-500">
            Properties you have submitted.
          </p>

          {error && (
            <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-700">
              {error}
            </p>
          )}

          {!error && properties.length === 0 && (
            <div className="mt-6 rounded-xl bg-slate-50 p-8 text-center">
              <p className="font-semibold text-slate-700">
                You haven't listed any properties yet.
              </p>

              <button
                onClick={() => router.push("/add-property")}
                className="mt-5 rounded-lg bg-blue-950 px-6 py-3 font-semibold text-white hover:bg-yellow-600"
              >
                + List Your Property
              </button>
            </div>
          )}

          <div className="mt-6 space-y-5">
            {properties.map((property) => (
              <div
                key={property.id}
                className="rounded-xl border border-slate-200 p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-xl font-bold text-blue-950">
                    {property.title}
                  </h3>

                  <span
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${
                      property.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : property.status === "rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {property.status.toUpperCase()}
                  </span>
                </div>

                <p className="mt-3 text-slate-600">
                  {[
                    property.village,
                    property.city,
                    property.district,
                    property.state,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>

                <p className="mt-3 text-lg font-bold text-blue-950">
                  ₹{Number(property.price).toLocaleString("en-IN")}
                </p>

                <p className="mt-3 text-sm text-slate-500">
                  Submitted:{" "}
                  {property.created_at
                    ? new Date(property.created_at).toLocaleDateString("en-IN")
                    : "Date unavailable"}
                </p>
                                <button
                  onClick={() => handleRemoveProperty(property.id)}
                  className="mt-5 rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
                >
                  Remove Listing
                </button>
              </div>
            ))}
          </div>
        </div>
                <div className="mt-12">
          <h2 className="text-2xl font-bold text-blue-950">
            My Enquiries
          </h2>

          <p className="mt-2 text-slate-500">
            Enquiries you have sent about properties.
          </p>

          {inquiries.length === 0 ? (
            <div className="mt-6 rounded-xl bg-slate-50 p-8 text-center">
              <p className="font-semibold text-slate-700">
                You haven't sent any enquiries yet.
              </p>

              <button
                onClick={() => router.push("/")}
                className="mt-5 rounded-lg bg-blue-950 px-6 py-3 font-semibold text-white hover:bg-yellow-600"
              >
                Explore Properties
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              {inquiries.map((inquiry) => (
                <div
                  key={inquiry.id}
                  className="rounded-xl border border-slate-200 p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-xl font-bold text-blue-950">
                      {inquiry.properties?.title ||
                        `Property #${inquiry.property_id}`}
                    </h3>

                    <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
                      {inquiry.status.toUpperCase()}
                    </span>
                  </div>

                  {inquiry.properties && (
                    <p className="mt-3 text-slate-600">
                      {inquiry.properties.district},{" "}
                      {inquiry.properties.state}
                    </p>
                  )}

                  <p className="mt-3 text-slate-700">
                    {inquiry.message || "No message provided."}
                  </p>

                  <p className="mt-3 text-sm text-slate-500">
                    Sent:{" "}
                    {inquiry.created_at
                      ? new Date(inquiry.created_at).toLocaleDateString("en-IN")
                      : "Date unavailable"}
                  </p>
                  <button
  onClick={() => handleRemoveInquiry(inquiry.id)}
  className="mt-5 rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
>
  Remove Enquiry
</button>
                </div>
              ))}
            </div>
          )}
        </div>
        <button
          onClick={() => router.push("/")}
          className="mt-10 rounded-lg bg-blue-950 px-6 py-3 font-semibold text-white hover:bg-yellow-600"
        >
          Back to Homepage
        </button>

      </div>
    </main>
  );
}