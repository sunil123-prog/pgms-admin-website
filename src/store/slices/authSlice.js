import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

import { BASEURL } from "../../constants/url";

// ======================================================
// LOGIN API
// Endpoint : POST /api/v1/auth/login
// ======================================================

export const loginUser = createAsyncThunk(
  "auth/loginUser",

  async (loginData, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${BASEURL}/api/v1/auth/login/owner-app`,
        loginData,
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Login failed");
    }
  },
);

// ======================================================
// INITIAL STATE
// ======================================================

const storedUser = localStorage.getItem("user");

const storedToken = localStorage.getItem("token");

const initialState = {
  user: storedUser ? JSON.parse(storedUser) : null,

  token: storedToken ? JSON.parse(storedToken) : null,

  loading: false,

  error: null,

  isAuthenticated: !!storedToken,
};
// ======================================================
// SLICE
// ======================================================

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    // LOGOUT
    logoutUser: (state) => {
      state.user = null;

      state.token = null;

      state.isAuthenticated = false;

      localStorage.removeItem("token");

      localStorage.removeItem("user");
    },

    clearAuthError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // ======================================================
      // LOGIN
      // ======================================================

      .addCase(loginUser.pending, (state) => {
        state.loading = true;

        state.error = null;
      })

      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;

        state.isAuthenticated = true;

        state.user = {
          email: action.payload?.email,
          requireTotp: action.payload?.requireTotp,
        };

        state.token = action.payload?.token || null;

        localStorage.setItem("token", JSON.stringify(state.token));

        localStorage.setItem("user", JSON.stringify(state.user));
      })

      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;

        state.error =
          action.payload?.message || action.payload || "Login failed";
        state.isAuthenticated = false;
      });
  },
});

// ======================================================
// EXPORT ACTIONS
// ======================================================

export const { logoutUser, clearAuthError } = authSlice.actions;

// ======================================================
// EXPORT REDUCER
// ======================================================

export default authSlice.reducer;
