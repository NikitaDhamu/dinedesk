"use client";

import { useState } from "react";

type Field = [string, string];
type Status = { text: string; error: boolean; loginRequired?: boolean } | null;

const slots = [
  ["12:00", "12:00 PM"],
  ["14:00", "2:00 PM"],
  ["19:00", "7:00 PM"],
  ["21:00", "9:00 PM"],
];

function localDateString() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function fieldLabel(name: string) {
  const labels: Record<string, string> = {
    name: "Your name",
    email: "Email address",
    password: "Password",
    date: "Date",
    slot: "Preferred time",
    guests: "Number of guests",
  };
  return labels[name] ?? name;
}

export default function Form({ url, fields, button }: { url: string; fields: Field[]; button: string }) {
  const isReservation = url === "/api/reservations";
  const today = localDateString();
  const [status, setStatus] = useState<Status>(null);
  const [sending, setSending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setSending(true);

    const form = event.currentTarget;
    const body: Record<string, FormDataEntryValue | number> = {};
    new FormData(form).forEach((value, name) => { body[name] = value; });
    if (body.guests) body.guests = Number(body.guests);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data: { error?: string; table?: number } = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus({ text: data.error ?? "We couldn’t complete that request. Please try again.", error: true, loginRequired: response.status === 401 });
        return;
      }

      setStatus({
        text: isReservation
          ? `Your table is booked${data.table ? ` — table ${data.table}` : ""}. We look forward to seeing you.`
          : "Your account is ready. Sign in to place orders and manage your reservations.",
        error: false,
      });
      form.reset();
    } catch {
      setStatus({ text: "We couldn’t reach the server. Check your connection and try again.", error: true });
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="form-page">
      <a className="form-back-link" href="/">← Back to DineDesk</a>
      <div className="form-page-heading">
        <p className="eyebrow">{isReservation ? "SAVE YOURSELF A SEAT" : "GOOD TO HAVE YOU HERE"}</p>
        <h1>{isReservation ? <>A table with<br /><em>your name on it.</em></> : <>Make room for<br /><em>good things.</em></>}</h1>
        <p>{isReservation
          ? "Choose a date, a time and your party size. We’ll take care of the rest."
          : "Create your account to place orders, follow along, and plan your next visit."}</p>
      </div>

      <form onSubmit={submit} className="form-card">
        {fields.map(([name, type]) => (
          <label key={name} className="form-field">
            <span>{fieldLabel(name)}</span>
            {name === "slot" ? (
              <select name="slot" className="field" required defaultValue="">
                <option value="" disabled>Choose a time</option>
                {slots.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            ) : (
              <input
                name={name}
                type={type}
                required
                className="field"
                min={name === "date" ? today : name === "guests" ? 1 : undefined}
                max={name === "guests" ? 6 : name === "password" ? 72 : undefined}
                minLength={name === "password" ? 8 : undefined}
                defaultValue={name === "date" ? today : name === "guests" ? 2 : undefined}
                autoComplete={name === "email" ? "email" : name === "password" ? "new-password" : name === "name" ? "name" : undefined}
              />
            )}
          </label>
        ))}
        <button className="btn form-submit" disabled={sending}>
          {sending ? "One moment…" : button}
        </button>
        {status && (
          <p role={status.error ? "alert" : "status"} className={status.error ? "form-status form-status-error" : "form-status form-status-success"}>
            {status.text}
            {status.loginRequired && <> <a href="/api/auth/signin">Log in</a> to continue.</>}
            {!status.error && !isReservation && <> <a href="/api/auth/signin">Sign in</a></>}
          </p>
        )}
        {isReservation && <p className="form-footnote">Reservations are available for parties of 1–6 guests.</p>}
        {!isReservation && <p className="form-footnote">Already have an account? <a href="/api/auth/signin">Sign in</a></p>}
      </form>
    </main>
  );
}
