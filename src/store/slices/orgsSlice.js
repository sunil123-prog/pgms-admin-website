import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { BASEURL } from "../../constants/url";
import { extractApiArray, getApiError, getAuthConfig } from "../../utils/api";

// ============================================
// GET ALL ORGANIZATIONS
// ============================================

export const fetchAllOrganizations = createAsyncThunk(
  "org/fetchAllOrganizations",

  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${BASEURL}/api/v1/orgs`,
        getAuthConfig(),
      );

      // console.log("Owner data slice : ", response.data);

      return extractApiArray(response.data);
    } catch (error) {
      return rejectWithValue(getApiError(error, "Something went wrong"));
    }
  },
);

export const searchOrgDetailsByEmailorPhone = createAsyncThunk(
  "org/searchOrgDetailsByEmailorPhone",

  async (emailOrPhone, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${BASEURL}/api/v1/orgs/existing/${emailOrPhone}`,
        getAuthConfig(),
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(getApiError(error, "Something went wrong"));
    }
  },
);

export const searchCode = createAsyncThunk(
  "org/searchCode",

  async (code, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${BASEURL}/api/v1/orgs/search?code=${code}`,
        getAuthConfig(),
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(getApiError(error, "Something went wrong"));
    }
  },
);

export const updateOrganization = createAsyncThunk(
  "org/updateOrganization",

  async ({ data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${BASEURL}/api/v1/orgs`,
        data,
        getAuthConfig(),
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiError(error, "Failed to update organization"),
      );
    }
  },
);

export const updateBankDetails = createAsyncThunk(
  "org/updateBankDetails",

  async (payload, { rejectWithValue }) => {
    try {
      // payload can be: orgId (string/number) => fetch bank details (GET)
      // or { id, data } => update bank details for org (PUT)
      const isUpdate = payload && typeof payload === "object" && payload.data;

      const orgId = isUpdate ? payload.id : payload;

      console.log("org log : - ", orgId);

      if (isUpdate) {
        const response = await axios.put(
          `${BASEURL}/api/v1/payments/${orgId}`,
          payload.data,
          getAuthConfig(),
        );

        const resData = response.data || {};

        // ensure returned object has id for reducer merging
        return { id: orgId, ...resData };
      }

      const response = await axios.get(
        `${BASEURL}/api/v1/payments/org/${orgId}`,
        getAuthConfig(),
      );

      const resData = response.data || {};

      return { id: orgId, ...resData };
    } catch (error) {
      return rejectWithValue(
        getApiError(error, "Failed to fetch or update bank details"),
      );
    }
  },
);

const normalizeSubscriptionData = (value) => {
  const payload =
    value?.data && typeof value.data === "object" && !Array.isArray(value.data)
      ? value.data
      : value || {};

  let subscriptions = [];

  if (Array.isArray(payload?.subscriptions)) {
    subscriptions = payload.subscriptions;
  } else if (Array.isArray(payload?.data)) {
    subscriptions = payload.data;
  } else if (Array.isArray(payload?.content)) {
    subscriptions = payload.content;
  } else if (Array.isArray(payload)) {
    subscriptions = payload;
  }

  const subscriptionStatus = payload?.subscriptionStatus || payload?.status;

  return {
    ...payload,
    subscriptions,
    subscriptionStatus,
    status: payload?.status || subscriptionStatus,
  };
};

export const fetchSubscriptionDetails = createAsyncThunk(
  "org/fetchSubscriptionDetails",
  async (orgId, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${BASEURL}/api/subscription/${orgId}`,
        getAuthConfig(),
      );

      return {
        organizationId: orgId,
        ...normalizeSubscriptionData(response.data || {}),
      };
    } catch (error) {
      return rejectWithValue(
        getApiError(error, "Failed to fetch subscription details"),
      );
    }
  },
);

export const fetchOrganizationsWithBankDetails = createAsyncThunk(
  "org/fetchOrganizationsWithBankDetails",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${BASEURL}/api/v1/orgs`,
        getAuthConfig(),
      );

      const orgs = extractApiArray(response.data);

      const merged = await Promise.all(
        orgs.map(async (org) => {
          if (!org?.id) return org;

          let bankData = {};
          let subscriptionData = { subscriptions: [] };

          const [bankResult, subscriptionResult] = await Promise.allSettled([
            axios.get(
              `${BASEURL}/api/v1/payments/org/${org.id}`,
              getAuthConfig(),
            ),
            axios.get(
              `${BASEURL}/api/subscription/${org.id}`,
              getAuthConfig(),
            ),
          ]);

          if (bankResult.status === "fulfilled") {
            bankData = bankResult.value.data || {};
          } else {
            console.error("Bank details merge error:", bankResult.reason);
          }

          if (subscriptionResult.status === "fulfilled") {
            subscriptionData = normalizeSubscriptionData(
              subscriptionResult.value.data || {},
            );
          } else {
            console.error(
              "Subscription merge error:",
              subscriptionResult.reason,
            );
          }

          return {
            ...org,
            ...bankData,
            ...subscriptionData,
            organizationId: org.id,
            bankDetailsId: bankData?.id,
            subscriptions: subscriptionData.subscriptions,
            subscriptionStatus:
              subscriptionData.subscriptionStatus || org.subscriptionStatus,
            totalBeds: subscriptionData.totalBeds ?? org.totalBeds,
            trialEndDate: subscriptionData.trialEndDate ?? org.trialEndDate,
          };
        }),
      );

      return merged;
    } catch (error) {
      return rejectWithValue(getApiError(error, "Something went wrong"));
    }
  },
);

