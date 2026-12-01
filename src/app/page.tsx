"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Property = {
  id: number;
  title: string;
  description: string | null;
  property_type: string;
  state: string;
  district: string;
  city: string | null;
    area: number;
  area_unit: string;
  price: number;
  price_per_sqft: number | null;
  images: string[] | null;
};
const states = [
  "Maharashtra",
  "Goa",
  "Karnataka",
  "Gujarat",
  "Delhi",
  "Rajasthan",
  "Uttar Pradesh",
  "Kerala",
];

export default function Home() {
  const [properties, setProperties] = useState<Property[]>([]);
const [loading, setLoading] = useState(true);
const [userEmail, setUserEmail] = useState<string | null>(null);
const [isAdmin, setIsAdmin] = useState(false);
const [authLoading, setAuthLoading] = useState(true);

// Property search filters
const [searchState, setSearchState] = useState("");
const [searchDistrict, setSearchDistrict] = useState("");
const [searchType, setSearchType] = useState("");
const [minBudget, setMinBudget] = useState("");
const [maxBudget, setMaxBudget] = useState("");
const [minArea, setMinArea] = useState("");
const [maxArea, setMaxArea] = useState("");

useEffect(() => {
  let mounted = true;

  async function checkUser() {
    const { data } = await supabase.auth.getSession();
    const session = data.session;

    if (!session) {
      if (mounted) {
        setUserEmail(null);
        setIsAdmin(false);
        setAuthLoading(false);
      }
      return;
    }

    if (mounted) {
      setUserEmail(session.user.email ?? null);
    }

    try {
      const response = await fetch("/api/admin/check", {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      const result = await response.json();

      if (mounted) {
        setIsAdmin(result.isAdmin === true);
      }
    } catch (error) {
      console.error("Admin verification failed:", error);
      if (mounted) setIsAdmin(false);
    }

    if (mounted) setAuthLoading(false);
  }

  checkUser();

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(() => {
    checkUser();
  });

  return () => {
    mounted = false;
    subscription.unsubscribe();
  };
}, []);
  useEffect(() => {
    async function fetchProperties() {
      const { data, error } = await supabase
  .from("properties")
  .select("id, title, description, property_type, state, district, city, area, area_unit, price, price_per_sqft, images")
  .eq("is_active", true)
  .order("created_at", { ascending: false });

      if (error) {
  console.error("Error loading properties:", error.message);
} else {
  console.log("Properties received:", data);
  setProperties(data || []);
}

      setLoading(false);
    }

    fetchProperties();
  }, []);

    // Filter properties
  const filteredProperties = properties.filter((property) => {
    const matchesState =
      !searchState ||
      property.state.toLowerCase().includes(searchState.toLowerCase());

    const matchesDistrict =
      !searchDistrict ||
      property.district.toLowerCase().includes(searchDistrict.toLowerCase());

    const matchesType =
      !searchType ||
      property.property_type.toLowerCase() === searchType.toLowerCase();

    const matchesMinBudget =
      !minBudget || Number(property.price) >= Number(minBudget);

    const matchesMaxBudget =
      !maxBudget || Number(property.price) <= Number(maxBudget);

    const matchesMinArea =
      !minArea || Number(property.area) >= Number(minArea);

    const matchesMaxArea =
      !maxArea || Number(property.area) <= Number(maxArea);

    return (
      matchesState &&
      matchesDistrict &&
      matchesType &&
      matchesMinBudget &&
      matchesMaxBudget &&
      matchesMinArea &&
      matchesMaxArea
    );
  });

  return (
    <main className="min-h-screen bg-white text-slate-900">

      {/* NAVIGATION */}

      <nav className="sticky top-0 z-50 border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <a href="/" className="text-2xl font-bold text-blue-950">
            Dreamland <span className="text-yellow-600">Estates.</span>
            <p className="text-[10px] font-normal tracking-widest text-slate-500">
              TURNING PROPERTY DREAMS INTO REALITY
            </p>
          </a>

          <div className="hidden items-center gap-8 font-medium md:flex">
            <a href="/" className="text-yellow-600">Home</a>
            <a href="#listings" className="hover:text-yellow-600">Buy Land</a>
            <a href="#sell" className="hover:text-yellow-600">Sell Land</a>
            <a href="#about" className="hover:text-yellow-600">About Us</a>
            <a href="#contact" className="hover:text-yellow-600">Contact</a>
          </div>

          <div className="flex items-center gap-3">
  {!authLoading && !userEmail ? (
    <>
      <a
        href="/login"
        className="rounded-lg border border-blue-950 px-4 py-2 text-sm font-semibold text-blue-950 hover:bg-slate-100"
      >
        Login
      </a>

      <a
        href="/login"
        className="rounded-lg bg-blue-950 px-4 py-2 text-sm font-semibold text-white hover:bg-yellow-600"
      >
        Sign Up
      </a>
    </>
  ) : !authLoading && userEmail ? (
    <>
      {isAdmin ? (
        <a
          href="/admin/dashboard"
          className="rounded-lg bg-yellow-500 px-4 py-2 text-sm font-bold text-blue-950"
        >
          Admin Dashboard
        </a>
      ) : (
        <a
  href="/account"
  className="rounded-lg border border-blue-950 px-4 py-2 text-sm font-semibold text-blue-950 hover:bg-slate-100"
>
  My Account
</a>
      )}

      <button
        onClick={async () => {
          await supabase.auth.signOut();
          window.location.reload();
        }}
        className="rounded-lg border border-blue-950 px-4 py-2 text-sm font-semibold text-blue-950"
      >
        Logout
      </button>
    </>
  ) : null}

  <a
    href="/add-property"
    className="rounded-lg bg-blue-950 px-4 py-3 text-sm font-semibold text-white hover:bg-yellow-600"
  >
    + List Your Land
  </a>
</div>

        </div>
      </nav>


      {/* HERO SECTION */}

      <section
        className="relative flex min-h-[570px] items-center bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(5,20,45,0.90), rgba(5,20,45,0.35)), url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1800')",
        }}
      >

        <div className="mx-auto w-full max-w-7xl px-6 py-20">

          <div className="max-w-3xl text-white">

            <span className="mb-5 inline-block rounded-full border border-yellow-400 px-5 py-2 text-sm text-yellow-300">
              YOUR TRUSTED LAND PROPERTY DESTINATION
            </span>

            <h1 className="text-4xl font-bold leading-tight md:text-6xl">
              Find The Perfect Land.
              <span className="block text-yellow-400">
                Build Your Future.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg text-slate-200">
              Discover residential, commercial and agricultural
              properties across India with Dreamland Estates.
            </p>

          </div>


          {/* SEARCH BOX */}

<div className="mt-10 max-w-5xl rounded-2xl bg-white p-6 shadow-2xl">

  <h3 className="mb-5 text-xl font-bold text-blue-950">
    Find Your Dream Property
  </h3>

  <div className="grid gap-4 md:grid-cols-3">

    {/* STATE */}
    <select
      value={searchState}
      onChange={(e) => setSearchState(e.target.value)}
      className="rounded-lg border p-4 text-sm text-slate-700"
    >
      <option value="">All States</option>
      {states.map((state) => (
        <option key={state} value={state}>{state}</option>
      ))}
    </select>

    {/* DISTRICT */}
    <input
      type="text"
      placeholder="Enter District"
      value={searchDistrict}
      onChange={(e) => setSearchDistrict(e.target.value)}
      className="rounded-lg border p-4 text-sm"
    />

    {/* PROPERTY TYPE */}
    <select
      value={searchType}
      onChange={(e) => setSearchType(e.target.value)}
      className="rounded-lg border p-4 text-sm text-slate-700"
    >
      <option value="">All Property Types</option>
      <option value="Residential">Residential</option>
      <option value="Commercial">Commercial</option>
      <option value="Agricultural">Agricultural</option>
      <option value="Industrial">Industrial</option>
    </select>

    {/* MINIMUM BUDGET */}
    <input
      type="number"
      placeholder="Minimum Budget (₹)"
      value={minBudget}
      onChange={(e) => setMinBudget(e.target.value)}
      className="rounded-lg border p-4 text-sm"
    />

    {/* MAXIMUM BUDGET */}
    <input
      type="number"
      placeholder="Maximum Budget (₹)"
      value={maxBudget}
      onChange={(e) => setMaxBudget(e.target.value)}
      className="rounded-lg border p-4 text-sm"
    />

    {/* MINIMUM AREA */}
    <input
      type="number"
      placeholder="Minimum Area (sq.ft)"
      value={minArea}
      onChange={(e) => setMinArea(e.target.value)}
      className="rounded-lg border p-4 text-sm"
    />

    {/* MAXIMUM AREA */}
    <input
      type="number"
      placeholder="Maximum Area (sq.ft)"
      value={maxArea}
      onChange={(e) => setMaxArea(e.target.value)}
      className="rounded-lg border p-4 text-sm"
    />

    {/* SEARCH BUTTON */}
    <a
      href="#listings"
      className="flex items-center justify-center rounded-lg bg-yellow-600 p-4 font-bold text-white hover:bg-blue-950"
    >
      Search Properties
    </a>

    {/* CLEAR FILTERS */}
    <button
      type="button"
      onClick={() => {
        setSearchState("");
        setSearchDistrict("");
        setSearchType("");
        setMinBudget("");
        setMaxBudget("");
        setMinArea("");
        setMaxArea("");
      }}
      className="rounded-lg border border-blue-950 p-4 font-semibold text-blue-950 hover:bg-slate-100"
    >
      Clear Filters
    </button>

    </div>
</div>

        </div>
      </section>


      {/* FEATURED PROPERTIES */}

        <section id="listings" className="mx-auto max-w-7xl px-6 py-20">

        <div className="mb-10">

          <p className="font-semibold uppercase tracking-widest text-yellow-600">
            Explore Properties
          </p>

          <h2 className="mt-2 text-3xl font-bold text-blue-950 md:text-4xl">
            Featured Land Properties
          </h2>

          <p className="mt-3 text-slate-500">
            Explore genuine land opportunities across India.
          </p>

        </div>
 
     

        {/* PROPERTY LIST FROM SUPABASE */}

{loading ? (
  <div className="py-16 text-center">
    <p className="text-lg font-semibold text-blue-950">
      Loading Properties...
    </p>
  </div>
) : filteredProperties.length === 0 ? (
  <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
    <div className="text-5xl">🏡</div>

    <h3 className="mt-5 text-2xl font-bold text-blue-950">
     No Matching Properties Found</h3>

    <p className="mt-3 text-slate-500">
      We are preparing property listings across India.
      Check back soon for new properties.
    </p>

    <a
      href="#sell"
      className="mt-6 inline-block rounded-lg bg-blue-950 px-6 py-3 font-semibold text-white hover:bg-yellow-600"
    >
      List Your Land
    </a>
  </div>
) : (
  <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
    {filteredProperties.map((property) => (
      <div
        key={property.id}
        className="overflow-hidden rounded-2xl border bg-white shadow-md transition hover:shadow-xl"
      >
        <div className="h-52 w-full overflow-hidden bg-slate-100">
        {property.images && property.images.length > 0 ? (
      <img
      src={property.images[0]}
      alt={property.title}
      className="h-full w-full object-cover"
    />
  ) : (
    <div className="flex h-full items-center justify-center text-5xl">
      🏡
    </div>
  )}
</div>

        <div className="bg-white p-6 text-slate-900">
  <p className="text-sm font-semibold uppercase text-yellow-600">
    {property.property_type}
  </p>

  <h3 className="mt-2 text-xl font-bold text-blue-950">
    {property.title}
  </h3>

  <p className="mt-2 text-sm text-slate-500">
    📍 {property.city || property.district}, {property.state}
  </p>

  <div className="mt-4 space-y-2">
    <p className="text-sm font-medium text-slate-700">
      📐 Area: {property.area} {property.area_unit}
    </p>

    <p className="text-sm font-medium text-slate-700">
      💰 Price per sq.ft.:{" "}
      {property.price_per_sqft != null
        ? `₹${Number(property.price_per_sqft).toLocaleString("en-IN")}`
        : "Not available"}
    </p>
  </div>

  <p className="mt-3 text-2xl font-bold text-blue-950">
    ₹{Number(property.price).toLocaleString("en-IN")}
  </p>

  <a
    href={`/properties/${property.id}`}
    className="mt-5 block rounded-lg bg-blue-950 px-5 py-3 text-center font-semibold text-white hover:bg-yellow-600"
   >
    View Property
  </a>
      </div>
    </div>
    ))}
  </div>
)}
</section>

      {/* EXPLORE INDIA */}

      <section className="bg-slate-50 px-6 py-20">

        <div className="mx-auto max-w-7xl">

          <div className="text-center">

            <p className="font-semibold uppercase tracking-widest text-yellow-600">
              Locations
            </p>

            <h2 className="mt-3 text-3xl font-bold text-blue-950 md:text-4xl">
              Explore Land Across India
            </h2>

            <p className="mt-4 text-slate-500">
              Find your ideal property in your preferred state.
            </p>

          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">

            {states.map((state) => (

              <a
                href="#listings"
                key={state}
                className="rounded-xl border bg-white p-7 text-center font-bold text-blue-950 shadow-sm transition hover:border-yellow-500 hover:text-yellow-700"
              >
                📍 {state}
              </a>

            ))}

          </div>

        </div>

      </section>


      {/* WHY CHOOSE US */}

      <section id="about" className="mx-auto max-w-7xl px-6 py-20">

        <div className="text-center">

          <p className="font-semibold uppercase tracking-widest text-yellow-600">
            Why Dreamland Estates
          </p>

          <h2 className="mt-3 text-3xl font-bold text-blue-950">
            Making Property Search Easier
          </h2>

        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">

          {[
            {
              icon: "🏡",
              title: "Wide Property Choices",
              text: "Explore residential, commercial and agricultural land.",
            },
            {
              icon: "📍",
              title: "Location Information",
              text: "Discover property locations and important details.",
            },
            {
              icon: "🤝",
              title: "Direct Enquiries",
              text: "Connect with property owners and sellers.",
            },
          ].map((item) => (

            <div
              key={item.title}
              className="rounded-2xl bg-slate-50 p-9 text-center"
            >

              <div className="text-5xl">{item.icon}</div>

              <h3 className="mt-5 text-xl font-bold text-blue-950">
                {item.title}
              </h3>

              <p className="mt-3 leading-7 text-slate-500">
                {item.text}
              </p>

            </div>

          ))}

        </div>

      </section>


      {/* SELL LAND */}

      <section
        id="sell"
        className="bg-blue-950 px-6 py-16 text-center text-white"
      >

        <h2 className="text-3xl font-bold md:text-4xl">
          Have Land to Sell?
        </h2>

        <p className="mt-4 text-slate-300">
          List your property on Dreamland Estates and connect with potential buyers.
        </p>

        <a
  href="/add-property"
  className="mt-8 inline-block rounded-lg bg-yellow-500 px-8 py-4 font-bold text-blue-950 hover:bg-white"
>
  List Your Property
</a>

      </section>


      {/* FOOTER */}

      <footer id="contact" className="bg-slate-950 px-6 py-12 text-white">

        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">

          <div>

            <h2 className="text-2xl font-bold">
              Dreamland <span className="text-yellow-500">Estates.</span>
            </h2>

            <p className="mt-3 text-sm text-slate-400">
              Turning Property Dreams into Reality.
            </p>

          </div>

          <div>

            <h3 className="font-bold text-yellow-500">
              Quick Links
            </h3>

            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-300">
              <a href="/">Home</a>
              <a href="#listings">Buy Land</a>
              <a href="#sell">Sell Land</a>
              <a href="#about">About Us</a>
            </div>

          </div>

          <div>

            <h3 className="font-bold text-yellow-500">
              Contact Us
            </h3>

            <p className="mt-4 text-sm text-slate-300">
              Dreamland Estates
            </p>

            <p className="mt-2 text-sm text-slate-300">
              India
            </p>

          </div>

        </div>

        <div className="mx-auto mt-10 max-w-7xl border-t border-slate-800 pt-6 text-center text-sm text-slate-500">
          © 2026 Dreamland Estates. All Rights Reserved.
        </div>

      </footer>

    </main>
  );
}