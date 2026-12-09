import { createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from './apiClient'
import { setPortfolio } from '../redux/portfolioSlice';
import { Education, Position, ProfileData, Service } from '../misc/types';
import type { PortfolioDesign } from '../portfolioDesigns/designRegistry';
import { handleAxiosError } from '../misc';
import { backendApiUrl } from "../config/environment";

const BASE_API = `${backendApiUrl}/api`

export const savePortfolioDesign = createAsyncThunk(
    "user/savePortfolioDesign",
    async (activeDesign: PortfolioDesign) => {
        const { data } = await apiClient.patch<{ activeDesign: PortfolioDesign }>(
            `${BASE_API}/portfolio-design`,
            { activeDesign },
            { headers: { Authorization: "Bearer " + localStorage.getItem("token") }, timeout: 10000 },
        );
        return data.activeDesign;
    },
);

export const saveResponseEmail = createAsyncThunk(
  "user/saveResponseEmail",
  async (responseEmail: string, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.patch<{ responseEmail?: string; responseEmailVerified?: boolean; pendingResponseEmail?: string }>(
        `${BASE_API}/contact-settings`,
        { responseEmail },
        { headers: { Authorization: "Bearer " + localStorage.getItem("token") } },
      );
      return data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  },
);

export const verifyResponseEmail = createAsyncThunk(
  "user/verifyResponseEmail",
  async (code: string, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.post<{ responseEmail: string; responseEmailVerified: boolean; pendingResponseEmail: string }>(
        `${BASE_API}/contact-settings/verify`,
        { code },
        { headers: { Authorization: "Bearer " + localStorage.getItem("token") } },
      );
      return data;
    } catch (error) {
      return rejectWithValue(handleAxiosError(error));
    }
  },
);

export const sendResponseEmailTest = async () => {
  const { data } = await apiClient.post<{ message: string }>(`${BASE_API}/contact-settings/test`);
  return data;
};


export const updateProfile = createAsyncThunk(
    "user/updateProfile",
    async (profile: ProfileData, { rejectWithValue }) => {
      
        try {

        const config = {
            headers: {
                Authorization: "Bearer " + localStorage.getItem("token"),
            },
            };

        const response = await apiClient.post(`${BASE_API}`, profile,config);

        return response.data
      
      
      } catch (error) {
        const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
        }
    }
)


export const editProfileImage = createAsyncThunk(
    "user/editProfileImage",
    async (details: {image: File | null, imageId?: string}, { rejectWithValue }) => {

        const {image, imageId = ""} = details

        const formData = new FormData();
        image && formData.append("image", image); 
        formData.append("imageId", imageId);

        try {


        const config = {
            headers: {
                Authorization: "Bearer " + localStorage.getItem("token"),
                "Content-Type": "multipart/form-data",
            },
            };

        const response = await apiClient.post(`${BASE_API}/edit-profile-image`, formData ,config);

        return response.data
      
      
      } catch (error) {
        const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
      }
    }
)



export const fetchUserPortfolio = createAsyncThunk(
    "user/fetchUserPortfolio",
    async (_, { dispatch, rejectWithValue }) => {
      try {
        const config = {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        };
  
        const response = await apiClient.get(`${BASE_API}`, config);

        if (response.data?.portfolio?.collections) {
          dispatch(setPortfolio(response.data.portfolio.collections));
        } 
          
        return response.data;
      } catch (error) {
        const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
      }
    },
  );
  
  export const fetchPortfolioPreview = createAsyncThunk(
    "user/fetchPortfolioPreview",
    async (username: string , { dispatch, rejectWithValue, signal }) => {
      try {
        // Construct the URL properly using the username parameter
        const response = await apiClient.get(`${BASE_API}/profile/${encodeURIComponent(username)}`, { signal });

        if (!signal.aborted) dispatch(setPortfolio(response.data.portfolio?.collections || []))

        return response.data; // Return the data on success
      } catch (error) {
        const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);      }
    }
  );

  export const fetchPublicContactSettings = createAsyncThunk(
    "user/fetchPublicContactSettings",
    async (username: string , { rejectWithValue }) => {
      try {
        // Construct the URL properly using the username parameter
        const response = await apiClient.get(`${BASE_API}/contact-settings/${encodeURIComponent(username)}`);

        return response.data; // Return the data on success
      } catch (error) {
        const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);    
        }
    }
  );

