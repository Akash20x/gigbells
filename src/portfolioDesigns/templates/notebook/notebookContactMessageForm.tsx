import { FormEvent, useState } from "react";
import type { Service } from "../../../misc/types";
import { handleAxiosError } from "../../../misc";
import { submitPublicContactInquiry } from "../../../services/profileServices";

interface NotebookContactMessageFormProps {
  username: string;
  services: Service[];
}

export default function NotebookContactMessageForm({ username, services }: NotebookContactMessageFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [formData, setFormData] = useState({ name: "", email: "", description: "", service: "" });
  const serviceNames = services.map((service) => service.name?.trim() || "").filter(Boolean);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setStatus(null);
    try {
      const result = await submitPublicContactInquiry(username, formData);
      setStatus({ type: "success", text: result.message });
      setFormData({ name: "", email: "", description: "", service: "" });
    } catch (error) {
      const result = handleAxiosError(error) as { message?: string };
      setStatus({ type: "error", text: result.message || "Your note could not be sent. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="notebook-contact__form-panel">
      <h3>send a note</h3>
      <p className="notebook-contact__form-intro">tell me a little about what you have in mind. I’ll reply by email.</p>

      <form className="notebook-contact__form" onSubmit={handleSubmit}>
        <div className="notebook-contact__form-row">
          <div>
            <label htmlFor="notebook-contact-name">Your name</label>
            <input id="notebook-contact-name" name="name" type="text" autoComplete="name" placeholder="Name" maxLength={100} value={formData.name} onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))} required />
          </div>
          <div>
            <label htmlFor="notebook-contact-email">Email address</label>
            <input id="notebook-contact-email" name="email" type="email" autoComplete="email" placeholder="name@example.com" maxLength={254} value={formData.email} onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))} required />
          </div>
        </div>

        <div>
          <label htmlFor="notebook-contact-description">How can I help?</label>
          <textarea id="notebook-contact-description" name="description" rows={5} placeholder="A short outline of your project, goals, and timeline…" maxLength={5000} value={formData.description} onChange={(event) => setFormData((current) => ({ ...current, description: event.target.value }))} required />
        </div>

        {serviceNames.length > 0 && (
          <div>
            <label htmlFor="notebook-contact-service">Interested in</label>
            <select id="notebook-contact-service" name="service" value={formData.service} onChange={(event) => setFormData((current) => ({ ...current, service: event.target.value }))}>
              <option value="">Choose a service (optional)</option>
              {serviceNames.map((name, index) => <option key={`${name}-${index}`} value={name}>{name}</option>)}
            </select>
          </div>
        )}

        <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Sending…" : "Send note"}</button>
        {status && <p className={`notebook-contact__form-status notebook-contact__form-status--${status.type}`} role="status" aria-live="polite">{status.text}</p>}
      </form>
    </div>
  );
}
