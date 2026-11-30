import { useEffect, useState, type FormEvent } from "react";
import { useData } from "../../contexts/DataContext";
import { certificationColumns, credentialLink, issuedDate, type Certification } from "../../utils/certifications";
import { supabase } from "../../utils/supabase";

const blank = { title: "", issuer: "", issued_on: "", credential_url: "" };
const inputClass = "w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2";
const buttonClass = "rounded-lg border border-[var(--border)] px-4 py-2";

export function CertificationsManager() {
  const { user } = useData();
  const owner = user?.id;
  const [items, setItems] = useState<Certification[]>();
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!owner) return;
    const controller = new AbortController();
    void supabase.from("certifications").select(certificationColumns).eq("user_id", owner)
      .order("issued_on", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false })
      .abortSignal(controller.signal).then(({ data, error }) => {
        if (controller.signal.aborted) return;
        if (error) {
          setError(error.code === "PGRST205" || error.code === "42P01"
            ? "The certifications database migration must be applied before you can manage credentials."
            : "Could not load certifications. Reload this page to try again.");
          return;
        }
        setItems(data);
      });
    return () => controller.abort();
  }, [owner]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!owner || busy) return;
    const title = form.title.trim();
    const issuer = form.issuer.trim();
    const url = form.credential_url.trim();
    setMessage("");
    if (!title || !issuer || (url && !credentialLink(url))) {
      setError("Enter a title, issuer, and a valid HTTPS credential link if available.");
      return;
    }

    setBusy(true);
    setError("");
    const fields = { title, issuer, issued_on: form.issued_on || null, credential_url: credentialLink(url) ?? null };
    try {
      const table = supabase.from("certifications");
      const request = editing
        ? table.update(fields).eq("id", editing).eq("user_id", owner)
        : table.insert({ ...fields, user_id: owner });
      const { data, error } = await request.select(certificationColumns).single();
      if (error) throw error;
      setItems((current) => [data, ...(current ?? []).filter((item) => item.id !== data.id)]);
      setEditing(undefined);
      setForm(blank);
      setMessage("Certification saved and published.");
    } catch {
      setError("Could not save the certification. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: Certification) {
    if (!owner || busy || !window.confirm(`Remove “${item.title}” from the portfolio?`)) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const { error } = await supabase.from("certifications").delete().eq("id", item.id).eq("user_id", owner).select("id").single();
      if (error) throw error;
      setItems((current) => current?.filter(({ id }) => id !== item.id));
      if (editing === item.id) {
        setEditing(undefined);
        setForm(blank);
      }
      setMessage("Certification removed.");
    } catch {
      setError("Could not remove the certification. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-5">
      <h1 className="text-3xl font-bold">Certifications</h1>
      <p>Saved certifications appear on your public portfolio.</p>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {!items && !error && <p role="status">Loading certifications…</p>}
      {items && (
        <>
          <form onSubmit={save} className="max-w-2xl rounded-xl border border-[var(--border)] p-5">
            <fieldset disabled={busy} className="grid gap-4">
              <legend className="mb-3 text-xl font-semibold">{editing ? "Edit certification" : "Add certification"}</legend>
              <label>Certification title<input className={inputClass} required maxLength={150} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
              <label>Issuer<input className={inputClass} required maxLength={150} value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} /></label>
              <label>Issue date<input className={inputClass} type="date" min="1900-01-01" max="9999-12-31" value={form.issued_on} onChange={(e) => setForm({ ...form, issued_on: e.target.value })} /></label>
              <label>Credential link (optional)<input className={inputClass} type="url" maxLength={2048} placeholder="https://" value={form.credential_url} onChange={(e) => setForm({ ...form, credential_url: e.target.value })} /></label>
              <div className="flex flex-wrap gap-3">
                <button className={buttonClass} type="submit">{busy ? "Working…" : "Save certification"}</button>
                {editing && <button className={buttonClass} type="button" onClick={() => { setEditing(undefined); setForm(blank); }}>Cancel</button>}
              </div>
            </fieldset>
          </form>
          {items.length === 0 && <p>No certifications added yet.</p>}
          <ul className="grid gap-3">
            {items.map((item) => (
              <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] p-4" key={item.id}>
                <div><h2 className="font-semibold">{item.title}</h2><p>{item.issuer}{item.issued_on && ` · ${issuedDate(item.issued_on)}`}</p></div>
                <div className="flex flex-wrap gap-2">
                  <button className={buttonClass} type="button" disabled={busy} onClick={() => {
                    setEditing(item.id);
                    setForm({ title: item.title, issuer: item.issuer, issued_on: item.issued_on ?? "", credential_url: item.credential_url ?? "" });
                    setError("");
                    setMessage("");
                  }}>Edit<span className="sr-only"> {item.title}</span></button>
                  <button className={buttonClass} type="button" disabled={busy} onClick={() => void remove(item)}>Remove<span className="sr-only"> {item.title}</span></button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
