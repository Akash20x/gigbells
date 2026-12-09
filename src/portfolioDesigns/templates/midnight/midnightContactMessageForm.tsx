import { FormEvent, useState } from "react";
import { FiSend } from "react-icons/fi";
import type { Service } from "../../../misc/types";
import { handleAxiosError } from "../../../misc";
import { submitPublicContactInquiry } from "../../../services/profileServices";

const ContactMessageForm = ({ username, services }: { username: string; services: Service[] }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deliveryMessage, setDeliveryMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [formData, setFormData] = useState({ name: "", email: "", description: "", service: "" });
  const serviceNames = services.map((service) => service.name?.trim() || "").filter(Boolean);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setDeliveryMessage(null);
    try {
      const result = await submitPublicContactInquiry(username, formData);
      setDeliveryMessage({ type: "success", text: result.message });
      setFormData({ name: "", email: "", description: "", service: "" });
    } catch (error) {
      const errorResult = handleAxiosError(error) as { message?: string };
      setDeliveryMessage({ type: "error", text: errorResult.message || "Could not submit your inquiry. Please try again later." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="midnight-contact__message-panel">
      <div className="midnight-contact__message-heading">
        <div>
          <h3>Start a conversation</h3>
          <p>Tell me about your project and how I can help.</p>
        </div>
      </div>

      <form className="midnight-contact__form" onSubmit={handleSubmit}>
        <div className="midnight-contact__form-row">
          <label>
            Your name
            <input name="name" type="text" autoComplete="name" placeholder="Your name" maxLength={100} value={formData.name} onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))} required />
          </label>
          <label>
            Email address
            <input name="email" type="email" autoComplete="email" placeholder="name@example.com" maxLength={254} value={formData.email} onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))} required />
          </label>
        </div>

        <label>
          How can I help?
          <textarea name="description" rows={5} placeholder="Share a little about your project…" maxLength={5000} value={formData.description} onChange={(event) => setFormData((current) => ({ ...current, description: event.target.value }))} required />
        </label>

        {serviceNames.length > 0 && (
          <label>
            Service
            <select name="service" value={formData.service} onChange={(event) => setFormData((current) => ({ ...current, service: event.target.value }))}>
              <option value="">Select a service</option>
              {serviceNames.map((name, index) => <option key={`${name}-${index}`} value={name}>{name}</option>)}
            </select>
          </label>
        )}

        <button type="submit" disabled={isSubmitting}><FiSend aria-hidden="true" /> {isSubmitting ? "Submitting…" : "Submit"}</button>
        {deliveryMessage && (
          <p className={`midnight-contact__form-status midnight-contact__form-status--${deliveryMessage.type}`} role="status" aria-live="polite">
            {deliveryMessage.text}
          </p>
        )}
      </form>
    </div>
  );
};

export default ContactMessageForm;
