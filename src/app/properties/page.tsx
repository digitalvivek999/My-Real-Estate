import { Suspense } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { PropertySearchClient } from "@/components/properties/PropertySearchClient";

export default function PropertiesPage() {
  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-beige">
            Loading property search...
          </div>
        }
      >
        <PropertySearchClient />
      </Suspense>
    </div>
  );
}
