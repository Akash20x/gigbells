import { useEffect, useState } from "react";
import { FiCheckCircle, FiEdit2, FiSend, FiX } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { User } from "../misc/types";
import { handleAxiosError } from "../misc";
import { AppDispatch } from "../redux/store";
import { saveResponseEmail, sendResponseEmailTest, verifyResponseEmail } from "../services/profileServices";
import ToastNotification from "./ToastNotification";

const fieldClass = "mt-2 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 shadow-inner transition-colors placeholder:text-slate-400 focus:border-fuchsia-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-fuchsia-200";

const ProfileContact = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile, accountEmail, services, currentService } = useSelector((state: { user: User }) => state.user);
  const guestEmail = import.meta.env.PORTAL_GUEST_EMAIL?.trim().toLowerCase();
  const isGuestAccount = Boolean(guestEmail && accountEmail.trim().toLowerCase() === guestEmail);
  const [isSavingResponseEmail, setIsSavingResponseEmail] = useState(false);
  const [isSendingTestEmail, setIsSendingTestEmail] = useState(false);
  const [isTestEmailModalOpen, setIsTestEmailModalOpen] = useState(false);
  const [isVerifyingResponseEmail, setIsVerifyingResponseEmail] = useState(false);
  const [isEditingResponseEmail, setIsEditingResponseEmail] = useState(false);
  const [isVerificationInProgress, setIsVerificationInProgress] = useState(false);
  const [hasGuestVerificationAttempted, setHasGuestVerificationAttempted] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [formData, setFormData] = useState({
    responseEmail: "",
    name: "",
    email: "",
    description: "",
    service: "",
  });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleResponseSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isGuestAccount) {
      setHasGuestVerificationAttempted(true);
      return;
    }

    setIsSavingResponseEmail(true);

    try {
      await dispatch(saveResponseEmail(formData.responseEmail)).unwrap();
      setIsEditingResponseEmail(false);
      setIsVerificationInProgress(true);
      setVerificationCode("");
      ToastNotification("Verification code sent. Check that inbox.");
    } catch (error) {
      ToastNotification(typeof error === "string" ? error : "Could not save the response email.");
    } finally {
      setIsSavingResponseEmail(false);
    }
  };

  const handleVerificationSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isGuestAccount) return;

    setIsVerifyingResponseEmail(true);

    try {
      await dispatch(verifyResponseEmail(verificationCode)).unwrap();
      setVerificationCode("");
      setIsVerificationInProgress(false);
      ToastNotification("Response email verified.");
    } catch (error) {
      ToastNotification(typeof error === "string" ? error : "Could not verify the response email.");
    } finally {
      setIsVerifyingResponseEmail(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
  };

  const startEditingResponseEmail = () => {
    setFormData((current) => ({ ...current, responseEmail: isVerificationInProgress ? profile.pendingResponseEmail || profile.responseEmail || accountEmail : profile.responseEmail || accountEmail }));
    setIsEditingResponseEmail(true);
  };

  const cancelResponseEmailEdit = () => {
    setVerificationCode("");
    setIsVerificationInProgress(false);
    setFormData((current) => ({ ...current, responseEmail: profile.responseEmail || accountEmail }));
    setIsEditingResponseEmail(false);
    setHasGuestVerificationAttempted(false);
  };

  const sendTestEmail = async () => {
    if (isSendingTestEmail) return;
    setIsSendingTestEmail(true);

    try {
      const result = await sendResponseEmailTest();
      ToastNotification(result.message);
      setIsTestEmailModalOpen(false);
    } catch (error) {
      const errorResult = handleAxiosError(error) as { message?: string };
      ToastNotification(errorResult.message || "Could not send the test email.");
    } finally {
      setIsSendingTestEmail(false);
    }
  };

  useEffect(() => {
    setFormData((current) => ({ ...current, responseEmail: profile.responseEmail || accountEmail }));
  }, [accountEmail, profile.responseEmail]);

  useEffect(() => {
    if (currentService) {
      setFormData((current) => ({ ...current, service: currentService }));
    }
  }, [currentService]);

  return (
    <main className="mx-auto w-full space-y-5 px-4 py-8 sm:px-6 md:py-10" style={{ maxWidth: "40rem" }}>
      <section aria-labelledby="response-email-heading" className="border bg-white p-6 sm:p-7" style={{ borderColor: "#ead5f2", borderRadius: "1.5rem", boxShadow: "0 18px 44px rgba(122, 71, 157, 0.1)" }}>
        <div className="flex items-center justify-between gap-4">
          <h1 id="response-email-heading" className="text-xl font-bold tracking-tight text-slate-900">Response email</h1>
          {profile.responseEmail && profile.responseEmailVerified && !isEditingResponseEmail && !isVerificationInProgress && (
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" onClick={() => setIsTestEmailModalOpen(true)} aria-label="Test inquiry delivery" title="Test inquiry delivery" className="flex h-10 w-10 items-center justify-center rounded-full border border-fuchsia-200 text-fuchsia-700 transition-colors hover:bg-fuchsia-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700">
                <FiSend aria-hidden="true" className="h-4 w-4" />
              </button>
              <button type="button" onClick={startEditingResponseEmail} aria-label="Edit response email" title="Edit response email" className="flex h-10 w-10 items-center justify-center rounded-full border border-fuchsia-200 text-fuchsia-700 transition-colors hover:bg-fuchsia-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700">
                <FiEdit2 aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
        <p className="mt-1 text-xs leading-5 text-slate-500">Choose where you want to receive contact form responses.</p>

        {isVerificationInProgress && profile.pendingResponseEmail && !isEditingResponseEmail ? (
          <div className="mt-5 rounded-xl border border-fuchsia-100 bg-fuchsia-50/60 p-4">
            <p className="text-sm font-semibold text-slate-800">Verify {profile.pendingResponseEmail}</p>
            {isGuestAccount ? (
              <p className="mt-1 text-xs leading-5 text-amber-800">Email verification isn't available in guest mode. Sign in with a personal account to use this feature.</p>
            ) : (
              <>
                <p className="mt-1 text-xs leading-5 text-slate-600">We sent a 6-digit code to this address. It will not receive inquiries until it is verified.</p>
                <form className="mt-4" onSubmit={handleVerificationSubmit}>
                  <label htmlFor="response-email-verification-code" className="text-xs font-semibold text-slate-700">Verification code</label>
                  <input
                    id="response-email-verification-code"
                    name="verificationCode"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, ""))}
                    placeholder="000000"
                    className={`${fieldClass} tracking-[0.3em]`}
                    required
                  />
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button type="submit" disabled={isVerifyingResponseEmail || verificationCode.length !== 6} className="get-in h-10 rounded-full px-5 text-xs font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700 disabled:cursor-not-allowed disabled:opacity-60">
                      {isVerifyingResponseEmail ? "Verifying…" : "Verify email"}
                    </button>
                    <button type="button" onClick={startEditingResponseEmail} className="h-10 rounded-full px-3 text-xs font-semibold text-fuchsia-700 hover:bg-fuchsia-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700">Change email</button>
                  </div>
                </form>
              </>
            )}
          </div>
        ) : (profile.responseEmail && profile.responseEmailVerified && !isEditingResponseEmail ? (
          <>
            <p className="mt-5 break-words rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700">{profile.responseEmail}</p>
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2.5 text-xs leading-5 text-emerald-800">
              <FiCheckCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p><span className="font-semibold">Email verified.</span> This address is ready to receive customer inquiries.</p>
            </div>
          </>
        ) : (
          <form className="mt-5" onSubmit={handleResponseSubmit}>
            <label htmlFor="response-email" className="text-xs font-semibold text-slate-700">Email to receive responses</label>
            <input
              id="response-email"
              name="responseEmail"
              type="email"
              autoComplete="email"
              spellCheck={false}
              value={formData.responseEmail}
              onChange={handleChange}
              className={fieldClass}
              required
            />
            {isGuestAccount && hasGuestVerificationAttempted ? (
              <p className="mt-3 text-xs leading-5 text-amber-800">Email verification isn't available in guest mode. Sign in with a personal account to use this feature.</p>
            ) : !isGuestAccount ? (
              <p className="mt-3 text-xs leading-5 text-slate-500">Verify that you own this email address before it can receive customer inquiries.</p>
            ) : null}
            <div className="mt-4 flex items-center gap-3">
              <button type="submit" disabled={isSavingResponseEmail || (isGuestAccount && hasGuestVerificationAttempted)} className="get-in h-10 rounded-full px-5 text-xs font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700 disabled:cursor-not-allowed disabled:opacity-60">
                {isSavingResponseEmail ? "Sending code…" : "Verify"}
              </button>
              {(profile.responseEmail || (isVerificationInProgress && profile.pendingResponseEmail)) && (
                <button type="button" onClick={cancelResponseEmailEdit} disabled={isSavingResponseEmail} className="h-10 rounded-full bg-slate-100 px-4 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700 disabled:cursor-not-allowed">
                  Cancel
                </button>
            )}
            </div>
          </form>
        ))}
      </section>

      {isTestEmailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4" role="presentation" onMouseDown={() => !isSendingTestEmail && setIsTestEmailModalOpen(false)}>
          <section role="dialog" aria-modal="true" aria-labelledby="test-email-modal-title" className="w-full max-w-md rounded-2xl border border-fuchsia-100 bg-white p-6 shadow-2xl" onMouseDown={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-fuchsia-100 text-fuchsia-700"><FiSend aria-hidden="true" className="h-4 w-4" /></div>
                <h2 id="test-email-modal-title" className="mt-4 text-lg font-bold tracking-tight text-slate-900">Test inquiry delivery</h2>
              </div>
              <button type="button" onClick={() => setIsTestEmailModalOpen(false)} disabled={isSendingTestEmail} aria-label="Close test email dialog" className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700 disabled:cursor-not-allowed"><FiX aria-hidden="true" className="h-5 w-5" /></button>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600">We’ll send a sample customer inquiry to <span className="font-semibold text-slate-800">{profile.responseEmail}</span>. This helps confirm that your contact form emails are being delivered correctly.</p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" onClick={() => setIsTestEmailModalOpen(false)} disabled={isSendingTestEmail} className="h-10 rounded-full px-4 text-xs font-semibold text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700 disabled:cursor-not-allowed">Cancel</button>
              <button type="button" onClick={sendTestEmail} disabled={isSendingTestEmail} className="get-in inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700 disabled:cursor-not-allowed disabled:opacity-60">
                <FiSend aria-hidden="true" className="h-3.5 w-3.5" />
                {isSendingTestEmail ? "Sending…" : "Send test email"}
              </button>
            </div>
          </section>
        </div>
      )}

      <section aria-labelledby="contact-preview-heading" className="border bg-white p-6 sm:p-7" style={{ borderColor: "#ead5f2", borderRadius: "1.5rem", boxShadow: "0 18px 44px rgba(122, 71, 157, 0.1)" }}>
        <div className="flex items-start justify-between gap-4 border-b pb-4" style={{ borderColor: "#efdff5" }}>
          <div className="min-w-0">
            <h2 id="contact-preview-heading" className="text-base font-bold leading-6 tracking-tight text-slate-900 sm:text-xl">Contact form preview</h2>
            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">Visitors will use these fields to introduce their project.</p>
          </div>
          <span className="shrink-0 rounded-full bg-fuchsia-100 px-3 py-1 text-xs font-semibold text-fuchsia-700">Preview only</span>
        </div>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="contact-name" className="text-xs font-semibold text-slate-700">Your name</label>
            <input id="contact-name" name="name" type="text" autoComplete="name" value={formData.name} onChange={handleChange} placeholder="Name" className={fieldClass} required />
          </div>

          <div>
            <label htmlFor="contact-email" className="text-xs font-semibold text-slate-700">Email address</label>
            <input id="contact-email" name="email" type="email" autoComplete="email" spellCheck={false} value={formData.email} onChange={handleChange} placeholder="name@example.com" className={fieldClass} required />
          </div>

          <div>
            <label htmlFor="contact-description" className="text-xs font-semibold text-slate-700">How can I help?</label>
            <textarea id="contact-description" name="description" rows={5} value={formData.description} onChange={handleChange} placeholder="Tell me a little about your project…" className={`${fieldClass} resize-none py-3 leading-5`} style={{ height: "7rem" }} required />
          </div>

          <div>
            <label htmlFor="contact-service" className="text-xs font-semibold text-slate-700">Service</label>
            <select id="contact-service" name="service" value={formData.service} onChange={handleChange} className={fieldClass}>
              <option value="">{services.length ? "Choose a service" : "No services added yet"}</option>
              {services.map((service) => (
                <option key={service._id ?? service.name} value={service.name}>{service.name}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="get-in h-10 rounded-full px-5 text-xs font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700">
            Submit
          </button>
        </form>
      </section>
    </main>
  );
};

export default ProfileContact;
