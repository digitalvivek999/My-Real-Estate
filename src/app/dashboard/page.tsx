import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { getCurrentUserWithRoles } from "@/lib/auth";

export default async function DashboardPage() {
  const ctx = await getCurrentUserWithRoles();
  if (!ctx) {
    redirect("/login?redirect=/dashboard");
  }

  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />
      <DashboardClient
        fullName={ctx.fullName}
        email={ctx.email}
        roles={ctx.roles}
        isSuperAdmin={ctx.isSuperAdmin}
        isLoanTeam={ctx.isLoanTeam}
      />
    </div>
  );
}
