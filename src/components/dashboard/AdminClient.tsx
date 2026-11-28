"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Check, Shield, Users, X } from "lucide-react";

export function AdminClient() {
  const [properties, setProperties] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/admin")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setProperties(d.properties ?? []);
          setReports(d.reports ?? []);
          setUsers(d.users ?? []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function moderate(
    propertyId: string,
    moderationStatus: string,
    verificationStatus?: string
  ) {
    const res = await fetch("/api/dashboard/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        property_id: propertyId,
        moderation_status: moderationStatus,
        verification_status: verificationStatus,
      }),
    });
    if (res.ok) {
      setProperties((prev) =>
        prev.map((p) =>
          p.id === propertyId
            ? {
                ...p,
                moderation_status: moderationStatus,
                verification_status:
                  verificationStatus ?? p.verification_status,
              }
            : p
        )
      );
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-beige">
        Loading Super Admin Console...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <Shield className="h-7 w-7 text-gold" />
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ivory">
            AashiyanaX Super Admin Console
          </h1>
          <p className="text-xs text-beige">
            Property moderation, verification badges, fraud reports &amp; user
            oversight.
          </p>
        </div>
      </div>

      {/* MODERATION QUEUE */}
      <div className="glass-panel rounded-2xl p-6">
        <h2 className="font-serif text-xl font-semibold text-ivory">
          Property Moderation Queue ({properties.length})
        </h2>
        <div className="mt-4 space-y-3">
          {properties.length === 0 ? (
            <p className="text-xs text-beige">No properties in queue yet.</p>
          ) : (
            properties.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/15 bg-espresso/60 p-4 text-xs"
              >
                <div>
                  <p className="font-semibold text-ivory">{p.title}</p>
                  <p className="mt-0.5 text-beige">
                    {p.location?.name || "Mumbai & MMR"} • Role:{" "}
                    {p.listed_by_role} • Status:{" "}
                    <span className="text-soft-gold uppercase">
                      {p.moderation_status}
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => moderate(p.id, "approved", "verified")}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600/80 px-3 py-1 text-white hover:bg-emerald-500"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve &amp; Verify
                  </button>
                  <button
                    type="button"
                    onClick={() => moderate(p.id, "suspended")}
                    className="inline-flex items-center gap-1 rounded-full border border-red-400/40 px-3 py-1 text-red-200 hover:bg-red-950/60"
                  >
                    <X className="h-3.5 w-3.5" /> Suspend
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* REPORTS */}
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-ivory">
            <AlertTriangle className="h-5 w-5 text-gold" /> Fraud &amp; User
            Reports ({reports.length})
          </h2>
          {reports.length === 0 ? (
            <p className="mt-3 text-xs text-beige">No open fraud reports.</p>
          ) : (
            <div className="mt-4 space-y-2.5 text-xs">
              {reports.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-gold/15 bg-espresso/60 p-3"
                >
                  <p className="font-semibold text-soft-gold">{r.reason}</p>
                  <p className="mt-1 text-beige">{r.details}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* USERS */}
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-ivory">
            <Users className="h-5 w-5 text-gold" /> Registered Profiles (
            {users.length})
          </h2>
          <div className="mt-4 space-y-2 text-xs">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between rounded-xl border border-gold/15 bg-espresso/60 p-3"
              >
                <span>
                  {u.full_name || "Unnamed"} ({u.email})
                </span>
                <span className="uppercase text-soft-gold">
                  {u.verification_status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
