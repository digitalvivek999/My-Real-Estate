import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { DsaAdminClient } from "@/components/dsa/DsaAdminClient";
import { getCurrentUserWithRoles } from "@/lib/auth";

export default async function DsaAdminPage() {
  const ctx = await getCurrentUserWithRoles();
  if (!ctx) {
    redirect("/login?redirect=/dsa-admin");
  }
  if (!ctx.isLoanTeam) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />
      <DsaAdminClient />
    </div>
  );
}
