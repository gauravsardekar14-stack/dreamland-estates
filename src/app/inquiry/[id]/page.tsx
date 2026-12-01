"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

type Property = {
  id: number;
  title: string;
  city: string | null;
  district: string;
  state: string;
};

export default function InquiryPage() {
  const params = useParams();
  const router = useRouter();

  const [property, setProperty] = useState<Property | null>(null);
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    async function fetchProperty() {
      const { data, error } = await supabase
        .from("properties")
        .select("id, title, city, district, state")
        .eq("id", Number(params.id))
        .single();

      if (error) {
        console.error(error);
      } else {
        setProperty(data);
      }
    }

    fetchProperty();
  }, [params.id]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSubmitting(true);
    setStatusMessage("");

    try {
      const { data: { session } } = await supabase.auth.getSession();

const response = await fetch("/api/submit-inquiry", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    ...(session && {
      Authorization: `Bearer ${session.access_token}`,
    }),
  },
  body: JSON.stringify({
    property_id: Number(params.id),
    buyer_name: buyerName,
    buyer_phone: buyerPhone,
    message,
  }),
});

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to submit inquiry.");
      }

      setStatusMessage("Your inquiry has been submitted successfully!");
      setBuyerName("");
      setBuyerPhone("");
      setMessage("");
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!property) {
    return <div className="p-10 text-center">Loading property...</div>;
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="bg-blue-950 px-6 py-5 text-white">
        <button onClick={() => router.back()} className="text-sm">
          ← Back
        </button>

        <h1 className="mt-3 text-2xl font-bold">Dreamland Estates</h1>
      </header>

      <div className="mx-auto max-w-xl px-5 py-12">
        <div className="rounded-2xl bg-white p-7 shadow">
          <h2 className="text-2xl font-bold text-blue-950">
            Property Inquiry
          </h2>

          <p className="mt-3 text-slate-600">
            Interested in <strong>{property.title}</strong>?
          </p>

          <p className="mt-1 text-sm text-slate-500">
            {property.city || property.district}, {property.state}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block font-bold text-blue-950">
                Your Full Name
              </label>

              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
              className="w-full rounded-lg border-2 border-slate-400 bg-white p-3 text-black placeholder:text-slate-400 outline-none focus:border-yellow-500"
                placeholder="Enter your name"
              />
            </div>

            <div>
              <label className="mb-2 block font-bold text-blue-950">
                Mobile Number
              </label>

              <input
                type="tel"
                required
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                className="w-full rounded-lg border-2 border-slate-400 bg-white p-3 text-black placeholder:text-slate-400 outline-none focus:border-yellow-500"
                placeholder="Enter your mobile number"
              />
            </div>

            <div>
              <label className="mb-2 block font-bold text-blue-950">
            
                Your Message
              </label>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-lg border-2 border-slate-400 bg-white p-3 text-black placeholder:text-slate-400 outline-none focus:border-yellow-500"
                rows={4}
                placeholder="I am interested in this property..."
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-blue-950 px-6 py-4 font-bold text-white hover:bg-yellow-600 disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Inquiry"}
            </button>

            {statusMessage && (
              <p className="text-center text-sm font-semibold text-blue-950">
                {statusMessage}
              </p>
            )}
          </form>

          <p className="mt-5 text-center text-xs text-slate-500">
            Your inquiry will be received by Dreamland Estates.
          </p>
        </div>
      </div>
    </main>
  );
}