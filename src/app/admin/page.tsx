import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { AdminClient } from "@/components/dashboard/AdminClient";
import { getCurrentUserWithRoles } from "@/lib/auth";

export default async function AdminPage() {
  const ctx = await getCurrentUserWithRoles();
  if (!ctx) {
    redirect("/login?redirect=/admin");
  }
  if (!ctx.isSuperAdmin) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />
      <AdminClient />
    </div>
  );
}
