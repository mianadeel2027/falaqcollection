import AdminNav from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "../auth-actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [pendingOrders, pendingReviews] = await Promise.all([db.order.count({ where: { status: "PENDING" } }), db.review.count({ where: { approved: false } })]);
  return (
    <>
      <AdminNav name={admin.name || admin.email} pendingOrders={pendingOrders} pendingReviews={pendingReviews} logout={logout} />
      <div className="lg:pl-60">
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </>
  );
}
