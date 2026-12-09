import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";

export interface ProjectPreviewImage {
  name: string;
  url: string;
}

const focusableSelector = "button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])";
const swipeThreshold = 48;

/**
 * Shared interaction behavior for project-image previews. Each portfolio theme
 * owns the lightbox markup and styles that use this hook.
 */
export const useProjectImagePreview = (images: ProjectPreviewImage[]) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const isOpen = activeIndex !== null;
  const imageCount = images.length;

  const activeImage = useMemo(
    () => (activeIndex === null ? null : images[activeIndex] ?? null),
    [activeIndex, images],
  );

  const closePreview = useCallback(() => setActiveIndex(null), []);

  const openPreview = useCallback((index: number, trigger?: HTMLElement | null) => {
    if (index < 0 || index >= imageCount) return;
    triggerRef.current = trigger ?? null;
    setActiveIndex(index);
  }, [imageCount]);

  const handleImageKeyDown = useCallback((event: KeyboardEvent<HTMLElement>, index: number) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    openPreview(index, event.currentTarget);
  }, [openPreview]);

  const showPrevious = useCallback(() => {
    if (imageCount < 2) return;
    setActiveIndex((index) => (index === null ? 0 : (index - 1 + imageCount) % imageCount));
  }, [imageCount]);

  const showNext = useCallback(() => {
    if (imageCount < 2) return;
    setActiveIndex((index) => (index === null ? 0 : (index + 1) % imageCount));
  }, [imageCount]);

  const handlePreviewTouchStart = useCallback((event: TouchEvent<HTMLElement>) => {
    const touch = event.touches[0];
    touchStartRef.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  }, []);

  const handlePreviewTouchEnd = useCallback((event: TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch || imageCount < 2) return;

    const distanceX = touch.clientX - start.x;
    const distanceY = touch.clientY - start.y;
    if (Math.abs(distanceX) < swipeThreshold || Math.abs(distanceX) <= Math.abs(distanceY)) return;

    if (distanceX < 0) showNext();
    else showPrevious();
  }, [imageCount, showNext, showPrevious]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => {
      previewRef.current?.querySelector<HTMLElement>("[data-project-image-preview-close]")?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus();
    };
  }, [isOpen]);

  const handlePreviewKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closePreview();
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      event.stopPropagation();
      showPrevious();
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      event.stopPropagation();
      showNext();
      return;
    }

    if (event.key !== "Tab" || !previewRef.current) return;

    const focusable = Array.from(previewRef.current.querySelectorAll<HTMLElement>(focusableSelector));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      event.stopPropagation();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      event.stopPropagation();
      first.focus();
    }
  }, [closePreview, showNext, showPrevious]);

  return {
    activeImage,
    activeIndex,
    closePreview,
    handleImageKeyDown,
    handlePreviewKeyDown,
    handlePreviewTouchEnd,
    handlePreviewTouchStart,
    hasMultipleImages: imageCount > 1,
    imageCount,
    isOpen,
    openPreview,
    previewRef,
    showNext,
    showPrevious,
  };
};
