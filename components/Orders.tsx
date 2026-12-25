"use client";

import { useCallback, useEffect, useState } from "react";

type Order = {
  id: string;
  status: string;
  total: number;
  note?: string;
  createdAt: string;
  items: { id: string; name: string; qty: number }[];
};

const next: Record<string, string> = {
  PLACED: "CONFIRMED",
  CONFIRMED: "PREPARING",
  PREPARING: "READY",
  READY: "COMPLETED",
};

const color: Record<string, string> = {
  PLACED: "border-l-orange-500",
  CONFIRMED: "border-l-blue-500",
  PREPARING: "border-l-blue-500",
  READY: "border-l-green-600",
  CANCELLED: "border-l-red-600",
};

type OrdersResponse = { orders: Order[]; staff: boolean; error?: string };

export default function Orders({ kitchen }: { kitchen?: boolean }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [message, setMessage] = useState("Loading orders…");
  const [authRequired, setAuthRequired] = useState(false);
  const [busyOrder, setBusyOrder] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/orders");
      const data: OrdersResponse = await response.json().catch(() => ({ orders: [], staff: false }));
      if (response.status === 401) {
        setOrders([]);
        setAuthRequired(true);
        setMessage("Sign in to see your orders.");
        return;
      }
      if (!response.ok) {
        setMessage(data.error ?? "We couldn’t load orders. Please try again.");
        return;
      }
      if (kitchen && !data.staff) {
        setOrders([]);
        setAuthRequired(true);
        setMessage("A kitchen or admin account is needed to view this queue.");
        return;
      }
      setAuthRequired(false);
      setOrders(data.orders);
      setMessage(data.orders.length ? "" : kitchen ? "The kitchen queue is clear." : "No orders yet. Your first favorite is waiting.");
    } catch {
      setMessage("We couldn’t reach the server. Check your connection and try again.");
    }
  }, [kitchen]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => { void load(); }, 5000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function update(id: string, status: string) {
    setBusyOrder(id);
    setMessage("");
    try {
      const response = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data: { error?: string } = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(data.error ?? "We couldn’t update that order. Please try again.");
        return;
      }
      await load();
    } catch {
      setMessage("We couldn’t reach the server. The order was not updated.");
    } finally {
      setBusyOrder("");
    }
  }

  return (
    <main className="orders-page">
      <a className="form-back-link" href="/">← Back to DineDesk</a>
      <div className="orders-page-heading">
        <p className="eyebrow">{kitchen ? "FOR THE PEOPLE BEHIND THE PASS" : "YOUR DINE DESK"}</p>
        <h1>{kitchen ? <>The kitchen<br /><em>is in session.</em></> : <>Good things,<br /><em>on their way.</em></>}</h1>
        <p>{kitchen
          ? "Keep an eye on incoming orders and move each one along as it’s prepared."
          : "Check the latest status of your orders. This page refreshes automatically."}</p>
      </div>
      {message && <p role={authRequired ? "alert" : "status"} className="orders-message">
        {message}
        {authRequired && <> <a href="/api/auth/signin">Log in</a>{!kitchen && <> or <a href="/register">create an account</a></>}.</>}
        {!orders.length && !authRequired && !kitchen && <a className="text-link" href="/#menu"> Browse the menu ↗</a>}
      </p>}
      <div className="orders-list">
        {orders.map(order => (
          <article key={order.id} className={`box order-card border-l-8 ${color[order.status] ?? ""}`}>
            <div className="order-card-heading">
              <h2>Order #{order.id.slice(-6)}</h2>
              <span className={`order-status status-${order.status.toLowerCase()}`}>{order.status.replace("_", " ")}</span>
            </div>
            <p className="order-date">{new Date(order.createdAt).toLocaleString()}</p>
            <div className="order-items">
              {order.items.map(item => <p key={item.id}><span>{item.qty} × {item.name}</span></p>)}
            </div>
            {order.note && <p className="order-note">Note: {order.note}</p>}
            <div className="order-card-footer">
              <strong>₹{order.total}</strong>
              {kitchen && next[order.status] && (
                <div className="order-controls">
                  <button className="btn" disabled={busyOrder === order.id} onClick={() => void update(order.id, next[order.status])}>
                    {busyOrder === order.id ? "Updating…" : `Mark ${next[order.status].toLowerCase()}`}
                  </button>
                  {order.status === "PLACED" && <button className="reject-button" disabled={busyOrder === order.id} onClick={() => void update(order.id, "CANCELLED")}>Reject</button>}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
