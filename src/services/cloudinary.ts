import apiClient from "./apiClient";
import { backendApiUrl } from "../config/environment";

const BASE_API = `${backendApiUrl}/api`

export const getCloudinaryPublicId = (url?: string | null) => {
    if (!url) return null;

    const uploadPath = url.split('/upload/')[1];
    if (!uploadPath) return null;

    return uploadPath.replace(/^v\d+\//, '').replace(/\.[^/.]+$/, '');
};

export const uploadToCloudinary = async (file: File) => {
    
    const formData = new FormData();
    formData.append("image", file);

    try {
        const response = await apiClient.post(`${BASE_API}/upload-image`, formData,
            {
                headers: { 
                    "Content-Type": "multipart/form-data",
                    Authorization: "Bearer " + localStorage.getItem("token"),
                 },
            }
        )
        const data = await response.data.url
        return data; 
    } catch (error) {
        return null;
    }
};



export const deleteFromCloudinary = async (publicId: string) => {

    
    try {

        const response = await apiClient.post(`${BASE_API}/delete-image`, { public_id: publicId }, {
            headers: { 
                Authorization: "Bearer " + localStorage.getItem("token"),
             },
        });

        const message = await response.data.message 

        if (message) {
            return true;
        }
    } catch (error) {
        console.error("Error deleting image:", error);
        return false;
    }
};
