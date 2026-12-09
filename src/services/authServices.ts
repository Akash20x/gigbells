import { createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from './apiClient'
import { handleAxiosError } from '../misc';
import { backendApiUrl } from "../config/environment";

const BASE_API = `${backendApiUrl}/api/auth`

export const signUp = createAsyncThunk(
    "user/signUp",
    async (details : {name: string, email: string, password: string, userName: string}, { rejectWithValue }) => {

        const {name, email, password, userName} = details
      
        try {
        const response = await apiClient.post(`${BASE_API}/register`, {
            name,
            email,
            password,
            userName
        });

        return response.data
      
      
      } catch (error) {
        const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
      }
    }
)


export const signIn = createAsyncThunk(
    "user/signIn",
    async (details:  { email: string; password: string }, { rejectWithValue }) => {

        const {email, password} = details
      
        try {
        const response = await apiClient.post(`${BASE_API}/login`, {
            email,
            password,
        });

        return response.data
      
      
      } catch (error) {
        const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);

      }
    }
)

export const signInWithGoogle = createAsyncThunk(
    "user/signInWithGoogle",
    async (code: string, { rejectWithValue }) => {
      try {
        const response = await apiClient.post(`${BASE_API}/google`, { code }, {
          headers: { "X-Requested-With": "XmlHttpRequest" },
        });
        return response.data;
      } catch (error) {
        const handledError = handleAxiosError(error);
        return rejectWithValue(handledError);
      }
    },
);


export const fetchUserInfo = createAsyncThunk(
  "user/fetchUserInfo",
  async (_, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      };

      const response = await apiClient.get(`${BASE_API}/profile`, config);

      return response.data;
    } catch (error) {
      const handledError = handleAxiosError(error);
      return rejectWithValue(handledError);

    }
  },
);
