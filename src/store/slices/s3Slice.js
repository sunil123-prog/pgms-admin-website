// store/slices/s3Slice.js

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { BASEURL } from "../../constants/url";

// ==========================
// AUTH CONFIG
// ==========================
const getAuthConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    responseType: "blob",
  };
};

// ==========================
// DOWNLOAD SINGLE IMAGE
// ==========================
export const downloadS3Photo = createAsyncThunk(
  "s3/downloadS3Photo",

  async ({ folderName, fileName }, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${BASEURL}/api/s3/download/${folderName}/${fileName}`,
        getAuthConfig()
      );

      console.log("S3 RESPONSE :", response);

      // Validate blob
      if (!(response.data instanceof Blob)) {
        throw new Error("Invalid image blob received");
      }

      const imageUrl = URL.createObjectURL(response.data);

      return {
        id: `${folderName}-${fileName}`,
        imageUrl,
        fileName,
        folderName,
        type: response.data.type,
      };
    } catch (error) {
      console.error("S3 Download Error:", error);

      return rejectWithValue(
        error?.response?.data ||
          error?.message ||
          "Failed to download image"
      );
    }
  }
);

// ==========================
// SLICE
// ==========================
const s3Slice = createSlice({
  name: "s3",

  initialState: {
    images: [],
    loading: false,
    error: null,
  },

  reducers: {
    clearS3Images: (state) => {
      state.images.forEach((img) => {
        URL.revokeObjectURL(img.imageUrl);
      });

      state.images = [];
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // ==========================
      // PENDING
      // ==========================
      .addCase(downloadS3Photo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // ==========================
      // SUCCESS
      // ==========================
      .addCase(downloadS3Photo.fulfilled, (state, action) => {
        state.loading = false;

        const exists = state.images.find(
          (img) => img.id === action.payload.id
        );

        if (!exists) {
          state.images.push(action.payload);
        }
      })

      // ==========================
      // FAILED
      // ==========================
      .addCase(downloadS3Photo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearS3Images } = s3Slice.actions;

export default s3Slice.reducer;