import { useEffect, useRef, useState } from "react";
import CloseIcon from "../assets/file-remove.svg";
import { deleteFromCloudinary, getCloudinaryPublicId, uploadToCloudinary } from "../services/cloudinary";
import ToastNotification from "./ToastNotification";

interface FileData {
  name: string;
  url?: string;
}

interface UploadImagesProps {
  data: FileData[];
  setData: (images: { name: string; url?: string }[]) => void;
}

interface PendingFile {
  id: string;
  name: string;
}

const PendingImageRow = ({ file }: { file: PendingFile }) => (
  <div className="text-blue bg-white px-4 py-2 flex items-center justify-between border rounded-md shadow-sm">
    <div className="h-10 w-10 shrink-0 rounded-md bg-gray-100 flex items-center justify-center" role="status" aria-label={`Uploading ${file.name}`}>
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-500" aria-hidden="true" />
    </div>
    <span className="max-w-[10rem] sm:max-w-[20rem] md:max-w-[10rem] lg:max-w-[24rem]">{file.name}</span>
    <span className="h-3 w-3" aria-hidden="true" />
  </div>
);


const UploadImages = ({ data, setData }: UploadImagesProps) => {

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dataRef = useRef(data);
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);
 
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const uploads = files.map((file, index) => ({
      file,
      id: `${Date.now()}-${index}-${file.name}`,
    }));

    setPendingFiles((current) => [
      ...current,
      ...uploads.map(({ id, file }) => ({ id, name: file.name })),
    ]);
    event.target.value = "";

    uploads.forEach(async ({ file, id }) => {
      try {
        const url = await uploadToCloudinary(file);

        if (!url) {
          ToastNotification(`Could not upload ${file.name}`);
          return;
        }

        const nextFiles = [...dataRef.current, { name: file.name, url }];
        dataRef.current = nextFiles;
        setData(nextFiles);
      } catch {
        ToastNotification(`Could not upload ${file.name}`);
      } finally {
        setPendingFiles((current) => current.filter((pending) => pending.id !== id));
      }
    });
  };

  const handleRemoveFile = async (index: number) => {
    const nextFiles = dataRef.current.filter((_, i) => i !== index);
    dataRef.current = nextFiles;
    setData(nextFiles);

    const imgUrl = data[index].url 
    const publicId = getCloudinaryPublicId(imgUrl);

    if(publicId){
      const deletionSuccess = await deleteFromCloudinary(publicId);
      if (!deletionSuccess) return
    }
  };

 
  return (
    <div className="border border-gray-300 p-4">
      <div className="flex gap-2">
        <p className="font-semibold">Add Images</p>
      </div>

      <div className="py-4 flex items-center gap-4">
        <label className="bg-gray-50 py-2 border-blue-400 border px-2 flex justify-center cursor-pointer shadow-btn rounded-md text-blue-500 font-bold tracking-wide w-[10rem]">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <p className="flex items-center gap-1 cursor-pointer">Upload</p>
        </label>
      </div>

      {(data.length > 0 || pendingFiles.length > 0) && (
        <div className="mt-2 space-y-2">
          {data.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="text-blue bg-white px-4 py-2 flex items-center justify-between border rounded-md shadow-sm"
            >
              <img src={file.url} alt="Image" className="h-10 w-10 object-cover rounded-md" />
              <span className=" max-w-[10rem] sm:max-w-[20rem] md:max-w-[10rem] lg:max-w-[24rem]">{file.name}</span>
              <img
                src={CloseIcon}
                className="h-3 w-3 cursor-pointer"
                alt="Remove Icon"
                onClick={() => handleRemoveFile(index)}
              />
            </div>
          ))}
          {pendingFiles.map((file) => <PendingImageRow key={file.id} file={file} />)}
        </div>
      )}
    </div>
  );
};

export default UploadImages;
