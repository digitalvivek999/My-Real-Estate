"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Landmark, Save } from "lucide-react";
import { formatINR } from "@/lib/format";

const LOAN_STATUSES = [
  "enquiry_submitted",
  "contact_pending",
  "contacted",
  "documents_requested",
  "application_in_progress",
  "submitted_to_lending_partner",
  "under_review",
  "approved",
  "rejected",
  "disbursed",
  "closed",
];

export function DsaAdminClient() {
  const [leads, setLeads] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      if (cityFilter) params.set("city", cityFilter);
      const res = await fetch(`/api/dsa/leads?${params.toString()}`);
      if (res.ok) {
        const d = await res.json();
        setLeads(d.leads ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, cityFilter]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  async function updateLead(id: string, newStatus: string) {
    const note = notes[id] || undefined;
    const res = await fetch("/api/dsa/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: newStatus, note }),
    });
    if (res.ok) {
      setLeads((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status: newStatus } : l))
      );
      setNotes((prev) => ({ ...prev, [id]: "" }));
    }
  }

  function exportCsv() {
    const headers = [
      "Reference",
      "Name",
      "Mobile",
      "Email",
      "City",
      "Locality",
      "Loan Type",
      "Amount INR",
      "Status",
      "Created At",
    ];
    const rows = leads.map((l) => [
      l.reference_code,
      l.full_name,
      l.mobile,
      l.email,
      l.city,
      l.locality,
      l.preferred_loan_type,
      l.desired_loan_amount_inr,
      l.status,
      l.created_at,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `urban-dsa-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const disbursedCount = leads.filter((l) => l.status === "disbursed").length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Landmark className="h-7 w-7 text-gold" />
          <div>
            <h1 className="font-serif text-3xl font-semibold text-ivory">
              Urban DSA — Loan Lead Desk
            </h1>
            <p className="text-xs text-beige">
              Role-isolated loan pipeline • {leads.length} leads •{" "}
              {disbursedCount} disbursed
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-xs font-semibold text-soft-gold transition hover:bg-gold hover:text-espresso"
        >
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      </div>

      {/* FILTERS */}
      <div className="glass-panel flex flex-wrap gap-3 rounded-2xl p-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2 text-xs text-ivory"
        >
          <option value="">All Statuses</option>
          {LOAN_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          placeholder="Filter by city (e.g. Mumbai)"
          className="rounded-xl border border-gold/25 bg-espresso/80 px-3 py-2 text-xs text-ivory"
        />
      </div>

      {/* LEADS LIST */}
      {loading ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-beige">
          Loading Urban DSA leads...
        </div>
      ) : leads.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-beige">
          No loan enquiries match your filters yet.
        </div>
      ) : (
        <div className="space-y-4">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="glass-panel rounded-2xl p-5 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[11px] text-soft-gold">
                    {lead.reference_code}
                  </span>
                  <h2 className="mt-1 text-base font-semibold text-ivory">
                    {lead.full_name} — {lead.preferred_loan_type}
                  </h2>
                  <p className="mt-1 text-beige">
                    {lead.city}, {lead.locality} • {lead.employment_type} •
                    Income: {formatINR(lead.monthly_income_inr)}/mo • Requested:{" "}
                    <strong className="text-soft-gold">
                      {formatINR(lead.desired_loan_amount_inr)}
                    </strong>
                  </p>
                  <p className="mt-1 text-beige">
                    Contact: {lead.mobile} • {lead.email}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={lead.status}
                    onChange={(e) => updateLead(lead.id, e.target.value)}
                    className="rounded-xl border border-gold/30 bg-espresso px-3 py-1.5 text-xs text-soft-gold"
                  >
                    {LOAN_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={notes[lead.id] || ""}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [lead.id]: e.target.value }))
                  }
                  placeholder="Add call note or follow-up update..."
                  className="flex-1 rounded-xl border border-gold/20 bg-espresso/70 px-3 py-2 text-xs text-ivory"
                />
                <button
                  type="button"
                  onClick={() => updateLead(lead.id, lead.status)}
                  className="inline-flex items-center gap-1 rounded-xl bg-gold px-4 py-2 text-xs font-semibold text-espresso"
                >
                  <Save className="h-3.5 w-3.5" /> Save Note
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
