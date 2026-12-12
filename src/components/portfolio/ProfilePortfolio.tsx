import addSvg from "../../assets/addSvg.svg";
import openingSmArrow from "../../assets/openingSmArrow.svg";
import plusIconSvg from "../../assets/plusIconSvg.svg";
import editSvg from "../../assets/editSvg.svg";
import closeSvg from "../../assets/close.svg";
import deleteSvg from "../../assets/deleteSvg.svg";
import renameSvg from "../../assets/renameSvg.svg";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import "react-quill-new/dist/quill.bubble.css";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import {
  createCollection,
  deleteCard,
  deleteCollection,
  editCollection,
  reorderCollections,
  updateCollectionVisibility,
} from "../../services/portfolioServices";
import {
  resetEditCard,
  saveNewCollection,
  setNewCollectionName,
  setPreviewCardSubPageModal,
  setSelectedCollectionIndex,
  setShowCardModal,
  setShowCollectionModal,
  setShowRenameCollectionModal,
  setUpdateCard,
} from "../../redux/portfolioSlice";
import CardImage from "./CardImage";
import EditCard from "./EditCard";
import { getRGBA, isContentEmpty } from "../../misc";
import { textColorMapping } from "../../misc/constant";
import CardPreview from "./CardPreview";
import ToastNotification from "../ToastNotification";
import { Card, Portfolio } from "../../misc/types";
import { AppDispatch } from "../../redux/store";
import { useEffect, useMemo, useRef, useState } from "react";
import ReorderCollectionsModal from "./ReorderCollectionsModal";
import { useLocation } from "react-router-dom";
import { FiEye, FiEyeOff, FiLink } from "react-icons/fi";

