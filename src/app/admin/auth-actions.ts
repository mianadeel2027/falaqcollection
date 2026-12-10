"use server";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createAdminSession, destroyAdminSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

// Hash of a random string, used so unknown emails take the same time as wrong passwords.
const DUMMY_HASH = "$2b$12$gXLlReooszBltb9fFQxZ2O1Ns4s/ZTSkXOeygYI.FVbS5Jx11xChi";

export async function login(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const h = await headers();
  const ip = h.get("x-nf-client-connection-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!rateLimit(`login:${ip}`, 8, 15 * 60_000) || !rateLimit(`login:${email}`, 8, 15 * 60_000)) {
    return { error: "Too many sign-in attempts. Please wait 15 minutes and try again." };
  }
  if (!email || !password) return { error: "Enter your email and password." };
  let admin = await db.adminUser.findUnique({ where: { email } }); const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase(); const envPassword = process.env.ADMIN_PASSWORD ?? ""; if (!admin && envEmail && email === envEmail && envPassword.length >= 10 && password === envPassword) admin = await db.adminUser.create({ data: { email, name: "Store Admin", passwordHash: await bcrypt.hash(password, 12) } });
  const valid = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !valid) return { error: "Incorrect email or password." };
  await db.adminUser.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });
  await createAdminSession(admin.id);
  redirect("/admin");
}

export async function logout() {
  await destroyAdminSession();
  redirect("/admin/login");
}
