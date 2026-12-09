import { useState } from "react";
import { Dialog, useMediaQuery } from "@mui/material";
import { FiX } from "react-icons/fi";
import { useDispatch } from "react-redux";
import { defaultPortfolioDesign, portfolioDesigns } from "../portfolioDesigns/designRegistry";
import type { PortfolioDesign } from "../portfolioDesigns/designRegistry";
import type { AppDispatch } from "../redux/store";
import { savePortfolioDesign } from "../services/profileServices";

interface DesignChooserProps {
  activeDesign?: PortfolioDesign;
  username: string;
  onClose: () => void;
}

export default function DesignChooser({ activeDesign, username, onClose }: DesignChooserProps) {
  const dispatch = useDispatch<AppDispatch>();
  const [saving, setSaving] = useState<PortfolioDesign | null>(null);
  const [published, setPublished] = useState("");
  const [mobileNotice, setMobileNotice] = useState("");
  const [error, setError] = useState(false);
  const isMobile = useMediaQuery("(max-width: 639px)");
  const currentDesign = activeDesign ?? defaultPortfolioDesign;
  const liveDesignName = portfolioDesigns.find((design) => design.id === currentDesign)?.name ?? "This design";

  async function publish(design: (typeof portfolioDesigns)[number]) {
    if (saving || !username || design.id === currentDesign) return;

    setSaving(design.id);
    setPublished("");
    setError(false);
    try {
      await dispatch(savePortfolioDesign(design.id)).unwrap();
      setPublished(design.name);
      if (isMobile) setMobileNotice(design.name);
    } catch {
      setError(true);
    } finally {
      setSaving(null);
    }
  }

  return (
    <Dialog
      open
      disableRestoreFocus
      onClose={saving ? undefined : onClose}
      aria-labelledby="portfolio-design-title"
      aria-describedby="portfolio-design-help"
      maxWidth={false}
      PaperProps={{
        className: "w-full max-w-6xl",
        sx: { m: { xs: 1, sm: 2 }, maxHeight: "calc(100% - 16px)", borderRadius: 2 },
      }}
      slotProps={{ backdrop: { sx: { backgroundColor: "rgba(209, 213, 219, 0.5)" } } }}
    >
      <div className="relative px-5 pb-6 pt-8 sm:px-8 md:px-16 md:pb-8 md:pt-12">
        <button
          type="button"
          onClick={onClose}
          disabled={Boolean(saving)}
          aria-label="Close design chooser"
          className="absolute right-3 top-3 rounded p-2 text-gray-600 focus-visible:ring-2 focus-visible:ring-violet-600"
        >
          <FiX aria-hidden="true" size={22} />
        </button>
        <h2 id="portfolio-design-title" className="pr-7 text-xl font-bold text-neutral-700 md:text-3xl">
          Choose your portfolio design
        </h2>
        <p id="portfolio-design-help" className="mt-2 text-sm text-gray-600">
          Select a card to update your public portfolio immediately. Every design uses your saved profile details.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {portfolioDesigns.map((design) => {
            const live = currentDesign === design.id;
            const isSaving = saving === design.id;
            const unavailable = Boolean(saving) || !username || live;
            return (
              <button
                key={design.id}
                type="button"
                aria-pressed={live}
                aria-disabled={unavailable}
                onClick={() => void publish(design)}
                className={`flex min-w-0 flex-col rounded-xl border p-3 text-left focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2 ${live ? "border-violet-600 bg-violet-50" : "border-gray-200"} ${unavailable ? "cursor-default" : "hover:border-violet-400"}`}
              >
                <span className="relative block w-full overflow-hidden rounded-lg border border-gray-200">
                  <img src={design.thumbnail} alt="" width="1200" height="750" className="aspect-[8/5] w-full object-cover object-top" />
                  {(live || isSaving) && (
                    <span aria-hidden="true" className="absolute left-2 top-2 rounded-full bg-violet-800 px-2.5 py-1 text-xs font-semibold text-white">
                      {isSaving ? "Saving…" : "Live now"}
                    </span>
                  )}
                </span>
                <span className="mt-3 text-lg font-bold">{design.name}</span>
              </button>
            );
          })}
        </div>

        {error && <p role="alert" className="mt-5 text-sm text-red-700">Couldn’t save your design. Choose it again to retry.</p>}
        <div className="sticky bottom-0 z-10 -mx-5 mt-6 hidden flex-col gap-3 border-t border-gray-200 bg-white/95 px-5 py-4 backdrop-blur sm:-mx-8 sm:flex sm:flex-row sm:items-center sm:justify-between sm:px-8 md:-mx-16 md:px-16">
          <div role="status" className="min-h-5 text-sm text-gray-700" aria-live="polite">
            {saving && <span>Saving your design…</span>}
            {!saving && published && <span><strong>{published} is now live.</strong></span>}
            {!saving && !published && <span><strong>{liveDesignName} is live now.</strong> Select another card to switch designs.</span>}
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <a className="inline-flex items-center rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-sm font-semibold text-violet-900 transition-colors hover:border-violet-300 hover:bg-violet-100 focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2" href={`/${encodeURIComponent(username)}`} target="_blank" rel="noopener noreferrer">
              View public profile
            </a>
          </div>
        </div>
      </div>
      {isMobile && (
        <Dialog
          open={Boolean(mobileNotice)}
          onClose={() => setMobileNotice("")}
          disableRestoreFocus
          aria-labelledby="design-live-title"
          PaperProps={{ className: "w-full max-w-sm", sx: { m: 2, borderRadius: 2 } }}
        >
          <div className="p-6 text-center">
            <h3 id="design-live-title" className="text-lg font-bold text-neutral-800">
              {mobileNotice} is now live
            </h3>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <a
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-violet-200 bg-violet-50 px-3 text-sm font-semibold text-violet-900 focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
                href={`/${encodeURIComponent(username)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                View public profile
              </a>
              <button
                type="button"
                onClick={onClose}
                className="min-h-11 rounded-lg bg-violet-700 px-3 text-sm font-semibold text-white focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
              >
                Close
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </Dialog>
  );
}
