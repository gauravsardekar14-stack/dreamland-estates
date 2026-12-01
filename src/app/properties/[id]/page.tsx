"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

type Property = {
  id: number;
  title: string;
  description: string | null;
  property_type: string;
  state: string;
  district: string;
  city: string | null;
  village: string | null;
  area: number;
  area_unit: string;
  price: number;
  price_per_sqft: number | null;
  road_access: boolean;
  water_available: boolean;
  electricity_available: boolean;
  images: string[] | null;
};

export default function PropertyDetails() {
  const params = useParams();
  const router = useRouter();
console.log("Property route params:", params);
console.log("Property ID:", params.id);
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  useEffect(() => {
    async function fetchProperty() {
      const { data, error } = await supabase
        .from("properties")
        .select("id, title, description, property_type, state, district, city, village, area, area_unit, price, price_per_sqft, road_access, water_available, electricity_available, images")
        .eq("id", Number(params.id))
        .eq("is_active", true)
        .single();

      if (error) {
        console.error("Property loading error:", error.message);
      } else {
        setProperty(data);
      }

      setLoading(false);
    }

    fetchProperty();
  }, [params.id]);

  if (loading) {
    return <div className="p-10 text-center">Loading property...</div>;
  }

  if (!property) {
    return (
      <div className="p-10 text-center">
        <h1 className="text-2xl font-bold">Property Not Found</h1>
        <button
          onClick={() => router.push("/")}
          className="mt-5 rounded-lg bg-blue-950 px-6 py-3 text-white"
        >
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="bg-blue-950 px-6 py-5 text-white">
        <button onClick={() => router.push("/")} className="text-sm">
          ← Back to Properties
        </button>

        <h1 className="mt-3 text-2xl font-bold">Dreamland Estates</h1>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10">
        <div className="grid gap-8 md:grid-cols-2">

          {/* PROPERTY IMAGE GALLERY */}
          <div>
            {/* Main Image */}
            <div className="h-80 w-full overflow-hidden rounded-2xl bg-slate-200">
              {property.images && property.images.length > 0 ? (
                <img
                  src={selectedImage || property.images[0]}
                  alt={property.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-7xl">
                  🏡
                </div>
              )}
            </div>

            {/* Additional Images */}
            {/* Additional Images */}
{property.images && property.images.length > 0 && (
  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
    {property.images.map((image, index) => (
      <div
        key={index}
        onClick={() => setSelectedImage(image)}
        className={`h-32 cursor-pointer overflow-hidden rounded-lg border-2 ${
          (selectedImage || property.images?.[0]) === image
            ? "border-yellow-500"
            : "border-transparent"
        }`}
      >
        <img
          src={image}
          alt={`${property.title} - Photo ${index + 1}`}
          className="h-full w-full object-cover"
        />
      </div>
    ))}
  </div>
)}
          </div>
      

          {/* PROPERTY INFORMATION */}
          <div className="rounded-2xl bg-white p-7 text-slate-900 shadow">
            <p className="font-semibold uppercase text-yellow-600">
              {property.property_type}
            </p>

            <h2 className="mt-2 text-3xl font-bold text-blue-950">
              {property.title}
            </h2>

            <p className="mt-3 text-slate-500">
              📍 {property.city || property.village || property.district},{" "}
              {property.district}, {property.state}
            </p>

            <p className="mt-6 text-3xl font-bold text-blue-950">
              ₹{Number(property.price).toLocaleString("en-IN")}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 border-y py-5">
              <div>
                <p className="text-sm text-slate-500">Property Area</p>
                <p className="mt-1 font-bold text-black">
  {property.area} {property.area_unit}
</p>
              </div>

              <div>
                <p className="text-sm text-slate-500">Price per sq.ft</p>
                <p className="mt-1 font-bold text-black">
  {property.price_per_sqft != null
    ? `₹${Number(property.price_per_sqft).toLocaleString("en-IN")}`
    : "Not specified"}
</p>
              </div>
            </div>

            {/* FACILITIES */}
            <h3 className="mt-6 text-lg font-bold text-blue-950">
              Property Facilities
            </h3>

            <div className="mt-3 space-y-2 text-slate-700">
              <p>{property.road_access ? "✅" : "❌"} Road Access</p>
              <p>{property.water_available ? "✅" : "❌"} Water Available</p>
              <p>
                {property.electricity_available ? "✅" : "❌"} Electricity
                Available
              </p>
            </div>
            {/* BUYER INQUIRY */}
            <div className="mt-8">
              <button
                onClick={() => router.push(`/inquiry/${property.id}`)}
                className="w-full rounded-lg bg-blue-950 px-6 py-4 font-bold text-white hover:bg-yellow-600"
              >
                Interested in This Property
              </button>

              <p className="mt-3 text-center text-sm text-slate-500">
                Contact Dreamland Estates for property details and a site visit.
              </p>
            </div>
        </div>
        </div>

        {/* PROPERTY DESCRIPTION */}
        <section className="mt-10 rounded-2xl bg-white p-7 shadow">
          <h3 className="text-2xl font-bold text-blue-950">
            Property Description
          </h3>

          <p className="mt-4 leading-7 text-slate-600">
            {property.description || "No description available."}
          </p>
        </section>
      </div>
    </main>
  );
}