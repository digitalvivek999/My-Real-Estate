"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Heart,
  Landmark,
  LogOut,
  Mail,
  Plus,
  Search,
  Shield,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatINR } from "@/lib/format";

interface DashboardClientProps {
  fullName: string;
  email: string | null;
  roles: string[];
  isSuperAdmin: boolean;
  isLoanTeam: boolean;
}

export function DashboardClient({
  fullName,
  email,
  roles,
  isSuperAdmin,
  isLoanTeam,
}: DashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"customer" | "lister">("customer");
  const [loading, setLoading] = useState(true);

  const [savedProps, setSavedProps] = useState<any[]>([]);
  const [savedSearches, setSavedSearches] = useState<any[]>([]);
  const [sentEnquiries, setSentEnquiries] = useState<any[]>([]);
  const [loanApps, setLoanApps] = useState<any[]>([]);
  const [myListings, setMyListings] = useState<any[]>([]);
  const [incomingLeads, setIncomingLeads] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/dashboard/customer").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/dashboard/lister").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([cust, lister]) => {
        if (cust) {
          setSavedProps(cust.savedProperties ?? []);
          setSavedSearches(cust.savedSearches ?? []);
          setSentEnquiries(cust.sentEnquiries ?? []);
          setLoanApps(cust.loanApplications ?? []);
        }
        if (lister) {
          setMyListings(lister.listings ?? []);
          setIncomingLeads(lister.leads ?? []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  async function toggleAvailability(propertyId: string, current: boolean) {
    const res = await fetch("/api/dashboard/lister", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ property_id: propertyId, is_available: !current }),
    });
    if (res.ok) {
      setMyListings((prev) =>
        prev.map((item) =>
          item.id === propertyId ? { ...item, is_available: !current } : item
        )
      );
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* HEADER */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-mocha text-gold">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-ivory sm:text-3xl">
              {fullName}
            </h1>
            <p className="text-xs text-beige">
              {email} • Roles:{" "}
              <span className="text-soft-gold uppercase">
                {roles.join(", ")}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isLoanTeam && (
            <Link
              href="/dsa-admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 px-4 py-2 text-xs font-semibold text-soft-gold transition hover:bg-gold hover:text-espresso"
            >
              <Landmark className="h-3.5 w-3.5" /> DSA Loan Desk
            </Link>
          )}
          {isSuperAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 px-4 py-2 text-xs font-semibold text-soft-gold transition hover:bg-gold hover:text-espresso"
            >
              <Shield className="h-3.5 w-3.5" /> Admin Console
            </Link>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 px-4 py-2 text-xs text-beige transition hover:border-red-400/50 hover:text-red-200"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {/* MODE SWITCHER */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("customer")}
            className={`rounded-full px-5 py-2 text-xs font-semibold tracking-wider uppercase transition ${
              tab === "customer"
                ? "bg-gold text-espresso"
                : "border border-gold/25 text-beige hover:text-ivory"
            }`}
          >
            Buyer / Tenant Workspace
          </button>
          <button
            type="button"
            onClick={() => setTab("lister")}
            className={`rounded-full px-5 py-2 text-xs font-semibold tracking-wider uppercase transition ${
              tab === "lister"
                ? "bg-gold text-espresso"
                : "border border-gold/25 text-beige hover:text-ivory"
            }`}
          >
            Owner / Agent / Builder
          </button>
        </div>

        <Link
          href="/list-property"
          className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-semibold text-espresso transition hover:bg-soft-gold"
        >
          <Plus className="h-3.5 w-3.5" /> Post New Property
        </Link>
      </div>

      {loading ? (
        <div className="glass-panel mt-6 rounded-2xl p-10 text-center text-sm text-beige">
          Loading your dashboard...
        </div>
      ) : tab === "customer" ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* SAVED PROPERTIES */}
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-ivory">
              <Heart className="h-5 w-5 text-gold" /> Saved Properties (
              {savedProps.length})
            </h2>
            {savedProps.length === 0 ? (
              <p className="mt-3 text-xs text-beige">
                No saved properties yet. Browse Mumbai &amp; MMR listings to
                save favourites.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {savedProps.map((item, idx) => {
                  const p = item.property;
                  if (!p) return null;
                  return (
                    <Link
                      key={idx}
                      href={`/properties/${p.slug}`}
                      className="block rounded-xl border border-gold/15 bg-espresso/60 p-3.5 transition hover:border-gold/40"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-ivory">
                          {p.title}
                        </span>
                        <span className="text-xs font-semibold text-soft-gold">
                          {p.intent === "rent" || p.intent === "lease"
                            ? `${formatINR(p.rent_inr)}/mo`
                            : formatINR(p.price_inr)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-beige">
                        {p.location?.name || "Mumbai & MMR"} • {p.bhk || p.intent}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* SAVED SEARCHES */}
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-ivory">
              <Search className="h-5 w-5 text-gold" /> Saved Searches (
              {savedSearches.length})
            </h2>
            {savedSearches.length === 0 ? (
              <p className="mt-3 text-xs text-beige">
                Save your preferred locality and budget filters from the search
                page.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {savedSearches.map((s) => (
                  <Link
                    key={s.id}
                    href="/properties"
                    className="block rounded-xl border border-gold/15 bg-espresso/60 p-3 text-xs text-ivory hover:border-gold/40"
                  >
                    {s.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* ENQUIRIES */}
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-ivory">
              <Mail className="h-5 w-5 text-gold" /> My Enquiries (
              {sentEnquiries.length})
            </h2>
            {sentEnquiries.length === 0 ? (
              <p className="mt-3 text-xs text-beige">
                You haven&apos;t sent any property enquiries yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {sentEnquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="rounded-xl border border-gold/15 bg-espresso/60 p-3.5 text-xs"
                  >
                    <p className="font-semibold text-soft-gold">
                      {enq.property?.title || "Property Enquiry"}
                    </p>
                    <p className="mt-1 text-beige">{enq.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* LOAN APPLICATIONS */}
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-ivory">
              <Landmark className="h-5 w-5 text-gold" /> Home Loan Applications (
              {loanApps.length})
            </h2>
            {loanApps.length === 0 ? (
              <p className="mt-3 text-xs text-beige">
                No home loan applications yet. Explore Urban DSA loan assistance
                in the Home Loans section.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {loanApps.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-xl border border-gold/15 bg-espresso/60 p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-ivory">
                        {app.reference_code} — {app.preferred_loan_type}
                      </span>
                      <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-[10px] font-semibold text-soft-gold uppercase">
                        {app.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-beige">
                      Requested: {formatINR(app.desired_loan_amount_inr)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* MY LISTINGS */}
          <div className="glass-panel rounded-2xl p-6 lg:col-span-7">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-ivory">
              <Building2 className="h-5 w-5 text-gold" /> My Property Listings (
              {myListings.length})
            </h2>
            {myListings.length === 0 ? (
              <p className="mt-3 text-xs text-beige">
                You haven&apos;t posted any properties yet. Click &ldquo;Post
                New Property&rdquo; to submit one.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {myListings.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/15 bg-espresso/60 p-4"
                  >
                    <div>
                      <Link
                        href={`/properties/${item.slug}`}
                        className="text-sm font-semibold text-ivory hover:text-soft-gold"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-1 text-xs text-beige">
                        {item.location?.name || "Mumbai & MMR"} •{" "}
                        <span className="uppercase text-soft-gold">
                          {item.moderation_status.replace(/_/g, " ")}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        toggleAvailability(item.id, item.is_available)
                      }
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                        item.is_available
                          ? "border border-emerald-400/40 bg-emerald-950/50 text-emerald-300"
                          : "border border-gold/25 bg-mocha text-beige"
                      }`}
                    >
                      {item.is_available ? "Available" : "Paused"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* INCOMING LEADS */}
          <div className="glass-panel rounded-2xl p-6 lg:col-span-5">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-ivory">
              <Mail className="h-5 w-5 text-gold" /> Incoming Leads (
              {incomingLeads.length})
            </h2>
            {incomingLeads.length === 0 ? (
              <p className="mt-3 text-xs text-beige">
                No buyer or tenant enquiries received yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {incomingLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="rounded-xl border border-gold/15 bg-espresso/60 p-3.5 text-xs"
                  >
                    <p className="font-semibold text-soft-gold">
                      {lead.property?.title || "Listing Enquiry"}
                    </p>
                    <p className="mt-1 text-beige">{lead.message}</p>
                    <p className="mt-1.5 text-[10px] text-gold/80">
                      Consent: {lead.contact_consent ? "Granted" : "Pending"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
