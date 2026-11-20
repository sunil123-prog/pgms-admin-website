// store/slices/s3Slice.js

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import apiClient from "../../services/api";
import { BASEURL } from "../../constants/url";

const BANNER_FOLDER = "banner_photos";

// ======================================================
// INITIAL STATE
// ======================================================
const initialState = {
  images: [],

  loading: false,
  refreshing: false,

  uploadLoading: false,

  deleteLoadingId: null,

  error: null,
};

// ======================================================
// SAFE ERROR MESSAGE
// ======================================================
const getErrorMessage = (error, fallbackMessage = "Something went wrong") => {
  const responseData = error?.response?.data;

  if (typeof responseData === "string") {
    return responseData;
  }

  if (responseData?.message) {
    return String(responseData.message);
  }

  if (responseData?.error) {
    return String(responseData.error);
  }

  if (responseData?.detail) {
    return String(responseData.detail);
  }

  if (error?.message) {
    return String(error.message);
  }

  return fallbackMessage;
};

// ======================================================
// CONVERT BASE64 RESPONSE TO BROWSER IMAGE URL
// ======================================================
const createBase64ImageUrl = (base64, contentType = "image/jpeg") => {
  if (!base64) {
    return "";
  }

  let cleanBase64 = String(base64).trim();

  // Backend may already send:
  // data:image/jpeg;base64,/9j/...
  if (cleanBase64.includes("base64,")) {
    cleanBase64 = cleanBase64.split("base64,")[1]?.trim() || "";
  }

  if (!cleanBase64) {
    return "";
  }

  const normalizedContentType =
    contentType?.split(";")[0]?.trim() || "image/jpeg";

  return `data:${normalizedContentType};base64,${cleanBase64}`;
};

// ======================================================
// GET / LIST ALL BANNERS
// ======================================================
export const fetchBanners = createAsyncThunk(
  "s3/fetchBanners",

  async ({ silent = false } = {}, { rejectWithValue }) => {
    try {
      // --------------------------------------------------
      // STEP 1:
      // Get all banner filenames
      // --------------------------------------------------
      const listResponse = await apiClient.get(
        `${BASEURL}/api/s3/banners/${BANNER_FOLDER}`,
        {
          timeout: 15000,
        },
      );

      console.log("Banner list response:", {
        status: listResponse.status,
        data: listResponse.data,
      });

      if (!Array.isArray(listResponse.data)) {
        return [];
      }

      // Remove null, empty and duplicate filenames
      const fileNames = [
        ...new Set(
          listResponse.data
            .filter(
              (fileName) =>
                typeof fileName === "string" && fileName.trim().length > 0,
            )
            .map((fileName) => fileName.trim()),
        ),
      ];

      if (fileNames.length === 0) {
        return [];
      }

      // --------------------------------------------------
      // STEP 2:
      // Download each banner
      // --------------------------------------------------
      const results = await Promise.all(
        fileNames.map(async (fileName, index) => {
          try {
            const encodedFileName = encodeURIComponent(fileName);

            const downloadResponse = await apiClient.get(
              `${BASEURL}/api/s3/download/${BANNER_FOLDER}/${encodedFileName}`,
              {
                timeout: 20000,

                headers: {
                  Accept: "application/json",
                },
              },
            );

            console.log("Banner download:", fileName, downloadResponse.status);

            const data = downloadResponse.data;

            if (!data?.file) {
              console.error("Banner file data missing:", fileName);

              return null;
            }

            const imageUrl = createBase64ImageUrl(data.file, data.contentType);

            if (!imageUrl) {
              return null;
            }

            return {
              id: data.fileName || fileName || `banner-${index}`,

              fileName: data.fileName || fileName,

              folderName: BANNER_FOLDER,

              imageUrl,

              contentType: data.contentType || "image/jpeg",

              url: data.url || "",
            };
          } catch (error) {
            console.error(
              `Unable to download ${fileName}:`,
              getErrorMessage(error, "Unable to download banner"),
            );

            // One broken image should not break
            // all remaining banners.
            return null;
          }
        }),
      );

      // --------------------------------------------------
      // STEP 3:
      // Remove failed downloads
      // --------------------------------------------------
      const validImages = results.filter(Boolean);

      // --------------------------------------------------
      // STEP 4:
      // Sort training1, training2, training3...
      // --------------------------------------------------
      validImages.sort((a, b) => {
        const getNumber = (name) => {
          const match = name?.match(/training(\d+)/i);

          return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
        };

        return getNumber(a.fileName) - getNumber(b.fileName);
      });

      return validImages;
    } catch (error) {
      console.error("Fetch banners error:", error);

      const status = error?.response?.status;

      if (status === 401) {
        return rejectWithValue(
          "Authentication is required or your access token has expired.",
        );
      }

      if (status === 403) {
        return rejectWithValue("You are not authorized to access banners.");
      }

      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch banners."),
      );
    }
  },
);

// ======================================================
// GET SINGLE BANNER
// ======================================================
export const downloadS3Photo = createAsyncThunk(
  "s3/downloadS3Photo",

  async ({ folderName = BANNER_FOLDER, fileName }, { rejectWithValue }) => {
    try {
      if (!fileName) {
        return rejectWithValue("Banner filename is required.");
      }

      const encodedFolder = encodeURIComponent(folderName);

      const encodedFile = encodeURIComponent(fileName);

      const response = await apiClient.get(
        `${BASEURL}/api/s3/download/${encodedFolder}/${encodedFile}`,
        {
          timeout: 20000,

          headers: {
            Accept: "application/json",
          },
        },
      );

      if (!response.data?.file) {
        return rejectWithValue("Banner image data was not returned.");
      }

      const imageUrl = createBase64ImageUrl(
        response.data.file,
        response.data.contentType,
      );

      if (!imageUrl) {
        return rejectWithValue("Invalid banner image data.");
      }

      return {
        id: response.data.fileName || fileName,

        fileName: response.data.fileName || fileName,

        folderName,

        imageUrl,

        contentType: response.data.contentType || "image/jpeg",

        url: response.data.url || "",
      };
    } catch (error) {
      console.error("Download banner error:", error);

      return rejectWithValue(
        getErrorMessage(error, "Failed to download banner."),
      );
    }
  },
);

