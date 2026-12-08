/** Usage: npm run admin:create -- you@example.com "Strong password" "Your Name" */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

async function main() {
  const [email, password, name = "Store Admin"] = process.argv.slice(2);
  if (!email || !password) throw new Error('Usage: npm run admin:create -- email "password" "Name"');
  if (password.length < 10) throw new Error("Use a password of at least 10 characters.");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await db.adminUser.upsert({ where: { email: email.toLowerCase() }, create: { email: email.toLowerCase(), name, passwordHash }, update: { passwordHash, name } });
  console.log(`Admin ready: ${admin.email}`);
  await db.$disconnect();
}
main().catch((e) => { console.error(e.message); process.exit(1); });
