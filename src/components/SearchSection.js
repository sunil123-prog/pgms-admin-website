import React from "react";

function SearchSection({
  orgCode,
  setOrgCode,
  code,
  setCode,
  searchByCode,
  orgEmailOrPhone,
  setOrgEmailOrPhone,
  emailOrPhone,
  setEmailOrPhone,
  searchByOrgCode,
  searchByEmailorPhone,
  getallorgs,
  searchOrgByEmailOrPhone,
  tenantLoading = false,
  orgLoading = false,
}) {
  const tenantActionLabel = tenantLoading ? "Searching..." : "Search";
  const orgActionLabel = orgLoading ? "Searching..." : "Search";

  const handleSubmit = (event, action) => {
    event.preventDefault();
    action();
  };

  return (
    <div className="search-card-grid">
      <section className="search-card tenant-search-card">
        <div className="search-card-header">
          <div>
            <span className="eyebrow">Tenant Search</span>
            <h3>Tenant Details</h3>
          </div>

          <span className="search-card-chip">Tenant</span>
        </div>

        <div className="search-stack">
          <form
            className="search-control"
            onSubmit={(event) => handleSubmit(event, searchByOrgCode)}
          >
            <label className="form-label">
              Search Tenant Details By Organization Code
            </label>

            <div className="input-group">
              <input
                type="search"
                placeholder="Enter organization code"
                className="form-control"
                value={orgCode}
                onChange={(e) => setOrgCode(e.target.value)}
              />

              <button
                className="btn btn-primary"
                type="submit"
                disabled={tenantLoading}
              >
                {tenantActionLabel}
              </button>
            </div>
          </form>

          <form
            className="search-control"
            onSubmit={(event) => handleSubmit(event, searchByEmailorPhone)}
          >
            <label className="form-label">
              Search Tenant Details By Email or Phone
            </label>

            <div className="input-group">
              <input
                type="text"
                placeholder="Enter email or phone"
                className="form-control"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
              />

              <button
                className="btn btn-success"
                type="submit"
                disabled={tenantLoading}
              >
                {tenantActionLabel}
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="search-card owner-search-card">
        <div className="search-card-header">
          <div>
            <span className="eyebrow">Owner Search</span>
            <h3>Organization Details</h3>
          </div>

          <span className="search-card-chip">Owner</span>
        </div>

        <div className="search-stack">
          {/* <div className="search-control search-action">
            <label className="form-label">Organizations</label>

            <button
              className="btn btn-dark w-100"
              type="button"
              onClick={getallorgs}
              disabled={orgLoading}
            >
              {orgLoading ? "Loading..." : "Get All Org's"}
            </button>
          </div> */}

          <form
            className="search-control"
            onSubmit={(event) => handleSubmit(event, searchByCode)}
          >
            <label className="form-label">
              Search Organization Details By OrgCode
            </label>

            <div className="input-group">
              <input
                type="search"
                placeholder="Enter organization code"
                className="form-control"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />

              <button
                className="btn btn-primary"
                type="submit"
                disabled={orgLoading}
              >
                {orgActionLabel}
              </button>
            </div>
          </form>

          <form
            className="search-control"
            onSubmit={(event) => handleSubmit(event, searchOrgByEmailOrPhone)}
          >
            <label className="form-label">
              Search Organization Details By Email Or Phone
            </label>

            <div className="input-group">
              <input
                type="search"
                placeholder="Search organization details by email or phone"
                className="form-control"
                value={orgEmailOrPhone}
                onChange={(e) => setOrgEmailOrPhone(e.target.value)}
              />

              <button
                className="btn btn-primary"
                type="submit"
                disabled={orgLoading}
              >
                {orgActionLabel}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}

export default SearchSection;
