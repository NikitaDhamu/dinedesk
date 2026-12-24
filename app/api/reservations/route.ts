import { z } from "zod";
import { currentUser, db, fail } from "@/lib/server";
const S = z.object({ date: z.string().date(), slot: z.enum(["12:00", "14:00", "19:00", "21:00"]), guests: z.number().int().min(1).max(6) });
export async function POST(req: Request) {
  const u = await currentUser();
  if (!u) return fail("Please log in", 401);
  const p = S.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail("Choose a date, time and 1 to 6 guests");
  const { date, slot, guests } = p.data;
  if (new Date(`${date}T${slot}:00+05:30`) < new Date()) return fail("Choose a future time");
  const tables = await db.table.findMany({ where: { seats: { gte: guests } }, orderBy: [{ seats: "asc" }, { number: "asc" }] });
  for (const t of tables) {
    try { // the unique slotKey blocks double booking
      await db.reservation.create({ data: { userId: u.id, tableId: t.id, date, slot, guests, slotKey: `${t.id}|${date}|${slot}` } });
      return Response.json({ table: t.number });
    } catch (e) { if ((e as { code?: string }).code !== "P2002") throw e; }
  }
  return fail("No table free at that time", 409);
}
