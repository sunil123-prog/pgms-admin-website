import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaSyncAlt,
  FaExternalLinkAlt,
  FaCodeBranch,
} from "react-icons/fa";
import { BASEURL } from "../constants/url";
import { toast } from "react-toastify";

export default function Pipelines() {
  const [pipelines, setPipelines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rerunning, setRerunning] = useState(null);

  const getPipelines = async () => {
    try {
      setLoading(true);

      const res = await axios.get(`${BASEURL}/api/github/pipelines`);

      setPipelines(res.data.workflow_runs || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch pipelines");
    } finally {
      setLoading(false);
    }
  };

  const triggerPipeline = async (workflowId) => {
    try {
      setRerunning(workflowId);

      await axios.post(`${BASEURL}/api/github/trigger/${workflowId}`);

      toast.success("Pipeline triggered");

      getPipelines();
    } catch (err) {
      console.error(err);
      toast.error("Failed to rerun pipeline");
    } finally {
      setRerunning(null);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  useEffect(() => {
    getPipelines();
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>CI/CD Pipelines</h2>

        <button style={styles.refreshBtn} onClick={getPipelines}>
          Refresh
        </button>
      </div>

      {loading ? (
        <h3>Loading pipelines...</h3>
      ) : (
        <div style={styles.grid}>
          {pipelines.map((pipeline) => (
            <div key={pipeline.id} style={styles.card}>
              <div style={styles.topRow}>
                <h3 style={styles.pipelineName}>{pipeline.name}</h3>

                <span
                  style={{
                    ...styles.status,
                    background:
                      pipeline.conclusion === "success" ? "#d1fae5" : "#fee2e2",
                    color:
                      pipeline.conclusion === "success" ? "#065f46" : "#991b1b",
                  }}
                >
                  {pipeline.conclusion === "success" ? (
                    <FaCheckCircle />
                  ) : (
                    <FaTimesCircle />
                  )}
                  &nbsp;
                  {pipeline.conclusion?.toUpperCase()}
                </span>
              </div>

              <p style={styles.commit}>{pipeline.display_title}</p>

              <div style={styles.info}>
                <p>
                  <FaCodeBranch /> Branch:
                  <b> {pipeline.head_branch}</b>
                </p>

                <p>
                  Run #<b>{pipeline.run_number}</b>
                </p>

                <p>
                  Triggered By:
                  <b> {pipeline.triggering_actor?.login}</b>
                </p>

                <p>
                  Started:
                  <b> {formatDate(pipeline.created_at)}</b>
                </p>
              </div>

              <div style={styles.footer}>
                <button
                  style={styles.rerunBtn}
                  onClick={() => triggerPipeline(pipeline.workflow_id)}
                  disabled={rerunning === pipeline.workflow_id}
                >
                  <FaSyncAlt />
                  &nbsp;
                  {rerunning === pipeline.workflow_id ? "Running..." : "Deploy"}
                </button>

                <a
                  href={pipeline.html_url}
                  target="_blank"
                  rel="noreferrer"
                  style={styles.logsBtn}
                >
                  Logs &nbsp;
                  <FaExternalLinkAlt />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: 25,
    background: "#f8fafc",
    minHeight: "100vh",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },

  refreshBtn: {
    background: "#2563eb",
    color: "#fff",
    border: "none",
    padding: "10px 16px",
    borderRadius: 8,
    cursor: "pointer",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill,minmax(420px,1fr))",
    gap: 20,
  },

  card: {
    background: "#fff",
    borderRadius: 14,
    padding: 20,
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
  },

  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  pipelineName: {
    margin: 0,
    fontSize: 18,
  },

  status: {
    padding: "8px 14px",
    borderRadius: 50,
    fontWeight: 600,
    display: "flex",
    alignItems: "center",
  },

  commit: {
    color: "#475569",
    marginTop: 12,
    fontWeight: 500,
  },

  info: {
    marginTop: 18,
    color: "#334155",
    lineHeight: 1.8,
  },

  footer: {
    marginTop: 20,
    display: "flex",
    gap: 10,
  },

  rerunBtn: {
    background: "#16a34a",
    color: "white",
    border: "none",
    padding: "10px 14px",
    borderRadius: 8,
    cursor: "pointer",
  },

  logsBtn: {
    background: "#0f172a",
    color: "white",
    textDecoration: "none",
    padding: "10px 14px",
    borderRadius: 8,
  },
};
