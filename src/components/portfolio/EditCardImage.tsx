import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { setEditCard } from "../../redux/portfolioSlice";
import { colorMapping } from "../../misc/constant";
import { AppDispatch } from "../../redux/store";
import { Portfolio } from "../../misc/types";
import { deleteFromCloudinary, getCloudinaryPublicId, uploadToCloudinary } from "../../services/cloudinary";
import ToastNotification from "../ToastNotification";
import { hasCardMediaForStyle } from "../../misc";

const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];


const EditCardImage = () => {

    const dispatch = useDispatch<AppDispatch>();
    
    const state = useSelector((state: { portfolio: Portfolio }) => state.portfolio);
    
    const { editCard: { color: textColor, image: cardImg, mediaKind, style } } = state;
    const isGifCard = style === "gif";
    const hasCompatibleMedia = hasCardMediaForStyle(cardImg, mediaKind, style);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);


    const processFile = async (file: File) => {
        const isValidType = isGifCard
            ? file.type === "image/gif"
            : IMAGE_TYPES.includes(file.type);

        if (!isValidType) {
            ToastNotification(isGifCard ? "Please select a GIF file" : "Please select a JPG, PNG, or WebP image");
            return;
        }

        if (file.size > MAX_UPLOAD_SIZE) {
            ToastNotification("Please select a file smaller than 10 MB");
            return;
        }

        setIsUploading(true);
        try {
    
            const imageUrl = await uploadToCloudinary(file);

            if(imageUrl){
                dispatch(setEditCard({ field: 'image', value: imageUrl }));
                dispatch(setEditCard({ field: 'mediaKind', value: isGifCard ? 'gif' : 'image' }));
            } else {
                ToastNotification(isGifCard ? "Could not upload the GIF" : "Could not upload the image");
            }
    
        } catch (error) {
            console.error('Error processing file:', error);
            ToastNotification(isGifCard ? "Could not upload the GIF" : "Could not upload the image");
        } finally {
            setIsUploading(false);
        }
    };


    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file) {
            processFile(file);
        }
    };


    const handleClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            processFile(file);
        }
    };


    const handleRemovePhoto = async () => {
        const publicId = getCloudinaryPublicId(cardImg);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }      
        if(publicId){
            const deletionSuccess = await deleteFromCloudinary(publicId);
            if (!deletionSuccess) return
        }
        dispatch(setEditCard({ field: 'image', value: '' }));
        dispatch(setEditCard({ field: 'mediaKind', value: undefined }));
    };
    
    

  return (
    <>    
    {!hasCompatibleMedia ?
        <div 
            className="relative flex min-h-0 flex-1 justify-center items-center border-4 border-dashed m-4 font-bold uppercase rounded-xl text-center px-4 z-30"
            style={{ color: colorMapping[textColor], borderColor: colorMapping[textColor] }} 
            onDrop={isUploading ? undefined : handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={isUploading ? undefined : handleClick}
        >
            {isUploading ? (
                <div className="flex flex-col items-center gap-3 normal-case" role="status" aria-live="polite">
                    <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-gray-300 border-t-pink-600" aria-hidden="true" />
                    <div className="space-y-1">
                        <p className="text-sm font-semibold text-gray-900">Uploading {isGifCard ? "GIF" : "image"}</p>
                        <p className="text-xs font-medium text-gray-500">This can take a moment</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-2">
                    <p>{isGifCard ? "drag GIF here or click to upload" : "drag image or click to upload"}</p>
                    {isGifCard && <p className="text-xs normal-case font-medium">Maximum size 10 MB</p>}
                </div>
            )}

            <input
                type="file"
                name="photo"
                id="photo"
                accept={isGifCard ? "image/gif" : "image/jpeg,image/png,image/webp"}
                className="mt-4 w-full px-4 hidden"
                ref={fileInputRef}
                onChange={handleFileChange}
            />
                                         
        </div>
        : 
        <div className="relative flex h-full min-h-0 flex-1 flex-col justify-center items-center font-bold uppercase rounded-xl text-center -z-0">
            <img
                src={cardImg}
                alt={isGifCard ? "Card GIF preview" : "Card image preview"}
                className="block h-full min-h-0 w-full object-cover rounded-xl"
            />
                                                        
            <div className="absolute left-0 right-0 top-full mt-2 flex flex-row justify-center items-center gap-2">
                <button
                    className="rounded bg-white w-1/2 px-2 py-1 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 inline-flex items-center gap-1"
                    type="button"
                    onClick={handleRemovePhoto}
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
                    <span className="text-nowrap">Remove {isGifCard ? "GIF" : "image"}</span>
                </button>
            </div>
        </div>
    }
    </>
  )
}

export default EditCardImage
