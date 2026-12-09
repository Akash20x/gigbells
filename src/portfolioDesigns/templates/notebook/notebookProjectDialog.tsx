import { useEffect, useRef } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.bubble.css";
import type { Card } from "../../../misc/types";
import { hasCardMediaForStyle } from "../../../misc";
import { cardTitle, externalUrl, plain } from "./notebookPortfolioMapper";
import { useProjectImagePreview } from "../../../hooks/useProjectImagePreview";
import { createPortal } from "react-dom";

export default function NotebookProjectDialog({
  card,
  onClose,
}: {
  card: Card;
  onClose: () => void;
}) {
  const panel = useRef<HTMLElement>(null);
  const title = cardTitle(card).slice(0, 90) || "Project details";

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab" || !panel.current) return;
      const targets = [
        ...panel.current.querySelectorAll<HTMLElement>("button, a[href]"),
      ];
      if (!targets.length) return;
      if (event.shiftKey && document.activeElement === targets[0]) {
        event.preventDefault();
        targets[targets.length - 1].focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === targets[targets.length - 1]
      ) {
        event.preventDefault();
        targets[0].focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [onClose]);

  const links = [
    { label: "Visit project", url: externalUrl(card.url) },
    { label: "View code", url: externalUrl(card.subPage?.link?.code) },
    { label: "View live site", url: externalUrl(card.subPage?.link?.live) },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));
  const projectImages = card.subPage.images.filter(
    (image): image is { name: string; url: string } => Boolean(image.url),
  );
  const imagePreview = useProjectImagePreview(projectImages);

  return (
    <div
      className={`notebook-dialog`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        className={`notebook-dialog__backdrop`}
        type="button"
        onClick={onClose}
        tabIndex={-1}
        aria-label="Close project details"
      />
      <article className={`notebook-dialog__panel`} ref={panel}>
        <button
          type="button"
          className={`notebook-dialog__close`}
          onClick={onClose}
          aria-label="Close project details"
        >
          ×
        </button>
        <h2>{title}</h2>
        {hasCardMediaForStyle(card.image, card.mediaKind, card.style) && (
          <img
            className={`notebook-dialog__cover`}
            src={card.image}
            alt={title}
          />
        )}
        {cardTitle(card).length > 90 && (
          <ReactQuill value={card.body} readOnly theme="bubble" />
        )}
        {plain(card.subPage?.description) && (
          <section>
            <h3>Overview</h3>
            <ReactQuill
              value={card.subPage.description}
              readOnly
              theme="bubble"
            />
          </section>
        )}
        {plain(card.subPage?.functionality) && (
          <section>
            <h3>What it includes</h3>
            <ReactQuill
              value={card.subPage.functionality}
              readOnly
              theme="bubble"
            />
          </section>
        )}
        {!!card.subPage?.tags?.filter(plain).length && (
          <div className={`notebook-dialog__tags`}>
            {card.subPage.tags.filter(plain).map((tag, index) => (
              <span key={`${tag}-${index}`}>{tag}</span>
            ))}
          </div>
        )}
        {!!links.length && (
          <div className={`notebook-dialog__links`}>
            {links.map((item) => (
              <a
                key={item.label}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.label} ↗
              </a>
            ))}
          </div>
        )}
        {!!projectImages.length && (
          <div className={`notebook-dialog__images`}>
            {projectImages.map((image, index) => (
              <img
                key={`${image.name}-${index}`}
                src={image.url}
                alt={image.name || title}
                role="button"
                tabIndex={0}
                className="notebook-dialog__image-trigger"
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
              className="notebook-image-preview"
              role="dialog"
              aria-modal="true"
              aria-label={`Image preview: ${imagePreview.activeImage.name || "project image"}`}
              onKeyDown={imagePreview.handlePreviewKeyDown}
              onTouchStart={imagePreview.handlePreviewTouchStart}
              onTouchEnd={imagePreview.handlePreviewTouchEnd}
            >
              <div
                className="notebook-image-preview__backdrop"
                aria-hidden="true"
                onClick={imagePreview.closePreview}
              />
              <div className="notebook-image-preview__content">
                <img
                  src={imagePreview.activeImage.url}
                  alt={imagePreview.activeImage.name || title}
                />
                <span className="notebook-image-preview__count">
                  {imagePreview.activeIndex! + 1} / {imagePreview.imageCount}
                </span>
                {imagePreview.hasMultipleImages && (
                  <>
                    <button
                      type="button"
                      className="notebook-image-preview__previous"
                      aria-label="Show previous image"
                      onClick={imagePreview.showPrevious}
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      className="notebook-image-preview__next"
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
                className="notebook-image-preview__close"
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
}