export const submitPublicContactInquiry = async (username: string, inquiry: {
  name: string;
  email: string;
  description: string;
  service: string;
}) => {
  const { data } = await apiClient.post<{ message: string }>(
    `${BASE_API}/public/contact/${encodeURIComponent(username)}`,
    inquiry,
  );
  return data;
};



  export const createAbout = createAsyncThunk(
    "user/createAbout",
    async (about: string, { rejectWithValue }) => {
      
        try {

        const config = {
            headers: {
                Authorization: "Bearer " + localStorage.getItem("token"),
            },
            };

        const response = await apiClient.post(`${BASE_API}/save-about`, {about},config);

        return response.data
      
      
      } catch (error) {
        const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
      }
    }
)



export const createPosition = createAsyncThunk(
  "user/createPosition",
  async (position: Position, { rejectWithValue }) => {
    
      try {
      const config = {
          headers: {
              Authorization: "Bearer " + localStorage.getItem("token"),
          },
          };

      const response = await apiClient.post(`${BASE_API}/add-position`, position,config);

      return response.data
    
    
    } catch (error) {
      const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
    }
  }
)



export const deletePosition = createAsyncThunk(
  "user/deletePosition",
  async (positionId: string, { rejectWithValue }) => {
    
      try {
      const config = {
          headers: {
              Authorization: "Bearer " + localStorage.getItem("token"),
          },
          };

      const response = await apiClient.post(`${BASE_API}/delete-position?positionId=${positionId}`, null,config);

      return response.data
    
    
    } catch (error) {
      const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
    }
  }
)


export const updatePosition = createAsyncThunk(
  "user/updatePosition",
  async ({positionId, position}: {positionId: string, position: Position}, { rejectWithValue }) => {
    
      try {
      const config = {
          headers: {
              Authorization: "Bearer " + localStorage.getItem("token"),
          },
          };

      const response = await apiClient.post(`${BASE_API}/edit-position?positionId=${positionId}`, position,config);

      return response.data
    
    
    } catch (error) {
      const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
    }
  }
)



export const createEducation = createAsyncThunk(
  "user/createEducation",
  async (education: Education, { rejectWithValue }) => {
    
      try {
      const config = {
          headers: {
              Authorization: "Bearer " + localStorage.getItem("token"),
          },
          };

      const response = await apiClient.post(`${BASE_API}/add-education`, education,config);

      return response.data
    
    
    } catch (error) {
      const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
    }
  }
)


export const deleteEducation = createAsyncThunk(
  "user/deleteEducation",
  async (educationId: string, { rejectWithValue }) => {
    
      try {
      const config = {
          headers: {
              Authorization: "Bearer " + localStorage.getItem("token"),
          },
          };

      const response = await apiClient.post(`${BASE_API}/delete-education?educationId=${educationId}`, null,config);

      return response.data
    
    
    } catch (error) {
      const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
    }
  }
)


export const updateEducation = createAsyncThunk(
  "user/updateEducation",
  async ({educationId, education}: {educationId: string, education: Education}, { rejectWithValue }) => {
    
      try {
      const config = {
          headers: {
              Authorization: "Bearer " + localStorage.getItem("token"),
          },
          };

      const response = await apiClient.post(`${BASE_API}/edit-education?educationId=${educationId}`, education,config);

      return response.data
    
    
    } catch (error) {
      const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
    }
  }
)



export const createService = createAsyncThunk(
  "user/createService",
  async (service: Service, { rejectWithValue }) => {
    
      try {
      const config = {
          headers: {
              Authorization: "Bearer " + localStorage.getItem("token"),
          },
          };

      const response = await apiClient.post(`${BASE_API}/add-service`, service,config);

      return response.data
    
    
    } catch (error) {
      const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
    }
  }
)



export const deleteService = createAsyncThunk(
  "user/deleteService",
  async (serviceId: string, { rejectWithValue }) => {
    
      try {
      const config = {
          headers: {
              Authorization: "Bearer " + localStorage.getItem("token"),
          },
          };

      const response = await apiClient.post(`${BASE_API}/delete-service?serviceId=${serviceId}`, null,config);

      return response.data
    
    
    } catch (error) {
      const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
    }
  }
)


export const updateService = createAsyncThunk(
  "user/updateService",
  async ({serviceId, service}: {serviceId: string,service: Service }, { rejectWithValue }) => {
    
      try {
      const config = {
          headers: {
              Authorization: "Bearer " + localStorage.getItem("token"),
          },
          };

      const response = await apiClient.post(`${BASE_API}/edit-service?serviceId=${serviceId}`, service,config);

      return response.data
    
    
    } catch (error) {
      const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
    }
  }
)
