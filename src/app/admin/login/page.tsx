import { redirect } from "next/navigation";
import Logo from "@/components/store/Logo";
import LoginForm from "./LoginForm";
import { getAdmin } from "@/lib/auth";

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div className="w-full max-w-sm">
        <Logo className="mx-auto h-14 w-auto" />
        <div className="card mt-8 p-7">
          <h1 className="font-display text-3xl font-semibold text-plum">Admin sign in</h1>
          <p className="mt-1 text-sm text-muted">Manage products, orders and your store.</p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
