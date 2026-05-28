import React from "react";

import { useSelector } from "react-redux";

import OrganizationDetailsScreen from "./OrganizationDetailsScreen";

function GetDetailsByOrgCode({ orgs: orgsProp, loading: loadingProp }) {
  const { orgDetailsCode, loading: storeLoading } = useSelector((state) => state.org);

  return (
    <OrganizationDetailsScreen
      orgs={orgsProp ?? orgDetailsCode}
      loading={loadingProp ?? storeLoading}
    />
  );
}

export default GetDetailsByOrgCode;
