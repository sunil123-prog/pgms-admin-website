import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchAllOrganizations } from "../store/slices/orgsSlice";
import { MdKeyboardArrowRight } from "react-icons/md";

// --- ADDED: Recharts Imports ---
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const currency = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

const getDateValue = (value) => {
  const time = value ? new Date(value).getTime() : 0;
  return Number.isNaN(time) ? 0 : time;
};

// --- ADDED: Color map for the Bar Chart to match your CSS variables ---
const statusColorMap = {
  success: "#10b981",
  primary: "#2563eb",
  warning: "#f59e0b",
  danger: "#ef4444",
  dark: "#64748b",
};

function DashboardHome() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { orgs, loading: orgLoading } = useSelector((state) => state.org);
  const { tenants } = useSelector((state) => state.tenant);
  const { dues } = useSelector((state) => state.dues);
  const { pendingDues } = useSelector((state) => state.pendingDues);

  useEffect(() => {
    if (!orgs?.length) {
      dispatch(fetchAllOrganizations());
    }
  }, [dispatch, orgs?.length]);

  const tenantRows = Array.isArray(tenants) ? tenants : tenants?.content || [];
  const duesRows = Array.isArray(dues) ? dues : [];
  const receiptRows = pendingDues?.receipts || pendingDues?.[0]?.receipts || [];

  const orgStatus = useMemo(() => {
    return (orgs || []).reduce(
      (acc, org) => {
        const status = org?.subscriptionStatus || "UNKNOWN";
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      },
      { ACTIVE: 0, TRIAL_ACTIVE: 0, PENDING: 0, REJECTED: 0, EXPIRED: 0 },
    );
  }, [orgs]);

  const totalBeds = (orgs || []).reduce(
    (sum, org) => sum + Number(org?.totalBeds || 0),
    0,
  );
  const activeTenants = tenantRows.filter(
    (tenant) => tenant?.status === "ACTIVE",
  ).length;
  const pendingDueAmount = duesRows.reduce(
    (sum, item) => sum + Number(item?.pendingAmount || 0),
    0,
  );
  const paidAmount = duesRows.reduce(
    (sum, item) => sum + Number(item?.paidAmount || 0),
    0,
  );
  const dueRecords = duesRows.length;
  const attentionCount =
    (orgStatus.PENDING || 0) +
    (orgStatus.REJECTED || 0) +
    (orgStatus.EXPIRED || 0) +
    duesRows.filter((item) => Number(item?.pendingAmount || 0) > 0).length;

  const recentOrgs = useMemo(() => {
    return [...(orgs || [])]
      .sort((a, b) => getDateValue(b?.createdAt) - getDateValue(a?.createdAt))
      .slice(0, 5);
  }, [orgs]);

  const metrics = [
    {
      label: "Total Organizations",
      value: orgLoading ? "..." : orgs?.length || 0,
      tone: "primary",
      detail: "Registered PG organizations",
      route: "/organizations",
    },
    {
      label: "Active Organizations",
      value: orgStatus.ACTIVE || 0,
      tone: "success",
      detail: "Currently active subscriptions",
      route: "/organizations?status=ACTIVE",
    },
    {
      label: "Total Beds",
      value: totalBeds,
      tone: "dark",
      detail: "Capacity across loaded organizations",
    },
    {
      label: "Admin Attention",
      value: attentionCount,
      tone: "danger",
      detail: "Pending, rejected, expired or due records",
      route: "/organizations?attention=true",
      attention: true,
    },
  ];

  const financeMetrics = [
    {
      label: "Loaded Tenants",
      value: tenantRows.length,
      detail: `${activeTenants} active tenant records`,
    },
    {
      label: "Pending Dues",
      value: `₹ ${currency.format(pendingDueAmount)}`,
      detail: `${dueRecords} dues records loaded`,
    },
    {
      label: "Paid Amount",
      value: `₹ ${currency.format(paidAmount)}`,
      detail: "From selected tenant dues history",
    },
    {
      label: "Receipts Loaded",
      value: receiptRows.length,
      detail: "From selected tenant receipts",
    },
  ];

  const statusRows = [
    {
      label: "Active",
      value: orgStatus.ACTIVE || 0,
      className: "success",
      status: "ACTIVE",
    },
    {
      label: "Trial Active",
      value: orgStatus.TRIAL_ACTIVE || 0,
      className: "primary",
      status: "TRIAL_ACTIVE",
    },
    {
      label: "Pending",
      value: orgStatus.PENDING || 0,
      className: "warning",
      status: "PENDING",
    },
    {
      label: "Rejected",
      value: orgStatus.REJECTED || 0,
      className: "danger",
      status: "REJECTED",
    },
    {
      label: "Expired",
      value: orgStatus.EXPIRED || 0,
      className: "dark",
      status: "EXPIRED",
    },
  ];

  const quickActions = [
    {
      label: "Open Organizations",
      route: "/organizations",
      detail: "Review and manage owners",
    },
    {
      label: "Manage Owners Account Info",
      route: "/owners",
      detail: "View and edit PG owner payment info",
    },
    {
      label: "Open Tenants",
      route: "/tenants",
      detail: "Review loaded tenant results",
    },
    {
      label: "Open Dues",
      route: "/tenant-dues",
      detail: "Check selected tenant dues",
    },
    {
      label: "Open Receipts",
      route: "/tenant-receipts",
      detail: "Check selected tenant receipts",
    },
  ];

  return (
    <div className="dashboard-home">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Overview</span>
          <h1>Dashboard Overview</h1>
          <p>Backend-connected snapshot for admin operations and follow-ups.</p>
        </div>

        <button
          className="btn btn-dark"
          type="button"
          onClick={() => dispatch(fetchAllOrganizations())}
          disabled={orgLoading}
        >
          {orgLoading ? "Refreshing..." : "Refresh Data"}
        </button>
      </div>

      <div className="metric-grid">
        {metrics.map((metric) => (
          <div
            className="metric-card"
            key={metric.label}
            onClick={() => {
              if (metric.route) {
                navigate(metric.route);
              }
            }}
            style={{
              cursor: metric.route ? "pointer" : "default",
              transition: "0.3s",
            }}
          >
            <span className={`metric-dot bg-${metric.tone}`} />
            <p>{metric.label}</p>
            <h2>{metric.value}</h2>
            <small>{metric.detail}</small>
          </div>
        ))}
      </div>

      <div className="dashboard-section-grid">
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Health</span>
              <h2>Organization Status</h2>
            </div>
          </div>

          {/* --- REPLACED: Custom HTML status-list with Recharts BarChart --- */}
          <div style={{ width: "100%", height: 430 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statusRows}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e5e7eb"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.04)" }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
                  }}
                />
                <Bar
                  dataKey="value"
                  radius={[4, 4, 0, 0]}
                  onClick={(data) =>
                    navigate(`/organizations?status=${data.status}`)
                  }
                  style={{ cursor: "pointer" }}
                >
                  {statusRows.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={statusColorMap[entry.className]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Shortcuts</span>
              <h2>Quick Admin Actions</h2>
            </div>
          </div>

          <div className="quick-action-list">
            {quickActions.map((action) => (
              <button
                className="quick-action"
                key={action.route}
                type="button"
                onClick={() => navigate(action.route)}
              >
                <span>
                  <strong>{action.label}</strong>
                  <small>{action.detail}</small>
                </span>
                <span className="quick-action-arrow">
                  <MdKeyboardArrowRight />
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="finance-strip">
        {financeMetrics.map((metric) => (
          <div className="finance-item" key={metric.label}>
            <p>{metric.label}</p>
            <strong>{metric.value}</strong>
            <small>{metric.detail}</small>
          </div>
        ))}
      </div>

      <div className="dashboard-section-grid dashboard-section-grid-wide">
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Recent</span>
              <h2>Latest Organizations</h2>
            </div>

            <button
              className="btn btn-outline-primary btn-sm"
              type="button"
              onClick={() => navigate("/organizations")}
            >
              View All
            </button>
          </div>

          {!recentOrgs.length ? (
            <div className="empty-state compact-empty">
              <p>No organizations loaded yet</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle data-table mb-0">
                <thead>
                  <tr>
                    <th>Organization</th>
                    <th>Code</th>
                    <th>City</th>
                    <th>Status</th>
                    <th>Beds</th>
                    <th>Subscription</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrgs.map((org) => (
                    <tr key={org?.id || org?.code}>
                      <td className="fw-semibold">{org?.name || "-"}</td>

                      <td>{org?.code || "-"}</td>

                      <td>{org?.city || "-"}</td>

                      <td>
                        <span className="status-pill">
                          {org?.subscriptionStatus || "-"}
                        </span>
                      </td>

                      <td>{org?.totalBeds || 0}</td>

                      <td>
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() => navigate(`/subscriptions/${org.id}`)}
                        >
                          View Subscription
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="dashboard-panel attention-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">Follow Up</span>
              <h2>Admin Attention</h2>
            </div>
          </div>

          <div className="attention-list">
            <div className="attention-item">
              <strong>{orgStatus.PENDING || 0}</strong>
              <span>Pending organization approvals</span>
            </div>

            <div className="attention-item">
              <strong>{orgStatus.REJECTED || 0}</strong>
              <span>Rejected organizations to review</span>
            </div>

            <div className="attention-item">
              <strong>{orgStatus.EXPIRED || 0}</strong>
              <span>Expired subscriptions</span>
            </div>

            <div className="attention-item">
              <strong>
                {
                  duesRows.filter(
                    (item) => Number(item?.pendingAmount || 0) > 0,
                  ).length
                }
              </strong>
              <span>Dues records with pending amount</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default DashboardHome;
