import { useEffect, useRef } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.bubble.css";
import type { Card } from "../../../misc/types";
import { getExternalUrl, hasText, plainText } from "./midnightPortfolioMapper";
import { useProjectImagePreview } from "../../../hooks/useProjectImagePreview";
import { createPortal } from "react-dom";

interface CardDetailDialogProps {
  card: Card;
  onClose: () => void;
}

const CardDetailDialog = ({ card, onClose }: CardDetailDialogProps) => {
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    panelRef.current
      ?.querySelector<HTMLButtonElement>(".midnight-modal__close")
      ?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();

      if (event.key === "Tab" && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            "a[href], button:not([disabled])",
          ),
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [onClose]);

  const bodyText = plainText(card.body);
  const textBlockCount = card.body?.match(/<(?:p|li|h[1-6])\b/gi)?.length || 0;
  const title =
    (bodyText.toLowerCase() === "say more" ? "" : bodyText).slice(0, 100) ||
    "Portfolio detail";
  const externalUrl = getExternalUrl(card.url);
  const codeUrl = getExternalUrl(card.subPage?.link?.code);
  const liveUrl = getExternalUrl(card.subPage?.link?.live);
  const projectImages = card.subPage.images.filter(
    (image): image is { name: string; url: string } => Boolean(image.url),
  );
  const imagePreview = useProjectImagePreview(projectImages);

  return (
    <div
      className="midnight-modal"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        className="midnight-modal__backdrop"
        aria-label="Close detail"
        onClick={onClose}
      />
      <article className="midnight-modal__panel" ref={panelRef}>
        <button
          className="midnight-modal__close"
          aria-label="Close detail"
          onClick={onClose}
        >
          ×
        </button>
        <p className="midnight-kicker">Portfolio detail</p>
        <h2>{title}</h2>

        {(bodyText.length > 100 || textBlockCount > 3) &&
          bodyText.toLowerCase() !== "say more" && (
            <section>
              <h3>Overview</h3>
              <ReactQuill value={card.body} readOnly theme="bubble" />
            </section>
          )}

        {hasText(card.subPage?.description) && (
          <section>
            <h3>Description</h3>
            <ReactQuill
              value={card.subPage.description}
              readOnly
              theme="bubble"
            />
          </section>
        )}

        {hasText(card.subPage?.functionality) && (
          <section>
            <h3>What it includes</h3>
            <ReactQuill
              value={card.subPage.functionality}
              readOnly
              theme="bubble"
            />
          </section>
        )}

        {!!card.subPage?.tags?.length && (
          <div className="midnight-tags">
            {card.subPage.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        )}

        {(externalUrl || codeUrl || liveUrl) && (
          <div className="midnight-modal__links">
            {externalUrl && (
              <a href={externalUrl} target="_blank" rel="noopener noreferrer">
                Visit link ↗
              </a>
            )}
            {codeUrl && (
              <a href={codeUrl} target="_blank" rel="noopener noreferrer">
                Code ↗
              </a>
            )}
            {liveUrl && (
              <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                Live site ↗
              </a>
            )}
          </div>
        )}

        {!!projectImages.length && (
          <div className="midnight-modal__images">
            {projectImages.map((image, index) => (
              <img
                key={`${image.name}-${index}`}
                src={image.url}
                alt={image.name || "Portfolio detail"}
                role="button"
                tabIndex={0}
                className="midnight-modal__image-trigger"
                aria-label={`Open ${image.name || "project image"} in full view`}
                onClick={(event) =>
                  imagePreview.openPreview(index, event.currentTarget)
                }
                onKeyDown={(event) =>
                  imagePreview.handleImageKeyDown(event, index)
                }
              />
            ))}
          </div>
        )}

        {imagePreview.isOpen &&
          imagePreview.activeImage &&
          createPortal(
            <div
              ref={imagePreview.previewRef}
              className="midnight-image-preview"
              role="dialog"
              aria-modal="true"
              aria-label={`Image preview: ${imagePreview.activeImage.name || "project image"}`}
              onKeyDown={imagePreview.handlePreviewKeyDown}
              onTouchStart={imagePreview.handlePreviewTouchStart}
              onTouchEnd={imagePreview.handlePreviewTouchEnd}
            >
              <div
                className="midnight-image-preview__backdrop"
                aria-hidden="true"
                onClick={imagePreview.closePreview}
              />
              <div className="midnight-image-preview__content">
                <img
                  src={imagePreview.activeImage.url}
                  alt={imagePreview.activeImage.name || "Portfolio detail"}
                />
                <span className="midnight-image-preview__count">
                  {imagePreview.activeIndex! + 1} / {imagePreview.imageCount}
                </span>
                {imagePreview.hasMultipleImages && (
                  <>
                    <button
                      type="button"
                      className="midnight-image-preview__previous"
                      aria-label="Show previous image"
                      onClick={imagePreview.showPrevious}
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      className="midnight-image-preview__next"
                      aria-label="Show next image"
                      onClick={imagePreview.showNext}
                    >
                      ›
                    </button>
                  </>
                )}
              </div>
              <button
                data-project-image-preview-close
                type="button"
                className="midnight-image-preview__close"
                aria-label="Close image preview"
                onClick={imagePreview.closePreview}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                >
                  <path
                    d="M5 5 19 19M19 5 5 19"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>,
            document.body,
          )}
      </article>
    </div>
  );
};

export default CardDetailDialog;
