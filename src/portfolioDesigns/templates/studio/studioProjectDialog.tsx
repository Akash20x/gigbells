import { useEffect, useRef } from "react";
import ReactQuill from "react-quill-new";
import type { Card } from "../../../misc/types";
import { link, plain } from "./studioPortfolioMapper";
import { useProjectImagePreview } from "../../../hooks/useProjectImagePreview";
import { createPortal } from "react-dom";

export default function ProjectDialog({
  card,
  onClose,
}: {
  card: Card;
  onClose: () => void;
}) {
  const panel = useRef<HTMLElement>(null);
  const title =
    plain(card.body).toLowerCase() === "say more"
      ? "Project details"
      : plain(card.body).slice(0, 90) || "Project details";

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const keydown = (event: KeyboardEvent) => {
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
    document.addEventListener("keydown", keydown);
    return () => {
      document.removeEventListener("keydown", keydown);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [onClose]);

  const urls = [
    { label: "Visit project", href: link(card.url) },
    { label: "View code", href: link(card.subPage?.link?.code) },
    { label: "View live site", href: link(card.subPage?.link?.live) },
  ].filter((item): item is { label: string; href: string } =>
    Boolean(item.href),
  );
  const projectImages = card.subPage.images.filter(
    (image): image is { name: string; url: string } => Boolean(image.url),
  );
  const imagePreview = useProjectImagePreview(projectImages);

  return (
    <div
      className="studio-dialog"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        className="studio-dialog__backdrop"
        onClick={onClose}
        tabIndex={-1}
        aria-hidden="true"
      />
      <article className="studio-dialog__panel" ref={panel}>
        <button
          className="studio-dialog__close"
          onClick={onClose}
          aria-label="Close project details"
        >
          ×
        </button>
        <p className="studio-kicker">Selected work</p>
        <h2>{title}</h2>
        {plain(card.body).length > 90 && (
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
          <div className="studio-chips">
            {card.subPage.tags.filter(plain).map((tag, index) => (
              <span key={`${tag}-${index}`}>{tag}</span>
            ))}
          </div>
        )}
        {!!urls.length && (
          <div className="studio-dialog__links">
            {urls.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
        {!!projectImages.length && (
          <div className="studio-dialog__images">
            {projectImages.map((image, index) => (
              <img
                key={`${image.name}-${index}`}
                src={image.url}
                alt={image.name || "Project image"}
                role="button"
                tabIndex={0}
                className="studio-dialog__image-trigger"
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
              className="studio-image-preview"
              role="dialog"
              aria-modal="true"
              aria-label={`Image preview: ${imagePreview.activeImage.name || "project image"}`}
              onKeyDown={imagePreview.handlePreviewKeyDown}
              onTouchStart={imagePreview.handlePreviewTouchStart}
              onTouchEnd={imagePreview.handlePreviewTouchEnd}
            >
              <div
                className="studio-image-preview__backdrop"
                aria-hidden="true"
                onClick={imagePreview.closePreview}
              />
              <div className="studio-image-preview__content">
                <img
                  src={imagePreview.activeImage.url}
                  alt={imagePreview.activeImage.name || "Project image"}
                />
                <span className="studio-image-preview__count">
                  {imagePreview.activeIndex! + 1} / {imagePreview.imageCount}
                </span>
                {imagePreview.hasMultipleImages && (
                  <>
                    <button
                      type="button"
                      className="studio-image-preview__previous"
                      aria-label="Show previous image"
                      onClick={imagePreview.showPrevious}
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      className="studio-image-preview__next"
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
                className="studio-image-preview__close"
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
