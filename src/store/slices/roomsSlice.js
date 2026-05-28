import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { BASEURL } from "../../constants/url";
import { extractApiArray, getApiError, getAuthConfig } from "../../utils/api";

// ============================================
// FETCH ROOMS BY ORGANIZATION
// ============================================

export const fetchRoomsByOrgId = createAsyncThunk(
  "room/fetchRoomsByOrgId",
  async (orgId, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${BASEURL}/api/v1/rooms/org/${orgId}`,
        getAuthConfig(),
      );
      return extractApiArray(response.data);
    } catch (error) {
      return rejectWithValue(getApiError(error, "Failed to fetch rooms"));
    }
  },
);

// ============================================
// FETCH BEDS BY ROOM
// ============================================

export const fetchBedsByRoomId = createAsyncThunk(
  "room/fetchBedsByRoomId",
  async (roomId, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${BASEURL}/api/v1/rooms/${roomId}/beds`,
        getAuthConfig(),
      );
      return extractApiArray(response.data);
    } catch (error) {
      return rejectWithValue(getApiError(error, "Failed to fetch beds"));
    }
  },
);

// ============================================
// INITIAL STATE
// ============================================

const initialState = {
  rooms: [],
  beds: [],
  loading: false,
  bedsLoading: false,
  error: null,
  bedsError: null,
};

// ============================================
// SLICE
// ============================================

const roomSlice = createSlice({
  name: "room",
  initialState,
  reducers: {
    clearRoomError: (state) => {
      state.error = null;
    },
    clearRoomData: (state) => {
      state.rooms = [];
    },
    clearBedsError: (state) => {
      state.bedsError = null;
    },
    clearBedsData: (state) => {
      state.beds = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRoomsByOrgId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRoomsByOrgId.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms = action.payload;
        state.error = null;
      })
      .addCase(fetchRoomsByOrgId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.rooms = [];
      })
      .addCase(fetchBedsByRoomId.pending, (state) => {
        state.bedsLoading = true;
        state.bedsError = null;
      })
      .addCase(fetchBedsByRoomId.fulfilled, (state, action) => {
        state.bedsLoading = false;
        state.beds = action.payload;
        state.bedsError = null;
      })
      .addCase(fetchBedsByRoomId.rejected, (state, action) => {
        state.bedsLoading = false;
        state.bedsError = action.payload;
        state.beds = [];
      });
  },
});

export const { clearRoomError, clearRoomData, clearBedsError, clearBedsData } = roomSlice.actions;
export default roomSlice.reducer;