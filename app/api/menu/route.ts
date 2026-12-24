import { db } from "@/lib/server";
export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(await db.menuItem.findMany({ include: { category: true }, orderBy: { name: "asc" } }));
}