const collectionSlug = (name: string | undefined, index: number) => {
  const slug = (name ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || `collection-${index + 1}`;
};

const ProfilePortfolio = () => {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();

  const state = useSelector(
    (state: { portfolio: Portfolio }) => state.portfolio,
  );

  const {
    collections,
    newCollectionName,
    showCollectionModal,
    showRenameCollectionModal,
    selectedCollectionIndex,
    showCardModal,
    previewCardSubPageModal,
    loading,
  } = state;
  const canReorderCollections =
    collections.length > 1 &&
    collections.every((collection) => Boolean(collection._id));
  const collectionMetadata = useMemo(() => {
    const usedSlugs = new Set<string>();

    return collections.map((collection, index) => {
      const collectionKey = collection._id ?? `${collection.name}-${index}`;
      const baseSlug = collectionSlug(collection.name, index);
      let slug = baseSlug;
      let suffix = 2;

      while (usedSlugs.has(slug)) {
        slug = `${baseSlug}-${suffix}`;
        suffix += 1;
      }

      usedSlugs.add(slug);
      return { collectionKey, slug };
    });
  }, [collections]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newCollectionName.trim() !== "") {
      dispatch(saveNewCollection(newCollectionName));
      dispatch(setNewCollectionName(""));
      dispatch(setShowCollectionModal(false));
      dispatch(createCollection({ name: newCollectionName }));

      ToastNotification("Section added");
    }
    document.body.style.overflow = "auto";
  };

  const handleClose = () => {
    dispatch(setShowCollectionModal(false));
    dispatch(setNewCollectionName(""));
    document.body.style.overflow = "auto";
  };

  const handleAddCard = (index: number) => {
    dispatch(resetEditCard());
    dispatch(setSelectedCollectionIndex(index));
    dispatch(setShowCardModal(true));
    document.body.style.overflow = "hidden";
  };

  const handleRenameCollection = (index: number) => {
    dispatch(setSelectedCollectionIndex(index));
    dispatch(setNewCollectionName(collections[index].name ?? ""));
    dispatch(setShowRenameCollectionModal(true));
    document.body.style.overflow = "hidden";
  };

  const handleDeleteCollection = (collectionId: string) => {
    if (
      window.confirm("Are you sure. All cards from this section will be lost.")
    ) {
      dispatch(deleteCollection(collectionId));
    }
  };

  const handleRenameSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (selectedCollectionIndex !== null && newCollectionName.trim() !== "") {
      const collectionId = collections[selectedCollectionIndex]._id ?? "";

      dispatch(editCollection({ name: newCollectionName, collectionId }));
      dispatch(setNewCollectionName(""));
      dispatch(setShowRenameCollectionModal(false));
      dispatch(setSelectedCollectionIndex(null));
    }
    document.body.style.overflow = "auto";
  };

  const handleEditCard = (
    card: Card,
    cardIndex: number,
    collectionIndex: number,
  ) => {
    dispatch(setShowCardModal(true));
    dispatch(setSelectedCollectionIndex(collectionIndex));
    dispatch(
      setUpdateCard({
        cardIndex: cardIndex,
        style: card.style,
        color: card.color,
        opacity: card.opacity,
        size: card.size,
        body: card.body,
        bodyPos: card.bodyPos,
        url: card.url,
        image: card.image,
        mediaKind: card.mediaKind,
        isSubPage: card.isSubPage,
        subPage: card.subPage,
      }),
    );
    document.body.style.overflow = "hidden";
  };

  const handleDeleteCard = (cardIndex: number, collectionIndex: number) => {
    if (window.confirm("Are you sure?.")) {
      const collectionId = collections[collectionIndex]._id ?? "";
      const cardId = collections[collectionIndex].cards[cardIndex]._id;

      if (cardId) {
        dispatch(deleteCard({ cardId, collectionId }));
        ToastNotification("Card deleted.");
      }
    }
  };

  const handleViewCard = (cardIndex: number, card: Card) => {
    dispatch(setPreviewCardSubPageModal(true));
    dispatch(
      setUpdateCard({
        cardIndex: cardIndex,
        style: card.style,
        color: card.color,
        opacity: card.opacity,
        size: card.size,
        body: card.body,
        bodyPos: card.bodyPos,
        url: card.url,
        image: card.image,
        mediaKind: card.mediaKind,
        isSubPage: card.isSubPage,
        subPage: card.subPage,
      }),
    );
    document.body.style.overflow = "hidden";
  };

  const [openCollections, setOpenCollections] = useState<
    Record<string, boolean>
  >({});
  const [showReorderModal, setShowReorderModal] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [visibilitySavingId, setVisibilitySavingId] = useState<string | null>(
    null,
  );
  const copiedTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toggleCollection = (collectionId: string) => {
    setOpenCollections((prev) => ({
      ...prev,
      [collectionId]: !prev[collectionId],
    }));
  };

  const handleCopyCollectionUrl = async (
    event: React.MouseEvent<HTMLButtonElement>,
    slug: string,
  ) => {
    event.stopPropagation();
    const url = `${window.location.origin}/dashboard#${encodeURIComponent(slug)}`;

    try {
      await navigator.clipboard.writeText(url);
      if (copiedTimeout.current) clearTimeout(copiedTimeout.current);
      setCopiedSlug(slug);
      copiedTimeout.current = setTimeout(() => setCopiedSlug(null), 2200);
    } catch {
      ToastNotification("Could not copy the dashboard URL");
    }
  };

  const handleCollectionVisibility = async (
    event: React.MouseEvent<HTMLButtonElement>,
    collectionId: string,
    isPublished: boolean,
  ) => {
    event.stopPropagation();
    setVisibilitySavingId(collectionId);

    try {
      await dispatch(
        updateCollectionVisibility({ collectionId, isPublished: !isPublished }),
      ).unwrap();
    } catch {
      // Keep the previous saved state visible when the update fails.
    } finally {
      setVisibilitySavingId(null);
    }
  };

  useEffect(
    () => () => {
      if (copiedTimeout.current) clearTimeout(copiedTimeout.current);
    },
    [],
  );

  useEffect(() => {
    let slug = "";

    try {
      slug = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }

    if (!slug) return;

    const target = collectionMetadata.find(
      (collection) => collection.slug === slug,
    );
    if (!target) return;

    setOpenCollections((current) =>
      current[target.collectionKey]
        ? current
        : { ...current, [target.collectionKey]: true },
    );

    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById(slug)?.scrollIntoView({ block: "start" });
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [collectionMetadata, location.hash]);

  const handleSaveCollectionOrder = async (collectionIds: string[]) => {
    try {
      await dispatch(reorderCollections(collectionIds)).unwrap();
      setShowReorderModal(false);
      ToastNotification("Collection order saved");
    } catch {
      ToastNotification("Could not save collection order");
    }
  };

  return (
    <div className="mx-auto max-w-4xl pb-20 px-4 lg:px-0 mt-10">
      <div
        className={`${collections.length === 0 ? "hidden sm:flex" : "flex"} justify-center gap-4 sm:justify-end`}
      >
        <div
          onClick={() => {
            dispatch(setShowCollectionModal(true));
            dispatch(setNewCollectionName(""));
            document.body.style.overflow = "hidden";
          }}
          className="cursor-pointer rounded bg-white px-2 py-1 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
        >
          <span className="flex-1 flex items-center text-center w-full gap-1">
            <img src={addSvg} alt="" className="h-4" />
            <span className="flex-1">add collection</span>
          </span>
        </div>
        {canReorderCollections && (
          <button
            type="button"
            onClick={() => setShowReorderModal(true)}
            className="cursor-pointer rounded bg-white px-2 py-1 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
          >
            <span className="flex items-center gap-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                aria-hidden="true"
                className="h-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3l-3 3"
                />
              </svg>
              reorder collections
            </span>
          </button>
        )}
      </div>

      {collections.length === 0 && (
        <button
          type="button"
          onClick={() => {
            document.body.style.overflow = "hidden";
            dispatch(setShowCollectionModal(true));
            dispatch(setNewCollectionName(""));
          }}
          className="mt-8 flex w-full flex-col items-center rounded-lg border-2 border-dashed border-gray-300 p-8 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:hidden"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="h-12 w-12 text-gray-400"
          >
            <path
              fillRule="evenodd"
              d="M12 3.75a.75.75 0 01.75.75v6.75h6.75a.75.75 0 010 1.5h-6.75v6.75a.75.75 0 01-1.5 0v-6.75H4.5a.75.75 0 010-1.5h6.75V4.5a.75.75 0 01.75-.75z"
              clipRule="evenodd"
            ></path>
          </svg>
          <span className="mt-4 text-sm font-semibold text-gray-900">
            Add a collection
          </span>
        </button>
      )}

      {/* Collection Modal  */}
      {showCollectionModal && (
        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full justify-center text-center items-center p-2 md:p-4">
            <div className="fixed inset-0 bg-gray-300 bg-opacity-75 transition-opacity"></div>
            <div className="relative transform rounded-lg bg-white text-left shadow-xl transition-all py-8 md:py-12 px-8 md:px-16 h-full sm:my-8 w-full max-w-6xl lg:h-4/5">
              <div className="relative max-w-full">
                <div className="absolute right-0 top-0 pr-4 pt-2 sm:pt-4 block">
                  <div
                    className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 cursor-pointer"
                    onClick={handleClose}
                  >
                    <img src={closeSvg} className="h-6 w-6" />
                  </div>
                </div>

                <div className="text-2xl sm:text-3xl font-bold mb-12 text-neutral-700 text-center">
                  Create collection
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="w-full border-2 rounded-2xl px-4 sm:px-6 py-2 sm:py-3 flex flex-col focus-within:border-black">
                    <label className="text-sm" htmlFor="collection_name">
                      Name
                    </label>
                    <input
                      className="sm:text-md disabled:bg-gray-100 disabled:cursor-not-allowed outline-none"
                      autoFocus
                      type="text"
                      id="collection_name"
                      value={newCollectionName}
                      onChange={(e) =>
                        dispatch(setNewCollectionName(e.target.value))
                      }
                    />
                  </div>

                  <div className="flex mt-4 space-x-4">
                    <button
                      type="submit"
                      className="rounded-full bg-gray-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-gray-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600"
                    >
                      <span className="flex-1 flex items-center text-center w-full gap-1">
                        <span className="flex-1">Save</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className="rounded-full bg-gray-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-gray-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 opacity-60"
                      onClick={handleClose}
                    >
                      <span className="flex-1 flex items-center text-center w-full gap-1">
                        <span className="flex-1">Cancel</span>
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rename Collection Modal */}
      {showRenameCollectionModal && (
        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full justify-center text-center items-center p-2 md:p-4">
            <div className="fixed inset-0 bg-gray-300 bg-opacity-75 transition-opacity"></div>
            <div className="relative transform rounded-lg bg-white text-left shadow-xl transition-all py-8 md:py-12 px-8 md:px-16 h-full sm:my-8 w-full max-w-6xl lg:h-4/5">
              <div className="relative max-w-full">
                <div className="absolute right-0 top-0 pr-4 pt-2 sm:pt-4 block">
                  <div
                    className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 cursor-pointer"
                    onClick={() => {
                      dispatch(setShowRenameCollectionModal(false));
                      document.body.style.overflow = "auto";
                    }}
                  >
                    <img src={closeSvg} className="h-6 w-6" />
                  </div>
                </div>

                <div className="text-2xl sm:text-3xl font-bold mb-12 text-neutral-700 text-center">
                  Edit collection
                </div>

                <form onSubmit={handleRenameSubmit}>
                  <div className="w-full border-2 rounded-2xl px-4 sm:px-6 py-2 sm:py-3 flex flex-col focus-within:border-black">
                    <label className="text-sm" htmlFor="rename_collection_name">
                      Name
                    </label>
                    <input
                      className="sm:text-md disabled:bg-gray-100 disabled:cursor-not-allowed outline-none"
                      autoFocus
                      type="text"
                      id="rename_collection_name"
                      value={newCollectionName}
                      onChange={(e) =>
                        dispatch(setNewCollectionName(e.target.value))
                      }
                    />
                  </div>

                  <div className="flex mt-4 space-x-4">
                    <button
                      type="submit"
                      className="rounded-full bg-gray-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-gray-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600"
                    >
                      <span className="flex-1 flex items-center text-center w-full gap-1">
                        <span className="flex-1">Save</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className="rounded-full bg-gray-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-gray-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 opacity-60"
                      onClick={() => {
                        dispatch(setShowRenameCollectionModal(false));
                        document.body.style.overflow = "auto";
                      }}
                    >
                      <span className="flex-1 flex items-center text-center w-full gap-1">
                        <span className="flex-1">Cancel</span>
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Card Modal  */}
      {showCardModal && <EditCard />}
      {showReorderModal && (
        <ReorderCollectionsModal
          collections={collections}
          saving={loading}
          onClose={() => setShowReorderModal(false)}
          onSave={handleSaveCollectionOrder}
        />
      )}

      {/* Collections & Cards  */}
      <div className="my-4">
        {collections.map((collection, collectionIndex) => {
          const { collectionKey, slug } = collectionMetadata[collectionIndex];
          const isPublished = collection.isPublished !== false;
          const isVisibilitySaving = visibilitySavingId === collection._id;
          return (
            <div
              id={slug}
              key={collectionKey}
              onClick={() => toggleCollection(collectionKey)}
              className={`flex flex-col w-full  border-b mt-10 border-b-gray-800 sm:border-b-0 ${openCollections[collectionKey] ? "" : "cursor-pointer"} md:cursor-default`}
            >
              <div className="flex w-full mb-4 gap-4 flex-col sm:flex-row">
                <div className="flex-1 text-xl font-semibold">
                  <div className="active:bg-sky-100 md:active:bg-transparent transition-colors duration-300 flex justify-between items-center w-full cursor-pointer sm:cursor-auto">
                    <span className="flex items-center gap-2">
                      <span>{collection.name}</span>
                      {!isPublished && (
                        <span className="rounded-md border border-pink-200 bg-pink-50 px-2 py-0.5 text-sm font-medium text-pink-600">
                          Hidden
                        </span>
                      )}
                    </span>
                    <img
                      src={openingSmArrow}
                      alt=""
                      className={`sm:hidden h-6 shrink-0 transition-transform duration-300 ${
                        openCollections[collectionKey]
                          ? "-rotate-90"
                          : "rotate-0"
                      }`}
                    />
                  </div>
                </div>
                <div className="">
                  <div className="flex flex-row justify-start sm:justify-evenly gap-2 w-full xs:w-auto flex-wrap">
                    <div
                      onClick={() => handleAddCard(collectionIndex)}
                      className="rounded cursor-pointer bg-white px-2 py-1 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 inline-flex self-end"
                    >
                      <span className="flex-1 flex items-center text-center w-full gap-1">
                        <img src={addSvg} alt="" className="h-4" />
                        <span className="flex-1">add card</span>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(event) =>
                        void handleCopyCollectionUrl(event, slug)
                      }
                      className="rounded bg-white px-2 py-1 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 inline-flex self-end"
                    >
                      <span className="flex items-center text-center gap-1">
                        {copiedSlug !== slug && (
                          <FiLink aria-hidden="true" className="h-4 w-4" />
                        )}
                        <span>
                          {copiedSlug === slug ? "Copied 👌" : "copy URL"}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={(event) => {
                        if (collection._id)
                          void handleCollectionVisibility(
                            event,
                            collection._id,
                            isPublished,
                          );
                      }}
                      disabled={!collection._id || isVisibilitySaving}
                      className="rounded bg-white px-2 py-1 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 inline-flex self-end"
                    >
                      <span className="flex items-center text-center gap-1">
                        {isPublished ? (
                          <FiEyeOff aria-hidden="true" className="h-4 w-4" />
                        ) : (
                          <FiEye aria-hidden="true" className="h-4 w-4" />
                        )}
                        <span>
                          {isVisibilitySaving
                            ? "saving"
                            : isPublished
                              ? "hide"
                              : "publish"}
                        </span>
                      </span>
                    </button>
                    <div
                      onClick={() => handleRenameCollection(collectionIndex)}
                      className="rounded cursor-pointer bg-white px-2 py-1 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 inline-flex self-end"
                    >
                      <span className="flex-1 flex items-center text-center w-full gap-1">
                        <img src={renameSvg} className="h-4" alt="" />
                        <span className="flex-1">rename</span>
                      </span>
                    </div>
                    <div
                      onClick={() =>
                        collection._id && handleDeleteCollection(collection._id)
                      }
                      className="rounded cursor-pointer bg-white px-2 py-1 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 inline-flex self-end"
                    >
                      <span className="flex-1 flex items-center text-center w-full gap-1">
                        <img src={deleteSvg} className="h-4" alt="" />
                        <span className="flex-1">delete</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div
                onClick={(e) => e.stopPropagation()}
                className={`grid grid-rows-2 ${openCollections[collectionKey] ? "" : "hidden"} sm:grid grid-flow-col auto-cols-[16rem] auto-rows-[32rem] overflow-x-auto gap-8 py-2`}
              >
                {collection.cards.length === 0 ? (
                  <div
                    onClick={() => handleAddCard(collectionIndex)}
                    className="relative cursor-pointer hidden only:block w-full rounded-lg border-2 border-dashed border-gray-300 p-12 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 row-span-2"
                  >
                    <img
                      src={plusIconSvg}
                      className="mx-auto h-12 w-12 text-gray-400"
                      alt=""
                    />
                    <span className="mt-2 block text-sm font-semibold text-gray-900">
                      Add a card
                    </span>
                  </div>
                ) : (
                  <>
                    {collection?.cards?.map((card, cardIndex) => (
                      <div
                        key={`${collectionIndex}-${cardIndex}`}
                        className={`relative w-64 ${card.size === "large" ? "row-span-2 h-[calc(34rem)]" : "h-64"}`}
                      >
                        <div className="flex rounded-3xl relative group bg-[#ffe7ce] h-full w-full">
                          <div
                            className={`relative flex w-full h-full ${card.url || card.isSubPage ? "cursor-pointer" : "cursor-default"} ${card.isSubPage ? "subpage-card" : ""}`}
                            onClick={
                              card.isSubPage
                                ? () => handleViewCard(cardIndex, card)
                                : undefined
                            }
                          >
                            {!showCardModal && card.url && (
                              <a
                                href={card.url}
                                target="_blank"
                                className="absolute z-30 inset-auto w-full h-full"
                              ></a>
                            )}

                            {card.style === "text" && (
                              <div
                                className="flex-1 rounded-3xl flex flex-col h-full items-center justify-center text-center text-lg px-8"
                                style={{ background: card.color }}
                              >
                                {!isContentEmpty(card.body) && (
                                  <ReactQuill
                                    value={card.body}
                                    readOnly={true}
                                    theme={"bubble"}
                                    className={`font-quill max-w-[12rem] ${card.isSubPage ? "cursor-pointer" : ""} ${textColorMapping[card.color]}`}
                                  />
                                )}
                              </div>
                            )}

                            {card.style === "image" && (
                              <CardImage
                                cardImg={card.image}
                                mediaKind={card.mediaKind}
                                style="image"
                              />
                            )}

                            {(card.style === "text_image" ||
                              card.style === "gif") && (
                              <>
                                <CardImage
                                  cardImg={card.image}
                                  mediaKind={card.mediaKind}
                                  style={card.style}
                                />
                                {!isContentEmpty(card.body) && (
                                  <div className="absolute flex items-end justify-center w-full h-full flex-grow-0 overflow-y-hidden">
                                    <div className={`relative ${card.bodyPos === "top" ? "w-[95%]" : "w-4/5"} h-full flex justify-center text-center`}>
                                      <div
                                        className={`absolute rounded-2xl leading-none md:leading-tight px-1.5 py-0.5 md:px-1.5 md:py-1.5 ${card.bodyPos === "top" ? "top-16" : "bottom-[1.5rem]"} bg-[#ffe7ce]/100`}
                                        style={{
                                          background: getRGBA(
                                            card.color,
                                            card.opacity,
                                          ),
                                        }}
                                      >
                                        <div>
                                          <ReactQuill
                                            value={card.body}
                                            readOnly={true}
                                            theme={"bubble"}
                                            className={`font-quill-text-image ${card.bodyPos === "top" ? "max-w-full" : "max-w-[12rem]"} ${card.isSubPage ? "cursor-pointer" : ""} ${textColorMapping[card.color]}`}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </>
                            )}

                            {card.url && (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                aria-hidden="true"
                                className="absolute inset-auto bottom-0 right-0 mr-4 mb-4 text-black h-8 group-hover:h-10 transition-all origin-center bg-[#ffe7ce] rounded-full p-2"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M19.902 4.098a3.75 3.75 0 00-5.304 0l-4.5 4.5a3.75 3.75 0 001.035 6.037.75.75 0 01-.646 1.353 5.25 5.25 0 01-1.449-8.45l4.5-4.5a5.25 5.25 0 117.424 7.424l-1.757 1.757a.75.75 0 11-1.06-1.06l1.757-1.757a3.75 3.75 0 000-5.304zm-7.389 4.267a.75.75 0 011-.353 5.25 5.25 0 011.449 8.45l-4.5 4.5a5.25 5.25 0 11-7.424-7.424l1.757-1.757a.75.75 0 111.06 1.06l-1.757 1.757a3.75 3.75 0 105.304 5.304l4.5-4.5a3.75 3.75 0 00-1.035-6.037.75.75 0 01-.354-1z"
                                  clipRule="evenodd"
                                ></path>
                              </svg>
                            )}
                          </div>
                          {!showCardModal && (
                            <div className="absolute inset-auto top-0 mt-4 px-4 w-full hidden group-hover:flex justify-between items-center z-30 gap-4">
                              <div
                                className="rounded bg-white px-2 py-1 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 inline-flex self-end -rotate-12 cursor-pointer"
                                onClick={() =>
                                  handleEditCard(
                                    card,
                                    cardIndex,
                                    collectionIndex,
                                  )
                                }
                              >
                                <span className="flex-1 flex items-center text-center w-full gap-1 cursor-pointer">
                                  <img src={editSvg} className="h-4" alt="" />
                                  <span className="flex-1">edit</span>
                                </span>
                              </div>
                              <div
                                className="rounded bg-white px-2 py-1 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 inline-flex self-end rotate-12 cursor-pointer"
                                onClick={() =>
                                  handleDeleteCard(cardIndex, collectionIndex)
                                }
                              >
                                <span className="flex-1 flex items-center text-center w-full gap-1 cursor-pointer">
                                  <img src={deleteSvg} className="h-4" alt="" />
                                  <span className="flex-1">delete</span>
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add collection  */}
      {collections.length > 1 && (
        <a
          className="hidden sm:block relative group cursor-pointer w-full rounded-lg border-2 border-dashed border-gray-300 py-1 hover:py-4 hover:pb-6 text-center hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 row-span-2 transitions-all mt-8 mb-6 sm:mb-0"
          onClick={() => {
            document.body.style.overflow = "hidden";
            dispatch(setShowCollectionModal(true));
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="mx-auto h-12 w-12 text-gray-400"
          >
            <path
              fillRule="evenodd"
              d="M12 3.75a.75.75 0 01.75.75v6.75h6.75a.75.75 0 010 1.5h-6.75v6.75a.75.75 0 01-1.5 0v-6.75H4.5a.75.75 0 010-1.5h6.75V4.5a.75.75 0 01.75-.75z"
              clipRule="evenodd"
            ></path>
          </svg>
          <span className="block mt-0 sm:group-hover:mt-2 text-sm font-semibold text-gray-900 sm:opacity-0 sm:h-0 sm:group-hover:opacity-100 sm:group-hover:h-4 transitions-all">
            Add a collection
          </span>
        </a>
      )}

      {/* SubPage Modal  */}
      {previewCardSubPageModal && <CardPreview />}
    </div>
  );
};

export default ProfilePortfolio;
