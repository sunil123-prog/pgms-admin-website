import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { BASEURL } from "../../constants/url";
import { extractApiArray, getApiError, getAuthConfig } from "../../utils/api";

// =====================================
// FETCH TENANTS BY ORG CODE
// =====================================

export const fetchTenantsByOrgCode = createAsyncThunk(
  "tenant/fetchTenantsByOrgCode",

  async (orgCode, { rejectWithValue }) => {
    try {
      const res = await axios.get(
        `${BASEURL}/api/v1/tenants?orgCode=${orgCode}&status=ACTIVE`,
        getAuthConfig(),
      );

      return extractApiArray(res.data);
    } catch (error) {
      return rejectWithValue(getApiError(error, "Something went wrong"));
    }
  },
);

// =====================================
// FETCH TENANT BY EMAIL OR PHONE
// =====================================

export const fetchTenantsByEmailOrPhone = createAsyncThunk(
  "tenant/fetchTenantsByEmailOrPhone",

  async (emailOrPhone, { rejectWithValue }) => {
    try {
      const res = await axios.get(
        `${BASEURL}/api/v1/tenants/existing/${emailOrPhone}`,
        getAuthConfig(),
      );

      return res.data;
    } catch (error) {
      return rejectWithValue(getApiError(error, "Something went wrong"));
    }
  },
);

// =====================================
// UPDATE TENANT
// =====================================

export const updateTenant = createAsyncThunk(
  "tenant/updateTenant",

  async ({ tenantId, data }, { rejectWithValue }) => {
    try {
      const res = await axios.put(
        `${BASEURL}/api/v1/tenants/${tenantId}`,
        data,
        getAuthConfig(),
      );

      return res.data;
    } catch (error) {
      return rejectWithValue(
        getApiError(error, "Failed to update tenant"),
      );
    }
  },
);
// =====================================
// INITIAL STATE
// =====================================

const initialState = {
  tenants: [],
  existingTenant: null,
  loading: false,
  updateLoading: false,
  error: null,
};

// =====================================
// SLICE
// =====================================

const tenantSlice = createSlice({
  name: "tenant",

  initialState,

  reducers: {
    clearTenantError: (state) => {
      state.error = null;
    },

    clearTenantData: (state) => {
      state.tenants = [];
      state.existingTenant = null;
    },

    setSelectedTenant: (state, action) => {
      state.existingTenant = action.payload;
    },
  },

  extraReducers: (builder) => {
    builder

      // =====================================
      // FETCH TENANTS BY ORG CODE
      // =====================================

      .addCase(fetchTenantsByOrgCode.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchTenantsByOrgCode.fulfilled, (state, action) => {
        state.loading = false;
        state.tenants = action.payload;
      })

      .addCase(fetchTenantsByOrgCode.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // =====================================
      // FETCH TENANT BY EMAIL/PHONE
      // =====================================

      .addCase(fetchTenantsByEmailOrPhone.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchTenantsByEmailOrPhone.fulfilled, (state, action) => {
        state.loading = false;
        state.existingTenant = action.payload;
      })

      .addCase(fetchTenantsByEmailOrPhone.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // =====================================
      // UPDATE TENANT
      // =====================================

      .addCase(updateTenant.pending, (state) => {
        state.updateLoading = true;
        state.error = null;
      })

      .addCase(updateTenant.fulfilled, (state, action) => {
        state.updateLoading = false;
        state.existingTenant = action.payload;

        state.tenants = state.tenants.map((tenant) =>
          tenant?.id === action.payload?.id ? action.payload : tenant,
        );
      })

      .addCase(updateTenant.rejected, (state, action) => {
        state.updateLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearTenantError, clearTenantData, setSelectedTenant } =
  tenantSlice.actions;

export default tenantSlice.reducer;
