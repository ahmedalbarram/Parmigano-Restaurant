"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { CustomerLabels } from "@/lib/customer-account";

export type SavedAddress = { id: string; label: string; address: string };

export function CustomerAddresses({ addresses, labels }: {
  addresses: SavedAddress[];
  labels: CustomerLabels;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<SavedAddress | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || busy) return;
    const form = new FormData(event.currentTarget);
    const label = String(form.get("label") ?? "").trim();
    const address = String(form.get("address") ?? "").trim();
    if (!label || !address) {
      setError(true);
      return;
    }
    const table = createSupabaseBrowserClient()?.from("customer_saved_addresses");
    setError(false);
    setBusy(true);
    try {
      const result = editing.id
        ? await table?.update({ label, address }).eq("id", editing.id).select("id").single()
        : await table?.insert({ label, address }).select("id").single();
      if (!result || result.error) throw new Error("address");
      setEditing(null);
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (busy) return;
    setError(false);
    setBusy(true);
    try {
      const result = await createSupabaseBrowserClient()?.from("customer_saved_addresses")
        .delete().eq("id", id).select("id").single();
      if (!result || result.error) throw new Error("address");
      if (editing?.id === id) setEditing(null);
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return <>
    {!addresses.length && <p>{labels.noAddresses}</p>}
    <ul className="customer-list">
      {addresses.map(item => <li key={item.id}>
        <div><strong dir="auto">{item.label}</strong><p dir="auto">{item.address}</p></div>
        <div className="customer-links">
          <button type="button" disabled={busy} onClick={() => { setEditing(item); setError(false); }}>{labels.edit}</button>
          <button type="button" disabled={busy} onClick={() => void remove(item.id)}>{labels.remove}</button>
        </div>
      </li>)}
    </ul>
    {editing ? (
      <form key={editing.id} onSubmit={save}>
        <label>{labels.nickname}<input name="label" required maxLength={60}
          defaultValue={editing.label} placeholder={labels.nicknameHint} dir="auto" /></label>
        <label>{labels.address}<textarea name="address" required maxLength={300}
          defaultValue={editing.address} dir="auto" /></label>
        <div className="customer-links">
          <button className="cta" disabled={busy} type="submit">{labels.save}</button>
          <button disabled={busy} type="button" onClick={() => setEditing(null)}>{labels.cancel}</button>
        </div>
      </form>
    ) : <button className="cta" type="button" disabled={busy}
      onClick={() => { setEditing({ id: "", label: "", address: "" }); setError(false); }}>{labels.add}</button>}
    {error && <p role="alert">{labels.storageError}</p>}
  </>;
}
