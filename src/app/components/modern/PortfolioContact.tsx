import { useState, type FormEvent } from "react";
import { useData } from "../../contexts/DataContext";

export function PortfolioContact() {
  const { profileData, sendMessage } = useData();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const whatsapp = profileData.whatsapp?.replace(/\D/g, "");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    setStatus("sending");

    try {
      const { error } = await sendMessage({
        name: String(fields.get("name") ?? "").trim(),
        email: String(fields.get("email") ?? "").trim(),
        subject: String(fields.get("subject") ?? "").trim(),
        message: String(fields.get("message") ?? "").trim(),
      });
      if (error) {
        setStatus("error");
        return;
      }
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="ab-contact" id="contact">
      <div className="ab-section ab-wrap ab-split">
        <div>
          <p className="ab-label">Contact</p>
          <h2>Let’s talk about your project.</h2>
          <p>Tell me what you’re building or get in touch about tutoring.</p>
          <div className="ab-links">
            {profileData.email && <a href={`mailto:${profileData.email}`}>{profileData.email}</a>}
            {whatsapp && <a href={`https://wa.me/${whatsapp}`}>WhatsApp</a>}
          </div>
        </div>
        <form className="ab-form" onSubmit={handleSubmit}>
          <fieldset disabled={status === "sending"}>
            <div className="ab-form-row">
              <label>Name<input name="name" autoComplete="name" required /></label>
              <label>Email<input name="email" type="email" autoComplete="email" required /></label>
            </div>
            <label>Subject<input name="subject" required /></label>
            <label>Message<textarea name="message" rows={4} required /></label>
            <button className="ab-button ab-primary" type="submit">{status === "sending" ? "Sending…" : "Send message"}</button>
          </fieldset>
          <p role="status">
            {status === "sent" && "Your message has been sent."}
            {status === "error" && "Your message could not be sent. Try again or use a direct contact link."}
          </p>
        </form>
      </div>
    </section>
  );
}