// ============================================
// INITIAL STATE
// ============================================

const initialState = {
  orgs: [],
  orgDetailsCode: [],
  subscriptionDetails: null,
  loading: false,
  updateLoading: false,
  error: null,
  orgDetails: null,
};

// ============================================
// SLICE
// ============================================

const orgSlice = createSlice({
  name: "org",

  initialState,

  reducers: {
    clearOrgError: (state) => {
      state.error = null;
    },

    clearOrgData: (state) => {
      state.orgs = [];
    },
  },

  extraReducers: (builder) => {
    builder

      // ============================================
      // FETCH ALL ORGANIZATIONS
      // ============================================

      .addCase(fetchAllOrganizations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchAllOrganizations.fulfilled, (state, action) => {
        state.loading = false;
        state.orgs = action.payload;
      })

      .addCase(fetchAllOrganizations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(fetchOrganizationsWithBankDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchOrganizationsWithBankDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.orgs = action.payload;
      })

      .addCase(fetchOrganizationsWithBankDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(fetchSubscriptionDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.subscriptionDetails = null;
      })

      .addCase(fetchSubscriptionDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.subscriptionDetails = action.payload;
      })

      .addCase(fetchSubscriptionDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(searchOrgDetailsByEmailorPhone.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(searchOrgDetailsByEmailorPhone.fulfilled, (state, action) => {
        state.loading = false;
        state.orgDetails = action.payload;
      })

      .addCase(searchOrgDetailsByEmailorPhone.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(searchCode.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(searchCode.fulfilled, (state, action) => {
        state.loading = false;

        state.orgDetailsCode = Array.isArray(action.payload)
          ? action.payload
          : [action.payload];
      })

      .addCase(searchCode.rejected, (state, action) => {
        state.loading = false;

        state.error = action.payload;
      })

      .addCase(updateOrganization.pending, (state) => {
        state.updateLoading = true;

        state.error = null;
      })

      .addCase(updateOrganization.fulfilled, (state, action) => {
        state.updateLoading = false;

        const updatedOrg = action.payload;

        // UPDATE ORGS LIST
        state.orgs = state.orgs.map((org) =>
          org.id === updatedOrg.id ? updatedOrg : org,
        );

        // UPDATE SEARCH RESULTS
        state.orgDetails = Array.isArray(state.orgDetails)
          ? state.orgDetails.map((org) =>
              org.id === updatedOrg.id ? updatedOrg : org,
            )
          : state.orgDetails?.id === updatedOrg.id
            ? updatedOrg
            : state.orgDetails;

        state.orgDetailsCode = state.orgDetailsCode.map((org) =>
          org.id === updatedOrg.id ? updatedOrg : org,
        );
      })

      .addCase(updateOrganization.rejected, (state, action) => {
        state.updateLoading = false;

        state.error = action.payload;
      })

      .addCase(updateBankDetails.pending, (state) => {
        state.updateLoading = true;
        state.error = null;
      })

      .addCase(updateBankDetails.fulfilled, (state, action) => {
        state.updateLoading = false;

        const updatedOrg = action.payload;

        // UPDATE ORGS LIST
        state.orgs = state.orgs.map((org) =>
          org.id === updatedOrg.id ? updatedOrg : org,
        );

        // UPDATE SEARCH RESULTS
        state.orgDetails = Array.isArray(state.orgDetails)
          ? state.orgDetails.map((org) =>
              org.id === updatedOrg.id ? updatedOrg : org,
            )
          : state.orgDetails?.id === updatedOrg.id
            ? updatedOrg
            : state.orgDetails;

        state.orgDetailsCode = state.orgDetailsCode.map((org) =>
          org.id === updatedOrg.id ? updatedOrg : org,
        );
      })

      .addCase(updateBankDetails.rejected, (state, action) => {
        state.updateLoading = false;

        state.error = action.payload;
      })

     
  },
});

// ============================================
// EXPORT ACTIONS
// ============================================

export const { clearOrgError, clearOrgData } = orgSlice.actions;

// ============================================
// EXPORT REDUCER
// ============================================

export default orgSlice.reducer;
