import { FormEvent, useState } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import type { Service } from "../../../misc/types";
import { handleAxiosError } from "../../../misc";
import { submitPublicContactInquiry } from "../../../services/profileServices";

interface SparkContactMessageFormProps {
  username: string;
  services: Service[];
}

export default function SparkContactMessageForm({ username, services }: SparkContactMessageFormProps) {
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
      setStatus({ type: "error", text: result.message || "Your inquiry could not be sent. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="spark-contact__form-panel">
      <h3>Send an inquiry</h3>
      <p className="spark-contact__form-intro">Tell me about your project. I’ll reply to your email.</p>

      <form className="spark-contact__form" onSubmit={handleSubmit}>
        <div className="spark-contact__form-row">
          <div>
            <label htmlFor="spark-contact-name">Your name</label>
            <input id="spark-contact-name" name="name" type="text" autoComplete="name" placeholder="Name" maxLength={100} value={formData.name} onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))} required />
          </div>
          <div>
            <label htmlFor="spark-contact-email">Email address</label>
            <input id="spark-contact-email" name="email" type="email" autoComplete="email" placeholder="name@example.com" maxLength={254} value={formData.email} onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))} required />
          </div>
        </div>

        <div>
          <label htmlFor="spark-contact-description">How can I help?</label>
          <textarea id="spark-contact-description" name="description" rows={5} placeholder="A short outline of your project, goals, and timeline…" maxLength={5000} value={formData.description} onChange={(event) => setFormData((current) => ({ ...current, description: event.target.value }))} required />
        </div>

        {serviceNames.length > 0 && (
          <div>
            <label htmlFor="spark-contact-service">Interested in</label>
            <select id="spark-contact-service" name="service" value={formData.service} onChange={(event) => setFormData((current) => ({ ...current, service: event.target.value }))}>
              <option value="">Choose a service (optional)</option>
              {serviceNames.map((name, index) => <option key={`${name}-${index}`} value={name}>{name}</option>)}
            </select>
          </div>
        )}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Submitting…" : "Submit"}
          <FiArrowUpRight aria-hidden="true" />
        </button>
        {status && <p className={`spark-contact__form-status spark-contact__form-status--${status.type}`} role="status" aria-live="polite">{status.text}</p>}
      </form>
    </div>
  );
}
