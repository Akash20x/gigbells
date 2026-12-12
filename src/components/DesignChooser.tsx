import { useEffect, useState } from "react";
import { Dialog } from "@mui/material";
import { FiCheck, FiX } from "react-icons/fi";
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
  const [error, setError] = useState(false);
  const currentDesign = activeDesign ?? defaultPortfolioDesign;
  const [selectedDesign, setSelectedDesign] = useState<PortfolioDesign>(currentDesign);
  const liveDesignName = portfolioDesigns.find((design) => design.id === currentDesign)?.name ?? "This design";
  const selectedDesignName = portfolioDesigns.find((design) => design.id === selectedDesign)?.name ?? "This design";
  const selectedDesignIsPublished = selectedDesign === currentDesign;

  useEffect(() => {
    setSelectedDesign(currentDesign);
  }, [currentDesign]);

  async function publish() {
    if (saving || !username || selectedDesign === currentDesign) return;

    setSaving(selectedDesign);
    setPublished("");
    setError(false);
    try {
      await dispatch(savePortfolioDesign(selectedDesign)).unwrap();
      setPublished(selectedDesignName);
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
        className: "w-full max-w-none sm:max-w-6xl",
        sx: {
          m: { xs: 1, sm: 2 },
          width: { xs: "calc(100% - 16px)", sm: "100%" },
          maxWidth: { xs: "calc(100% - 16px)", sm: "72rem" },
          maxHeight: { xs: "calc(100% - 16px)", sm: "calc(100% - 32px)" },
          borderRadius: 2,
        },
      }}
      slotProps={{ backdrop: { sx: { backgroundColor: "rgba(209, 213, 219, 0.5)" } } }}
    >
      <div className="relative px-5 pb-0 pt-8 sm:px-8 md:px-16 md:pb-0 md:pt-12">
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
          Select a card to preview it privately. Your public portfolio changes only when you publish.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {portfolioDesigns.map((design) => {
            const live = currentDesign === design.id;
            const selected = selectedDesign === design.id;
            const isSaving = saving === design.id;
            const unavailable = Boolean(saving) || !username;
            return (
              <button
                key={design.id}
                type="button"
                aria-pressed={selected}
                aria-disabled={unavailable}
                onClick={() => {
                  setSelectedDesign(design.id);
                  setPublished("");
                  setError(false);
                }}
                className={`flex min-w-0 flex-col rounded-xl border p-3 text-left focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2 ${selected ? "border-violet-600 bg-violet-50" : "border-gray-200"} ${unavailable ? "cursor-default" : "hover:border-violet-400"}`}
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
        <div className="sticky bottom-0 z-10 -mx-5 mt-6 flex flex-col gap-3 border-t border-gray-200 bg-white/95 px-5 py-4 backdrop-blur sm:-mx-8 sm:flex-row sm:items-center sm:justify-between sm:px-8 md:-mx-16 md:px-16">
          <div role="status" className="min-h-5 text-sm text-gray-700" aria-live="polite">
            {saving && <span>Publishing your design…</span>}
            {!saving && published && <span><strong>{published} is now live.</strong></span>}
            {!saving && !published && <span><strong>{liveDesignName} is live now.</strong><span className="block sm:inline"> Select a card to preview it privately.</span></span>}
          </div>
          <div className="flex shrink-0 items-center gap-4">
            {selectedDesignIsPublished ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-violet-800">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-violet-700 text-white">
                  <FiCheck aria-hidden="true" className="h-3 w-3" />
                </span>
                Published
              </span>
            ) : (
              <button
                type="button"
                onClick={() => void publish()}
                disabled={Boolean(saving) || !username}
                className="inline-flex items-center rounded-lg bg-violet-700 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-800 disabled:cursor-not-allowed disabled:bg-violet-300 focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
              >
                {saving ? "Publishing…" : "Publish design"}
              </button>
            )}
            {selectedDesignIsPublished ? (
              <a className="inline-flex items-center rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-sm font-semibold text-violet-900 transition-colors hover:border-violet-300 hover:bg-violet-100 focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2" href={`/${encodeURIComponent(username)}`} target="_blank" rel="noopener noreferrer">
                View public profile
              </a>
            ) : (
              <button
                type="button"
                onClick={() => window.open(
                  `/dashboard/${encodeURIComponent(username)}/preview?design=${encodeURIComponent(selectedDesign)}`,
                  "_blank",
                  "noopener,noreferrer",
                )}
                disabled={!username}
                className="inline-flex items-center rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-sm font-semibold text-violet-900 transition-colors hover:border-violet-300 hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
              >
                Preview
              </button>
            )}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
