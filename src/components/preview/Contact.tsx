import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { User } from "../../misc/types";
import { AppDispatch } from "../../redux/store";
import { fetchPublicContactSettings, submitPublicContactInquiry } from "../../services/profileServices";
import { handleAxiosError } from "../../misc";
import InitialLoadError from "../InitialLoadError";
import Loading from "../Loading";
import { FiMail } from "react-icons/fi";

const fieldClass = "mt-2 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 shadow-inner transition-colors placeholder:text-slate-400 focus:border-fuchsia-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-fuchsia-200";

const Contact = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { username } = useParams();
  const { services, currentService, contactAvailable, loading, error } = useSelector((state: { user: User }) => state.user);
  const servicesRequestedFor = useRef<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deliveryMessage, setDeliveryMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [formData, setFormData] = useState({ name: "", email: "", description: "", service: "" });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!username || isSubmitting) return;

    setIsSubmitting(true);
    setDeliveryMessage(null);
    try {
      const result = await submitPublicContactInquiry(username, formData);
      setDeliveryMessage({ type: "success", text: result.message });
      setFormData({ name: "", email: "", description: "", service: "" });
    } catch (requestError) {
      const errorResult = handleAxiosError(requestError) as { message?: string };
      setDeliveryMessage({ type: "error", text: errorResult.message || "Could not send your message. Please try again later." });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (username && servicesRequestedFor.current !== username) {
      servicesRequestedFor.current = username;
      dispatch(fetchPublicContactSettings(username));
    }
  }, [dispatch, username]);

  useEffect(() => {
    if (currentService) {
      setFormData((current) => ({ ...current, service: currentService }));
    }
  }, [currentService]);

  if ((username && servicesRequestedFor.current !== username) || loading) return <Loading />;
  if (error && username) {
    return <InitialLoadError message={error} onRetry={() => { servicesRequestedFor.current = username; dispatch(fetchPublicContactSettings(username)); }} />;
  }

  if (!contactAvailable) {
    return (
      <main className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full items-center px-4 py-8 sm:px-6 md:min-h-[calc(100dvh-4.5rem)] md:py-10" style={{ maxWidth: "44rem" }}>
        <section aria-labelledby="contact-heading" className="relative w-full overflow-hidden border border-fuchsia-100 bg-gradient-to-br from-white via-white to-fuchsia-50/70 px-6 py-10 text-center sm:px-12 sm:py-14" style={{ borderRadius: "2rem", boxShadow: "0 22px 54px rgba(122, 71, 157, 0.12), 0 4px 16px rgba(122, 71, 157, 0.05)" }}>
          <div aria-hidden="true" className="absolute -start-12 -top-14 h-36 w-36 rounded-full bg-fuchsia-100/60 blur-2xl" />
          <div aria-hidden="true" className="absolute -bottom-16 -end-12 h-40 w-40 rounded-full bg-violet-100/60 blur-2xl" />
          <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-fuchsia-100 text-fuchsia-700 shadow-[0_8px_20px_rgba(192,38,211,0.15)]">
            <FiMail aria-hidden="true" className="h-6 w-6" />
          </div>
          <p className="relative mt-6 text-xs font-bold uppercase tracking-[0.18em] text-fuchsia-700">Inbox unavailable</p>
          <h1 id="contact-heading" className="relative mt-3 text-2xl font-bold tracking-tight text-slate-900 [text-wrap:balance] sm:text-4xl">Not accepting new inquiries yet</h1>
          <p className="relative mx-auto mt-4 max-w-md text-sm leading-6 text-slate-600 [text-wrap:pretty] sm:text-base">This creator has not opened their contact inbox. Please check back later for a chance to get in touch.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full px-4 py-8 sm:px-6 md:py-10" style={{ maxWidth: "40rem" }}>
      <section aria-labelledby="contact-heading" className="border bg-white p-6 sm:p-7" style={{ borderColor: "#ead5f2", borderRadius: "1.5rem", boxShadow: "0 18px 44px rgba(122, 71, 157, 0.1)" }}>
        <div className="border-b pb-5" style={{ borderColor: "#efdff5" }}>
          <h1 id="contact-heading" className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Get in touch</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Share a few details about your project and I’ll get back to you.</p>
        </div>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="visitor-name" className="text-sm font-semibold text-slate-700">Your name</label>
            <input id="visitor-name" name="name" type="text" autoComplete="name" value={formData.name} onChange={handleChange} placeholder="Name" className={fieldClass} required />
          </div>

          <div>
            <label htmlFor="visitor-email" className="text-sm font-semibold text-slate-700">Email address</label>
            <input id="visitor-email" name="email" type="email" autoComplete="email" spellCheck={false} value={formData.email} onChange={handleChange} placeholder="name@example.com" className={fieldClass} required />
          </div>

          <div>
            <label htmlFor="visitor-description" className="text-sm font-semibold text-slate-700">How can I help?</label>
            <textarea id="visitor-description" name="description" rows={5} value={formData.description} onChange={handleChange} placeholder="Tell me a little about your project…" className={`${fieldClass} resize-none py-3 leading-5`} style={{ height: "7rem" }} required />
          </div>

          <div>
            <label htmlFor="visitor-service" className="text-sm font-semibold text-slate-700">Service</label>
            <select id="visitor-service" name="service" value={formData.service} onChange={handleChange} className={fieldClass} disabled={services.length === 0}>
              {services.length ? (
                <>
                  <option value="">Choose a service</option>
                  {services.map((service) => <option key={service._id ?? service.name} value={service.name}>{service.name}</option>)}
                </>
              ) : <option value="">No services available</option>}
            </select>
          </div>

          {deliveryMessage && (
            <p role="status" aria-live="polite" className={`rounded-lg px-4 py-3 text-sm leading-5 ${deliveryMessage.type === "success" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}>
              {deliveryMessage.text}
            </p>
          )}

          <button type="submit" disabled={isSubmitting} className="get-in h-11 rounded-full px-6 text-sm font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700 disabled:cursor-not-allowed disabled:opacity-60">
            {isSubmitting ? "Submitting…" : "Submit"}
          </button>
        </form>
      </section>
    </main>
  );
};

export default Contact;
