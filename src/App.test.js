import { render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";

import App from "./App";
import authReducer from "./store/slices/authSlice";
import duesReducer from "./store/slices/tenantDuesSlice";
import orgReducer from "./store/slices/orgsSlice";
import pendingDuesReducer from "./store/slices/pendingDuesSlice";
import tenantReducer from "./store/slices/tenantsSlice";

jest.mock(
  "react-router-dom",
  () => {
    const React = require("react");

    return {
      BrowserRouter: ({ children }) =>
        React.createElement(React.Fragment, null, children),
      Routes: ({ children }) => React.createElement(React.Fragment, null, children),
      Route: ({ element }) => element,
      Navigate: () => null,
      NavLink: ({ children }) => React.createElement("a", {}, children),
      Link: ({ children, to, className }) => React.createElement("a", { href: to, className }, children),
      Outlet: () => null,
      useNavigate: () => jest.fn(),
    };
  },
  { virtual: true },
);

test("renders login screen when admin is not authenticated", () => {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      tenant: tenantReducer,
      org: orgReducer,
      dues: duesReducer,
      pendingDues: pendingDuesReducer,
    },
    preloadedState: {
      auth: {
        user: null,
        token: null,
        loading: false,
        error: null,
        isAuthenticated: false,
      },
    },
  });

  render(
    <Provider store={store}>
      <App />
    </Provider>,
  );

  expect(screen.getByText(/welcome back/i)).toBeInTheDocument();
});
