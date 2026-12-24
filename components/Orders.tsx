"use client";
import { useCallback, useEffect, useState } from "react";
type Order = { id: string; status: string; total: number; note?: string; createdAt: string; items: { id: string; name: string; qty: number }[] };
const step: Record<string, string> = { PLACED: "CONFIRMED", CONFIRMED: "PREPARING", PREPARING: "READY", READY: "COMPLETED" };
const color: Record<string, string> = { PLACED: "border-l-orange-500", CONFIRMED: "border-l-blue-500", PREPARING: "border-l-blue-500", READY: "border-l-green-600", CANCELLED: "border-l-red-600" };
export default function Orders({ kitchen }: { kitchen?: boolean }) {
  const [orders, set] = useState<Order[]>([]), [msg, setMsg] = useState("Loading…");
  const load = useCallback(async () => {
    const r = await fetch("/api/orders"), d = await r.json();
    if (!r.ok) return setMsg(d.error);
    if (kitchen && !d.staff) return setMsg("Log in with a kitchen or admin account.");
    set(d.orders); setMsg(d.orders.length ? "" : "No orders yet.");
  }, [kitchen]);
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, [load]);
  const update = async (id: string, status: string) => { await fetch("/api/orders", { method: "PATCH", body: JSON.stringify({ id, status }) }); load(); };
  return (<div className="space-y-3">
    <p role="status">{msg}</p>
    {orders.map(o => <article key={o.id} className={`box border-l-8 ${color[o.status] ?? ""}`}>
      <h2 className="font-medium">#{o.id.slice(-6)}: {o.status}</h2>
      <p className="text-sm">{new Date(o.createdAt).toLocaleString()}, ₹{o.total}</p>
      {o.items.map(i => <p key={i.id}>{i.qty} × {i.name}</p>)}
      {kitchen && <div className="mt-2 flex gap-2">
        <button className="btn" onClick={() => update(o.id, step[o.status])}>Mark {step[o.status].toLowerCase()}</button>
        {o.status === "PLACED" && <button onClick={() => update(o.id, "CANCELLED")}>Reject</button>}
      </div>}
    </article>)}
  </div>);
}
