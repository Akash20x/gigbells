import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import "react-quill-new/dist/quill.bubble.css";
import { setPreviewCardSubPageModal } from "../../redux/portfolioSlice";
import ReactQuill from "react-quill-new";
import { Link } from "react-router-dom";
import { FaRegFileCode } from "react-icons/fa";
import { FaExternalLinkAlt } from "react-icons/fa";
import { AppDispatch } from "../../redux/store";
import { Portfolio } from "../../misc/types";
import closeSvg from "../../assets/close.svg";
import { isContentEmpty } from "../../misc";
import { useProjectImagePreview } from "../../hooks/useProjectImagePreview";
import { createPortal } from "react-dom";

const CardPreview = () => {
  const dispatch = useDispatch<AppDispatch>();

  const state = useSelector(
    (state: { portfolio: Portfolio }) => state.portfolio,
  );

  const { editCard } = state;
  const projectImages = editCard.subPage.images.filter(
    (image): image is { name: string; url: string } => Boolean(image.url),
  );
  const imagePreview = useProjectImagePreview(projectImages);

  const handleClose = () => {
    dispatch(setPreviewCardSubPageModal(false));
    document.body.style.overflow = "auto";
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full justify-center text-center items-center pt-12">
        <div
          className="fixed inset-0 z-0 bg-gray-300 bg-opacity-75 transition-opacity"
          onClick={handleClose}
        />
        <div className="relative z-10 transform rounded-lg bg-white text-left shadow-xl transition-all py-8 md:py-12 px-8 md:px-16 h-full w-full">
          <div className="relative max-w-2xl mx-auto">
            <div className="absolute right-0 top-0 z-20 pr-4 pt-2 block">
              <button
                type="button"
                className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                aria-label="Close subpage preview"
                onClick={(event) => {
                  event.stopPropagation();
                  handleClose();
                }}
              >
                <img src={closeSvg} alt="" className="h-6 w-6" />
              </button>
            </div>

            <div className="text-3xl font-bold mb-12 text-neutral-700 text-left">
              <ReactQuill
                value={editCard?.body}
                readOnly={true}
                theme={"bubble"}
                className={`font-quill-heading`}
              />
            </div>

            <div className="subpage-preview-content space-y-8">
              {!isContentEmpty(editCard.subPage.description) && (
                <div>
                  <h3 className="font-semibold text-lg">Project Description</h3>
                  <ReactQuill
                    value={editCard.subPage.description}
                    readOnly={true}
                    theme={"bubble"}
                    className="mt-2 font-quill-normal-ns"
                  />
                </div>
              )}

              {!isContentEmpty(editCard.subPage.functionality) && (
                <div>
                  <h3 className="font-semibold text-lg">Functionality</h3>
                  <ReactQuill
                    value={editCard.subPage.functionality}
                    readOnly={true}
                    theme={"bubble"}
                    className="mt-2 font-quill-normal-ns"
                  />
                </div>
              )}

              {editCard?.subPage?.tags.length > 0 && (
                <div className="flex flex-col gap-2">
                  <h3 className="font-semibold text-lg w-full py-2">Tags</h3>
                  <div className="w-full flex gap-2 flex-wrap">
                    {editCard?.subPage?.tags.map((tag, index) => (
                      <div
                        key={index}
                        className="inline-flex shrink-0 border rounded-2xl px-3 py-1 text-sm bg-blue-100"
                      >
                        {tag}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {editCard.subPage.link && (
                <div className="flex gap-6 font-semibold">
                  {editCard.subPage.link.code && (
                    <Link
                      to={editCard.subPage.link.code}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <div className="bg-sky-300 flex gap-2 items-center cursor-pointer py-1 px-4 rounded-md shadow-lg hover:bg-blue-300 hover:border-orange-300 hover:border">
                        <FaRegFileCode />
                        Code
                      </div>
                    </Link>
                  )}
                  {editCard.subPage.link.live && (
                    <Link
                      to={editCard.subPage.link.live}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <div className="bg-sky-300 flex gap-2 items-center cursor-pointer py-1 px-4 rounded-md shadow-lg hover:bg-blue-300 hover:border-orange-300 hover:border">
                        <FaExternalLinkAlt />
                        Live
                      </div>
                    </Link>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-2 justify-center">
                {projectImages.map((image, index) => (
                  <img
                    key={`${image.name}-${index}`}
                    src={image.url}
                    alt={image.name || "Project image"}
                    role="button"
                    tabIndex={0}
                    className="block max-h-[30rem] max-w-full cursor-zoom-in py-4 focus-visible:rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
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
            </div>

            {imagePreview.isOpen &&
              imagePreview.activeImage &&
              createPortal(
                <div
                  ref={imagePreview.previewRef}
                  className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1d2c42] px-4 py-20 text-white sm:px-24"
                  role="dialog"
                  aria-modal="true"
                  aria-label={`Image preview: ${imagePreview.activeImage.name || "project image"}`}
                  onKeyDown={imagePreview.handlePreviewKeyDown}
                  onTouchStart={imagePreview.handlePreviewTouchStart}
                  onTouchEnd={imagePreview.handlePreviewTouchEnd}
                >
                  <div
                    className="absolute inset-0"
                    onClick={imagePreview.closePreview}
                    aria-hidden="true"
                  />
                  <img
                    src={imagePreview.activeImage.url}
                    alt={imagePreview.activeImage.name || "Project image"}
                    className="relative max-h-full max-w-full object-contain"
                  />
                  <button
                    data-project-image-preview-close
                    type="button"
                    className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-4xl font-light hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:right-10 sm:top-10 sm:h-14 sm:w-14 sm:rounded-xl"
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
                  {imagePreview.hasMultipleImages && (
                    <>
                      <button
                        type="button"
                        className="absolute left-2 top-1/2 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-4xl hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:left-10 sm:h-20 sm:w-20"
                        aria-label="Show previous image"
                        onClick={imagePreview.showPrevious}
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        className="absolute right-2 top-1/2 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-4xl hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:right-10 sm:h-20 sm:w-20"
                        aria-label="Show next image"
                        onClick={imagePreview.showNext}
                      >
                        ›
                      </button>
                    </>
                  )}
                  <span className="absolute bottom-5 text-sm font-semibold tracking-widest text-white/80">
                    {imagePreview.activeIndex! + 1} / {imagePreview.imageCount}
                  </span>
                </div>,
                document.body,
              )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardPreview;
