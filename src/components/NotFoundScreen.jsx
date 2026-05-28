
import { Link } from "react-router-dom";

function NotFoundScreen() {
  return (
    <div
      className="d-flex align-items-center justify-content-center bg-light"
      style={{ minHeight: "100vh" }}
    >
      <div
        className="card border-0 shadow-lg text-center p-5"
        style={{
          maxWidth: "500px",
          width: "100%",
          borderRadius: "20px",
        }}
      >
        {/* Error Code */}
        <h1
          className="fw-bold text-primary mb-2"
          style={{ fontSize: "90px", lineHeight: "1" }}
        >
          404
        </h1>

        {/* Title */}
        <h2 className="fw-semibold mb-3">
          Page Not Found
        </h2>

        {/* Description */}
        <p className="text-muted mb-4">
          Sorry, the page you are looking for does not exist
          or has been moved.
        </p>

        {/* Buttons */}
        <div className="d-flex gap-3 justify-content-center flex-wrap">
          <Link
            to="/"
            className="btn btn-primary px-4 py-2"
          >
            Go Home
          </Link>

          <button
            className="btn btn-outline-secondary px-4 py-2"
            onClick={() => window.history.back()}
          >
            Go Back
          </button>
        </div>

        {/* Footer Text */}
        <div className="mt-4">
          <small className="text-muted">
            Need help? Contact support.
          </small>
        </div>
      </div>
    </div>
  );
}

export default NotFoundScreen;