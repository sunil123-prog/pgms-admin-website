import {
  createSlice,
  createAsyncThunk,
} from "@reduxjs/toolkit";

import axios from "axios";

import { BASEURL } from "../../constants/url";
import { extractApiArray, getApiError, getAuthConfig } from "../../utils/api";

// ======================================================
// GET TENANT DUES HISTORY
// Endpoint:
// GET /api/v1/dues/org/transaction/history/:tenantId
// ======================================================

export const fetchTenantDuesHistory =
  createAsyncThunk(

    "dues/fetchTenantDuesHistory",

    async (
      tenantId,
      { rejectWithValue }
    ) => {

      try {

        const response =
          await axios.get(

            `${BASEURL}/api/v1/dues/org/transaction/history/${tenantId}`,
            getAuthConfig(),

          );

        return extractApiArray(response.data);

      } catch (error) {

        return rejectWithValue(

          getApiError(error, "Failed to fetch dues history")

        );

      }

    }

  );

// ======================================================
// INITIAL STATE
// ======================================================

const initialState = {

  dues: [],

  loading: false,

  error: null,

};

// ======================================================
// SLICE
// ======================================================

const duesSlice = createSlice({

  name: "dues",

  initialState,

  reducers: {

    clearDuesError: (state) => {

      state.error = null;

    },

    clearDuesData: (state) => {

      state.dues = [];

    },

  },

  extraReducers: (builder) => {

    builder

      // ======================================================
      // FETCH DUES
      // ======================================================

      .addCase(
        fetchTenantDuesHistory.pending,

        (state) => {

          state.loading = true;

          state.error = null;

        }

      )

      .addCase(
        fetchTenantDuesHistory.fulfilled,

        (state, action) => {

          state.loading = false;

          state.dues = action.payload;

        }

      )

      .addCase(
        fetchTenantDuesHistory.rejected,

        (state, action) => {

          state.loading = false;

          state.error = action.payload;

        }

      );

  },

});

// ======================================================
// EXPORT ACTIONS
// ======================================================

export const {

  clearDuesError,

  clearDuesData,

} = duesSlice.actions;

// ======================================================
// EXPORT REDUCER
// ======================================================

export default duesSlice.reducer;
