// src/store/slices/pendingDuesSlice.js

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import axios from "axios";

import { BASEURL } from "../../constants/url";
import { getApiError, getAuthConfig } from "../../utils/api";

// ======================================================
// FETCH TENANT PENDING DUES
// ENDPOINT:
// GET /api/v1/dues/pendingdues/:tenantId/TENANT
// ======================================================

export const fetchPendingDues = createAsyncThunk(
  "pendingDues/fetchPendingDues",

  async (tenantId, { rejectWithValue }) => {
    try {
      const tenant = "TENANT";

      const response = await axios.get(
        `${BASEURL}/api/v1/dues/pendingdues/${tenantId}/${tenant}`,
        getAuthConfig(),
      );

      // SAFE DYNAMIC RESPONSE
      const pendingDuesData =
        response?.data?.content ||
        response?.data?.data?.content ||
        response?.data?.data ||
        response?.data ||
        [];

      return pendingDuesData;
    } catch (error) {
      return rejectWithValue(
        getApiError(error, "Failed to fetch pending dues"),
      );
    }
  },
);

// ======================================================
// INITIAL STATE
// ======================================================

const initialState = {
  pendingDues: [],

  loading: false,

  error: null,
};

// ======================================================
// SLICE
// ======================================================

const pendingDuesSlice = createSlice({
  name: "pendingDues",

  initialState,

  reducers: {
    clearPendingDuesError: (state) => {
      state.error = null;
    },

    clearPendingDuesData: (state) => {
      state.pendingDues = [];
    },
  },

  extraReducers: (builder) => {
    builder

      // ======================================================
      // FETCH PENDING DUES
      // ======================================================

      .addCase(
        fetchPendingDues.pending,

        (state) => {
          state.loading = true;

          state.error = null;
        },
      )

      .addCase(
        fetchPendingDues.fulfilled,

        (state, action) => {
          state.loading = false;

          state.pendingDues = action.payload;
        },
      )

      .addCase(
        fetchPendingDues.rejected,

        (state, action) => {
          state.loading = false;

          state.error = action.payload;
        },
      );
  },
});

// ======================================================
// EXPORT ACTIONS
// ======================================================

export const {
  clearPendingDuesError,

  clearPendingDuesData,
} = pendingDuesSlice.actions;

// ======================================================
// EXPORT REDUCER
// ======================================================

export default pendingDuesSlice.reducer;
