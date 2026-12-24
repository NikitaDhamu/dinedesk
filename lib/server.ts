import { PrismaClient } from "@prisma/client";
import { getServerSession, type NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
const g = globalThis as unknown as { db?: PrismaClient };
export const db = g.db ?? (g.db = new PrismaClient());
export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  providers: [Credentials({
    credentials: { email: { label: "Email", type: "email" }, password: { label: "Password", type: "password" } },
    async authorize(c) {
      const u = await db.user.findUnique({ where: { email: c?.email?.toLowerCase() ?? "" } });
      return u && (await bcrypt.compare(c?.password ?? "", u.passwordHash)) ? { id: u.id, name: u.name, email: u.email } : null;
    },
  })],
};
export async function currentUser() {
  const s = await getServerSession(authOptions);
  return s?.user?.email ? db.user.findUnique({ where: { email: s.user.email } }) : null;
}
export const fail = (error: string, status = 400) => Response.json({ error }, { status });
