"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function AddProperty() {
      const [formData, setFormData] = useState({
    title: "",
    property_type: "",
    area: "",
    area_unit: "sq.ft",
    price: "",
    description: "",
    state: "",
    district: "",
    city: "",
    village: "",
    road_access: false,
    water_available: false,
    electricity_available: false,
    seller_name: "",
    seller_phone: "",
  });
const [images, setImages] = useState<File[]>([]);

const [submitting, setSubmitting] = useState(false);
const [message, setMessage] = useState("");
const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  setSubmitting(true);
  setMessage("");

  try {
    const submissionData = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      submissionData.append(key, String(value));
    });

    images.forEach((image) => {
      submissionData.append("images", image);
    });

    const { data: { session } } = await supabase.auth.getSession();

const response = await fetch("/api/submit-property", {
  method: "POST",
  headers: session
    ? {
        Authorization: `Bearer ${session.access_token}`,
      }
    : {},
  body: submissionData,
});

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Submission failed.");
    }

    setMessage("Property submitted successfully! Awaiting admin approval.");

  } catch (error) {
    setMessage(
      error instanceof Error ? error.message : "Something went wrong."
    );
  } finally {
    setSubmitting(false);
  }
};
const handleChange = (
  e: React.ChangeEvent<
    HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
  >
) => {
  const { name, value, type } = e.target;

  const checked = (e.target as HTMLInputElement).checked;

  setFormData((previous) => ({
    ...previous,
    [name]: type === "checkbox" ? checked : value,
  }));
};

  // ADD THIS FUNCTION HERE
  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files) {
      setImages(Array.from(e.target.files));
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">

      <div className="mx-auto max-w-4xl">
<a
  href="/"
  className="mb-6 inline-block font-semibold text-blue-950 hover:text-yellow-600"
>
  ← Back to Home
</a>
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-blue-950">
            List Your Property
          </h1>

          <p className="mt-2 text-slate-500">
            Share your property details with potential buyers.
          </p>
        </div>

        <form
  onSubmit={handleSubmit}
  className="space-y-8 rounded-2xl bg-white p-8 shadow-lg"
>

          {/* BASIC DETAILS */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-blue-950">
              1. Basic Property Details
            </h2>

            <div className="grid gap-5 md:grid-cols-2">

              <input
  type="text"
  name="title"
  placeholder="Property Title"
  value={formData.title}
  onChange={handleChange}
  className="w-full rounded-lg border border-slate-400 bg-white p-3 text-slate-900 placeholder:text-slate-500 outline-none focus:border-yellow-600 focus:ring-2 focus:ring-yellow-100"
  required
/>

              <select
  name="property_type"
  value={formData.property_type}
  onChange={handleChange}
  className="w-full rounded-lg border border-slate-400 bg-white p-3 text-slate-900 placeholder:text-slate-500 outline-none focus:border-yellow-600 focus:ring-2 focus:ring-yellow-100"
  required
>
  <option value="">Select Property Type</option>
  <option value="Residential">Residential</option>
  <option value="Commercial">Commercial</option>
  <option value="Agricultural">Agricultural</option>
  <option value="Industrial">Industrial</option>
</select>

              <input
  type="number"
  name="area"
  placeholder="Area"
  value={formData.area}
  onChange={handleChange}
  min="0.01"
  step="any"
  className="w-full rounded-lg border border-slate-400 bg-white p-3 text-slate-900 placeholder:text-slate-500 outline-none focus:border-yellow-600 focus:ring-2 focus:ring-yellow-100"
  required
/>

             <select
  name="area_unit"
  value={formData.area_unit}
  onChange={handleChange}
  className="w-full rounded-lg border border-slate-400 bg-white p-3 text-slate-900 placeholder:text-slate-500 outline-none focus:border-yellow-600 focus:ring-2 focus:ring-yellow-100"
  required
>
  <option value="sq.ft">sq.ft</option>
  <option value="sq.m">sq.m</option>
  <option value="Guntha">Guntha</option>
  <option value="Acre">Acre</option>
  <option value="Hectare">Hectare</option>
</select>

              <input
  type="number"
  name="price"
  placeholder="Total Property Price (₹)"
  value={formData.price}
  onChange={handleChange}
  min="1"
  className="w-full rounded-lg border border-slate-400 bg-white p-3 text-slate-900 placeholder:text-slate-500 outline-none focus:border-yellow-600 focus:ring-2 focus:ring-yellow-100"
  required
/>

            </div>

            <textarea
  name="description"
  placeholder="Describe your property..."
  value={formData.description}
  onChange={handleChange}
  rows={5}
  className="mt-5 w-full rounded-lg border border-slate-400 bg-white p-3 text-slate-900 placeholder:text-slate-500 outline-none focus:border-yellow-600 focus:ring-2 focus:ring-yellow-100"
/>
          </section>

          {/* LOCATION */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-blue-950">
              2. Property Location
            </h2>

            <div className="grid gap-5 md:grid-cols-2">

              <input
  type="text"
  name="state"
  placeholder="State"
  value={formData.state}
  onChange={handleChange}
  className="w-full rounded-lg border border-slate-400 bg-white p-3 text-slate-900 placeholder:text-slate-500 outline-none focus:border-yellow-600 focus:ring-2 focus:ring-yellow-100"
  required
/>

              <input
  type="text"
  name="district"
  placeholder="District"
  value={formData.district}
  onChange={handleChange}
  className="w-full rounded-lg border border-slate-400 bg-white p-3 text-slate-900 placeholder:text-slate-500 outline-none focus:border-yellow-600 focus:ring-2 focus:ring-yellow-100"
  required
/>

              <input
  type="text"
  name="city"
  placeholder="City / Town"
  value={formData.city}
  onChange={handleChange}
  className="w-full rounded-lg border border-slate-400 bg-white p-3 text-slate-900 placeholder:text-slate-500 outline-none focus:border-yellow-600 focus:ring-2 focus:ring-yellow-100"
/>

              <input
  type="text"
  name="village"
  placeholder="Village"
  value={formData.village}
  onChange={handleChange}
  className="w-full rounded-lg border border-slate-400 bg-white p-3 text-slate-900 placeholder:text-slate-500 outline-none focus:border-yellow-600 focus:ring-2 focus:ring-yellow-100"
/>

            </div>
          </section>

          {/* FACILITIES */}
<section className="rounded-xl border border-slate-300 bg-slate-50 p-6">
  <h2 className="mb-5 text-xl font-bold text-blue-950">
    3. Property Facilities
  </h2>

  <div className="space-y-5 text-slate-900">

    <label className="flex cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        name="road_access"
        checked={formData.road_access}
        onChange={handleChange}
        className="h-6 w-6 accent-yellow-600"
      />
      <span>Road Access Available</span>
    </label>

    <label className="flex cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        name="water_available"
        checked={formData.water_available}
        onChange={handleChange}
        className="h-6 w-6 accent-yellow-600"
      />
      <span>Water Available</span>
    </label>

    <label className="flex cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        name="electricity_available"
        checked={formData.electricity_available}
        onChange={handleChange}
        className="h-6 w-6 accent-yellow-600"
      />
      <span>Electricity Available</span>
    </label>

  </div>
</section>

{/* PROPERTY IMAGES */}
<section>
  <h2 className="mb-5 text-xl font-bold text-blue-950">
    4. Upload Property Images
  </h2>

  <div className="rounded-xl border-2 border-dashed border-slate-400 bg-slate-50 p-6">
    <label className="mb-3 block font-semibold text-blue-950">
      Select Property Photos (Maximum 5)
    </label>

    <input
      type="file"
      accept="image/jpeg,image/png,image/webp"
      multiple
      onChange={handleImageChange}
      className="w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900"
    />

    <p className="mt-2 text-sm text-slate-500">
      Upload JPG, PNG or WEBP images. Maximum 5 images, 5 MB each.
    </p>

    {images.length > 0 && (
      <div className="mt-4">
        <p className="mb-2 font-semibold text-green-700">
          {images.length} image(s) selected
        </p>

        {images.map((image, index) => (
          <p key={index} className="text-sm text-slate-700">
            {index + 1}. {image.name}
          </p>
        ))}
      </div>
    )}
  </div>
</section>

{/* SELLER DETAILS */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-blue-950">
              5. Seller Details
            </h2>

            <div className="grid gap-5 md:grid-cols-2">

              <input
  type="text"
  name="seller_name"
  placeholder="Seller Name"
  value={formData.seller_name}
  onChange={handleChange}
  className="w-full rounded-lg border border-slate-400 bg-white p-3 text-slate-900 placeholder:text-slate-500 outline-none focus:border-yellow-600 focus:ring-2 focus:ring-yellow-100"
  required
/>

              <input
  type="tel"
  name="seller_phone"
  placeholder="Seller Phone Number"
  value={formData.seller_phone}
  onChange={handleChange}
  className="w-full rounded-lg border border-slate-400 bg-white p-3 text-slate-900 placeholder:text-slate-500 outline-none focus:border-yellow-600 focus:ring-2 focus:ring-yellow-100"
  required
/>

            </div>
          </section>

{message && (
  <p className="rounded-lg bg-slate-100 p-4 text-center font-semibold text-blue-950">
    {message}
  </p>
)}

          <button
  type="submit"
  disabled={submitting}
  className="w-full rounded-lg bg-blue-950 py-4 font-bold text-white hover:bg-yellow-600 disabled:opacity-50"
>
  {submitting ? "Submitting..." : "Submit Property"}
</button>

        </form>

      </div>

    </main>
  );
}