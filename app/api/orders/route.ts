import { z } from "zod";
import { currentUser, db, fail } from "@/lib/server";
const Cart = z.object({ note: z.string().max(300).optional(),
  items: z.array(z.object({ id: z.string(), qty: z.number().int().min(1).max(20) })).min(1) });
const next: Record<string, string[]> = { PLACED: ["CONFIRMED", "CANCELLED"], CONFIRMED: ["PREPARING"], PREPARING: ["READY"], READY: ["COMPLETED"] };
const staff = (role: string) => role === "ADMIN" || role === "KITCHEN";

export async function GET() {
  const u = await currentUser();
  if (!u) return fail("Please log in", 401);
  return Response.json({ staff: staff(u.role), orders: await db.order.findMany({
    where: staff(u.role) ? { status: { notIn: ["COMPLETED", "CANCELLED"] } } : { userId: u.id },
    include: { items: true }, orderBy: { createdAt: staff(u.role) ? "asc" : "desc" } }) });
}
export async function POST(req: Request) {
  const u = await currentUser();
  if (!u) return fail("Please log in", 401);
  const p = Cart.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail("Your cart is invalid");
  const found = await db.menuItem.findMany({ where: { id: { in: p.data.items.map(i => i.id) }, available: true } });
  const lines = p.data.items.flatMap(i => {
    const m = found.find(f => f.id === i.id);
    return m ? [{ itemId: m.id, name: m.name, price: m.price, qty: i.qty }] : [];
  });
  if (lines.length !== p.data.items.length) return fail("Some items are no longer available");
  const total = Math.round(lines.reduce((s, l) => s + l.price * l.qty, 0) * 1.05); // 5% tax
  const order = await db.order.create({ data: { userId: u.id, restaurantId: found[0].restaurantId, total, note: p.data.note,
    items: { create: lines }, history: { create: { status: "PLACED" } }, payment: { create: { amount: total, method: "COD" } } } });
  return Response.json(order);
}
export async function PATCH(req: Request) {
  const u = await currentUser();
  if (!u || !staff(u.role)) return fail("Staff only", 403);
  const p = z.object({ id: z.string(), status: z.enum(["CONFIRMED", "PREPARING", "READY", "COMPLETED", "CANCELLED"]) }).safeParse(await req.json().catch(() => null));
  if (!p.success) return fail("Invalid update");
  const { id, status } = p.data;
  const from = (["PLACED", "CONFIRMED", "PREPARING", "READY"] as const).filter(s => next[s].includes(status));
  const ok = await db.$transaction(async tx => {
    const r = await tx.order.updateMany({ where: { id, status: { in: from } }, data: { status } });
    if (r.count) await tx.orderStatusHistory.create({ data: { orderId: id, status } });
    return r.count;
  });
  return ok ? Response.json({ ok }) : fail("Order already changed", 409);
}
