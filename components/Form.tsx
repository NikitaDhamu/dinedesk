"use client";
import { useState } from "react";
export default function Form({ url, fields, button }: { url: string; fields: [string, string][]; button: string }) {
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body: Record<string, unknown> = {};
    new FormData(e.currentTarget).forEach((value, name) => { body[name] = value; });
    if (body.guests) body.guests = Number(body.guests);
    const r = await fetch(url, { method: "POST", body: JSON.stringify(body) }), d = await r.json();
    setMsg(!r.ok ? d.error : d.table ? `Booked table ${d.table}` : "Account created. You can log in now.");
  }
  return (<form onSubmit={submit} className="box mx-auto max-w-sm space-y-3">
    {fields.map(([name, type]) => <label key={name} className="block capitalize">{name}
      {name === "slot" ? <select name="slot" className="field">{["12:00", "14:00", "19:00", "21:00"].map(s => <option key={s}>{s}</option>)}</select>
        : <input name={name} type={type} required className="field" />}
    </label>)}
    <button className="btn">{button}</button><p role="status">{msg}</p>
  </form>);
}
