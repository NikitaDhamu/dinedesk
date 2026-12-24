import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
const db = new PrismaClient();
const menu: Record<string, string> = {
  "Starters": "Paneer Tikka:220,Chicken 65*:240,Veg Spring Roll:160,Pepper Mushroom:190",
  "Main Course": "Paneer Butter Masala:260,Butter Chicken*:320,Dal Tadka:180,Fish Curry*:340",
  "Indian Food": "Masala Dosa:110,Chicken Biryani*:280,Veg Biryani:220,Parotta Kurma:130",
  "Chinese Food": "Veg Noodles:170,Chicken Fried Rice*:210,Gobi Manchurian:180,Schezwan Chicken*:260",
  "Italian Food": "Margherita Pizza:290,Chicken Pizza*:350,White Sauce Pasta:250,Garlic Bread:140",
  "Fast Food": "Veg Burger:150,Chicken Burger*:190,French Fries:120,Chicken Wrap*:180",
  "Desserts": "Gulab Jamun:90,Brownie:160,Rasmalai:120,Ice Cream:100",
  "Beverages": "Filter Coffee:50,Masala Chai:40,Lime Soda:70,Mango Lassi:110",
};
async function main() {
  const pw = process.env.SEED_PASSWORD;
  if (process.env.NODE_ENV === "production" || !pw) throw new Error("Seeding is dev-only and needs SEED_PASSWORD");
  if (await db.restaurant.count()) return;
  const r = await db.restaurant.create({ data: { name: "DineDesk" } });
  for (const [name, list] of Object.entries(menu))
    await db.category.create({ data: { name, restaurantId: r.id, items: { create: list.split(",").map(s => {
      const [n, p] = s.split(":");
      return { name: n.replace("*", ""), price: +p, veg: !n.includes("*"), restaurantId: r.id };
    }) } } });
  for (let i = 1; i <= 10; i++) await db.table.create({ data: { number: i, seats: i > 7 ? 6 : 4, restaurantId: r.id } });
  const passwordHash = await bcrypt.hash(pw, 12);
  const users = [];
  for (const role of Object.values(Role))
    users.push(await db.user.create({ data: { name: role, role, passwordHash, email: `${role.toLowerCase()}@dinedesk.test` } }));
  const item = await db.menuItem.findFirstOrThrow();
  await db.coupon.create({ data: { code: "WELCOME10", percent: 10, minOrder: 300, usageLimit: 100, expiresAt: new Date("2027-12-31"), restaurantId: r.id } });
  await db.order.create({ data: { userId: users[0].id, restaurantId: r.id, total: Math.round(item.price * 1.05),
    items: { create: { itemId: item.id, name: item.name, price: item.price, qty: 1 } } } });
  const table = await db.table.findFirstOrThrow();
  await db.reservation.create({ data: { userId: users[0].id, tableId: table.id, date: "2027-01-10", slot: "19:00", guests: 2, slotKey: `${table.id}|2027-01-10|19:00` } });
  await db.review.create({ data: { userId: users[0].id, itemId: item.id, rating: 5, text: "Loved it" } });
}
main().finally(() => db.$disconnect());
