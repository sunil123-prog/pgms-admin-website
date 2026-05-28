// src/redux/store.js

import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../store/slices/authSlice";
import tenantReducer from "../store/slices/tenantsSlice";
import orgReducer from "../store/slices/orgsSlice";
import duesReducer from "../store/slices/tenantDuesSlice";
import roomReducer from "../store/slices/roomsSlice";
// import receiptReducer from "../store/slices/tenantReceiptsSlice";
import pendingDuesReducer from "./slices/pendingDuesSlice";
import s3Reducer from "./slices/s3Slice";




export const store = configureStore({
  reducer: {
    auth: authReducer,
    tenant: tenantReducer,
    org: orgReducer,
    room: roomReducer,
    dues: duesReducer,
    s3: s3Reducer,
    // receipt: receiptReducer,

    pendingDues: pendingDuesReducer,
  },
});