// ======================================================
// UPLOAD BANNER
// ======================================================
export const uploadBannerToS3 = createAsyncThunk(
  "s3/uploadBannerToS3",

  async ({ file, destinationUrl = "" }, { rejectWithValue }) => {
    try {
      if (!file) {
        return rejectWithValue("Please select an image.");
      }

      const formData = new FormData();

      // IMPORTANT FOR WEB:
      // Append the browser File directly.
      formData.append("file", file);

      const response = await apiClient.post(
        `${BASEURL}/api/s3/upload/${BANNER_FOLDER}`,
        formData,
        {
          params: {
            url: destinationUrl?.trim() || "",
          },

          // Do NOT manually specify multipart boundary.
          // Browser/Axios handles it.
          headers: {
            "Content-Type": "multipart/form-data",
          },

          timeout: 30000,
        },
      );

      console.log("Banner uploaded:", response.data);

      return response.data;
    } catch (error) {
      console.error("Upload banner error:", error);

      const status = error?.response?.status;

      if (status === 401) {
        return rejectWithValue(
          "Authentication is required or your access token has expired.",
        );
      }

      if (status === 403) {
        return rejectWithValue("You are not authorized to upload banners.");
      }

      return rejectWithValue(
        getErrorMessage(error, "Failed to upload banner."),
      );
    }
  },
);

// ======================================================
// DELETE BANNER
// ======================================================
export const deleteBannerFromS3 = createAsyncThunk(
  "s3/deleteBannerFromS3",

  async ({ id, fileName }, { rejectWithValue }) => {
    try {
      if (!fileName) {
        return rejectWithValue("Banner filename is required.");
      }

      const encodedFileName = encodeURIComponent(fileName);

      const response = await apiClient.delete(
        `${BASEURL}/api/s3/delete/${encodedFileName}`,
        {
          timeout: 15000,
        },
      );

      console.log("Banner deleted:", fileName, response.data);

      return {
        id,
        fileName,
      };
    } catch (error) {
      console.error("Delete banner error:", error);

      const status = error?.response?.status;

      if (status === 401) {
        return rejectWithValue(
          "Authentication is required or your access token has expired.",
        );
      }

      if (status === 403) {
        return rejectWithValue("You are not authorized to delete banners.");
      }

      return rejectWithValue(
        getErrorMessage(error, "Unable to delete banner."),
      );
    }
  },
);

// ======================================================
// SLICE
// ======================================================
const s3Slice = createSlice({
  name: "s3",

  initialState,

  reducers: {
    clearS3Images: (state) => {
      state.images = [];
      state.error = null;
    },

    clearS3Error: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    // ==================================================
    // FETCH
    // ==================================================
    builder
      .addCase(fetchBanners.pending, (state, action) => {
        state.error = null;

        if (action.meta.arg?.silent) {
          state.refreshing = true;
        } else {
          state.loading = true;
        }
      })

      .addCase(fetchBanners.fulfilled, (state, action) => {
        state.images = action.payload;

        state.loading = false;
        state.refreshing = false;
        state.error = null;
      })

      .addCase(fetchBanners.rejected, (state, action) => {
        state.loading = false;
        state.refreshing = false;

        state.error =
          typeof action.payload === "string"
            ? action.payload
            : "Unable to load banners.";
      });

    // ==================================================
    // SINGLE DOWNLOAD
    // ==================================================
    builder
      .addCase(downloadS3Photo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(downloadS3Photo.fulfilled, (state, action) => {
        state.loading = false;

        const existingIndex = state.images.findIndex(
          (image) => image.id === action.payload.id,
        );

        if (existingIndex !== -1) {
          state.images[existingIndex] = action.payload;
        } else {
          state.images.push(action.payload);
        }
      })

      .addCase(downloadS3Photo.rejected, (state, action) => {
        state.loading = false;

        state.error =
          typeof action.payload === "string"
            ? action.payload
            : "Unable to download banner.";
      });

    // ==================================================
    // UPLOAD
    // ==================================================
    builder
      .addCase(uploadBannerToS3.pending, (state) => {
        state.uploadLoading = true;
        state.error = null;
      })

      .addCase(uploadBannerToS3.fulfilled, (state) => {
        state.uploadLoading = false;
        state.error = null;
      })

      .addCase(uploadBannerToS3.rejected, (state, action) => {
        state.uploadLoading = false;

        state.error =
          typeof action.payload === "string"
            ? action.payload
            : "Unable to upload banner.";
      });

    // ==================================================
    // DELETE
    // ==================================================
    builder
      .addCase(deleteBannerFromS3.pending, (state, action) => {
        state.deleteLoadingId = action.meta.arg.id;

        state.error = null;
      })

      .addCase(deleteBannerFromS3.fulfilled, (state, action) => {
        state.deleteLoadingId = null;

        state.images = state.images.filter(
          (image) => image.fileName !== action.payload.fileName,
        );

        state.error = null;
      })

      .addCase(deleteBannerFromS3.rejected, (state, action) => {
        state.deleteLoadingId = null;

        state.error =
          typeof action.payload === "string"
            ? action.payload
            : "Unable to delete banner.";
      });
  },
});

export const { clearS3Images, clearS3Error } = s3Slice.actions;

export default s3Slice.reducer;
