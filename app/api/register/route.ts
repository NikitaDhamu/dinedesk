import bcrypt from "bcryptjs";
import { z } from "zod";
import { db, fail } from "@/lib/server";
const S = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8).max(72) });
export async function POST(req: Request) {
  const p = S.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail("Enter a name, a valid email and a password of 8+ characters");
  const { name, password } = p.data, email = p.data.email.toLowerCase();
  try { await db.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 12) } }); }
  catch { return fail("Could not register. That email may already be in use."); }
  return Response.json({ ok: true });
}
