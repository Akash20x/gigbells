import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import defaultImg from "../assets/default.svg";
import { AppDispatch } from "../redux/store";
import { useDispatch, useSelector } from "react-redux";
import Cropper, { Area } from "react-easy-crop";
import { User } from "../misc/types";
import { editProfileImage } from "../services/profileServices";
import { getCloudinaryPublicId } from "../services/cloudinary";

const OUTPUT_SIZE = 512;

const CropPhotoModal = ({ src, onClose, onSave }: { src: string; onClose: () => void; onSave: (file: File) => Promise<void> }) => {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [isSaving, setIsSaving] = useState(false);
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
    const [cropSize, setCropSize] = useState(() => Math.min(340, Math.max(240, window.innerWidth - 64)));

    useEffect(() => {
        const updateCropSize = () => setCropSize(Math.min(340, Math.max(240, window.innerWidth - 64)));
        updateCropSize();
        window.addEventListener("resize", updateCropSize);
        return () => window.removeEventListener("resize", updateCropSize);
    }, []);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    const save = async () => {
        setIsSaving(true);
        try {
            const image = new Image();
            image.crossOrigin = "anonymous";
            await new Promise<void>((resolve, reject) => {
                image.onload = () => resolve();
                image.onerror = () => reject(new Error("Unable to load image"));
                image.src = src;
            });
            const canvas = document.createElement("canvas");
            canvas.width = OUTPUT_SIZE;
            canvas.height = OUTPUT_SIZE;
            const context = canvas.getContext("2d");
            if (!context) throw new Error("Canvas is unavailable");
            if (!croppedAreaPixels) throw new Error("Crop selection is unavailable");
            context.drawImage(image, croppedAreaPixels.x, croppedAreaPixels.y, croppedAreaPixels.width, croppedAreaPixels.height, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
            const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
            if (!blob) throw new Error("Unable to create cropped image");
            await onSave(new File([blob], "profile-photo.jpg", { type: "image/jpeg" }));
            onClose();
        } catch (error) {
            console.error("Unable to save crop:", error);
            alert("The crop could not be saved. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    return createPortal(
        <div className="fixed inset-0 z-[9999] overflow-y-auto overscroll-contain bg-slate-500/25" role="dialog" aria-modal="true" aria-labelledby="crop-profile-photo-title">
            <div className="flex min-h-full items-center justify-center p-4 sm:p-8">
                <div className="relative w-full max-w-6xl rounded-xl bg-white px-4 py-8 shadow-2xl sm:px-16 sm:py-12">
                <button type="button" className="absolute right-4 top-4 text-2xl leading-none text-slate-400 hover:text-slate-700 sm:right-8 sm:top-8" aria-label="Close crop photo dialog" onClick={onClose}>×</button>
                <h2 id="crop-profile-photo-title" className="text-center text-2xl font-bold text-slate-700">Crop profile photo</h2>
                <div className="relative mx-auto mt-8 h-[calc(100vw-4rem)] w-[calc(100vw-4rem)] max-h-[32rem] max-w-[32rem] overflow-hidden bg-[repeating-conic-gradient(#9ca3af_0%_25%,#e5e7eb_0%_50%)] bg-[length:16px_16px] sm:mt-12 sm:h-[32rem] sm:w-[32rem]">
                    <Cropper
                        image={src}
                        crop={crop}
                        onCropChange={setCrop}
                        onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
                        aspect={1}
                        cropShape="round"
                        cropSize={{ width: cropSize, height: cropSize }}
                        objectFit="contain"
                        showGrid={false}
                        restrictPosition
                        zoom={zoom}
                        minZoom={1}
                        maxZoom={3}
                        zoomWithScroll={false}
                        mediaProps={{ crossOrigin: "anonymous", alt: "Reposition profile photo" }}
                        style={{
                            containerStyle: { background: "transparent" },
                            cropAreaStyle: { border: "1px solid #38bdf8", color: "rgba(15, 23, 42, 0.52)" },
                        }}
                    />
                </div>
                <label className="mx-auto mt-4 flex w-full max-w-sm items-center gap-3 text-sm font-medium text-slate-600">
                    Zoom
                    <input className="w-full accent-slate-600" type="range" min="1" max="3" step="0.05" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} />
                </label>
                <button type="button" className="mt-4 w-full rounded-full bg-slate-600 px-4 py-3 text-sm font-bold text-white hover:bg-slate-700 disabled:cursor-wait disabled:opacity-70" onClick={() => void save()} disabled={isSaving}>{isSaving ? "Saving…" : "Save"}</button>
                </div>
            </div>
        </div>,
        document.body,
    );
};

const ProfileImage = () => {

    const dispatch = useDispatch<AppDispatch>();

    const state = useSelector((state: { user: User }) => state.user);
    const { profileImage } = state; 

    const [previewSrc, setPreviewSrc] = useState<string | null>(profileImage || null);
    const [isUploading, setIsUploading] = useState(false);
    const [isRemoving, setIsRemoving] = useState(false);
    const [cropSrc, setCropSrc] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setPreviewSrc(profileImage)     
    }, [profileImage])
    

    const processFile = async (file: File) => {
        setIsUploading(true);
        try {
                await dispatch(editProfileImage({ image: file })).unwrap();
        } catch (error) {
            console.error("Error processing file:", error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) processFile(file);
    };

    const handleClick = () => fileInputRef.current?.click();

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file && file.type.startsWith("image/")) {
            processFile(file);
        } else {
            alert("Please drop a valid image file.");
        }
    };

    const handleRemovePhoto = async () => {
        const publicId = getCloudinaryPublicId(previewSrc);
        if (!publicId) return;

        setIsRemoving(true);
        try {
            await dispatch(editProfileImage({ image: null, imageId: publicId })).unwrap();
            fileInputRef.current && (fileInputRef.current.value = "");
        } catch (error) {
            console.error("Error removing profile photo:", error);
        } finally {
            setIsRemoving(false);
        }

    };


    return (
        <div className="mb-6 sm:mb-0">
            <div className="w-full md:w-60">
                <div className="flex items-center flex-col">
                    <div
                        className="relative flex justify-center items-center w-36 h-36 sm:w-52 sm:h-52 bg-gray-200 aspect-square rounded-full overflow-hidden"
                        onDrop={handleDrop}
                        onDragOver={(e) => e.preventDefault()}
                        onClick={handleClick}
                    >
                        <div className="relative inline-block h-full w-full overflow-hidden rounded-full bg-gray-100 group">
                            {previewSrc ? (
                                <img
                                    src={previewSrc}
                                    alt="Profile Image"
                                    className="h-full w-full object-cover rounded-full"
                                />
                            ) : (
                                <>
                                    <div className="absolute top-0 hidden group-hover:flex w-full h-full justify-center items-center self-center uppercase text-sm font-bold text-gray-700">
                                        Add a photo
                                    </div>
                                    <img src={defaultImg} className="h-full w-full" />
                                </>
                            )}
                        </div>
                        {isUploading && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#f8ebfe]/95 text-center text-xs font-semibold text-slate-700" aria-live="polite">
                                <span className="h-8 w-8 animate-spin rounded-full border-4 border-slate-400/35 border-t-slate-600" aria-hidden="true" />
                                Uploading photo…
                            </div>
                        )}
                    </div>
                    {!previewSrc && 
                    <input
                        type="file"
                        name="photo"
                        id="photo"
                        accept="image/*"
                        className="mt-4 w-full px-4"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                    />
                    }
                    {previewSrc && (
                        <div className="mt-3 flex flex-nowrap justify-center gap-2">
                            <button
                                type="button"
                                className="shrink-0 rounded bg-white px-1.5 py-1 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 inline-flex items-center gap-1"
                                onClick={() => setCropSrc(previewSrc)}
                                disabled={isUploading || isRemoving}
                            >
                                <span aria-hidden="true">▣</span>
                                <span className="text-nowrap">Crop Photo</span>
                            </button>
                            <button
                                type="button"
                                className="shrink-0 rounded bg-white px-1.5 py-1 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 inline-flex items-center gap-1"
                                onClick={() => void handleRemovePhoto()}
                                disabled={isUploading || isRemoving}
                            >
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
                                        d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                                    ></path>
                                </svg>
                                <span className="text-nowrap">Remove Photo</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
            {cropSrc && <CropPhotoModal src={cropSrc} onClose={() => setCropSrc(null)} onSave={processFile} />}
        </div>
        );
};

export default ProfileImage;
