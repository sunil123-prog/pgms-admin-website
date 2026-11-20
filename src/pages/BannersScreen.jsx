import React, { useEffect, useState } from "react";

import { useDispatch, useSelector } from "react-redux";

import {
  fetchBanners,
  uploadBannerToS3,
  deleteBannerFromS3,
  clearS3Error,
} from "../store/slices/s3Slice";

import { toast } from "react-toastify";

const TestImage = () => {
  const dispatch = useDispatch();

  const { images, loading, refreshing, uploadLoading, deleteLoadingId, error } =
    useSelector((state) => state.s3);

  const [selectedFile, setSelectedFile] = useState(null);

  const [destinationUrl, setDestinationUrl] = useState("");

  // ====================================================
  // LOAD BANNERS
  // ====================================================
  useEffect(() => {
    dispatch(fetchBanners());
  }, [dispatch]);

  // ====================================================
  // SHOW ERROR
  // ====================================================
  useEffect(() => {
    if (!error) {
      return;
    }

    toast.error(typeof error === "string" ? error : "Something went wrong");

    dispatch(clearS3Error());
  }, [error, dispatch]);

  // ====================================================
  // FILE CHANGE
  // ====================================================
  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");

      event.target.value = "";
      return;
    }

    // Example: max 5 MB
    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      toast.error("Image must be less than 5 MB.");

      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  // ====================================================
  // UPLOAD
  // ====================================================
  const handleUpload = async () => {
    if (!selectedFile) {
      toast.warning("Please select an image.");

      return;
    }

    try {
      await dispatch(
        uploadBannerToS3({
          file: selectedFile,
          destinationUrl,
        }),
      ).unwrap();

      toast.success("Banner uploaded successfully.");

      setSelectedFile(null);
      setDestinationUrl("");

      // Reset native input
      const input = document.getElementById("banner-file-input");

      if (input) {
        input.value = "";
      }

      // Reload banners
      await dispatch(
        fetchBanners({
          silent: true,
        }),
      );
    } catch (err) {
      console.error("Upload failed:", err);
    }
  };

  // ====================================================
  // DELETE
  // ====================================================
  const handleDelete = async (image) => {
    const confirmed = window.confirm(`Delete "${image.fileName}"?`);

    if (!confirmed) {
      return;
    }

    try {
      await dispatch(
        deleteBannerFromS3({
          id: image.id,
          fileName: image.fileName,
        }),
      ).unwrap();

      toast.success("Banner deleted successfully.");
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  // ====================================================
  // REFRESH
  // ====================================================
  const handleRefresh = () => {
    dispatch(
      fetchBanners({
        silent: true,
      }),
    );
  };

  return (
    <div className="container-fluid py-4 bg-light min-vh-100">
      <div className="container">
        {/* ============================================= */}
        {/* HEADER */}
        {/* ============================================= */}

        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold mb-1">Banner Management</h2>

            <p className="text-muted mb-0">
              Upload, view and delete application banners
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={handleRefresh}
            disabled={refreshing || loading}
          >
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* ============================================= */}
        {/* UPLOAD */}
        {/* ============================================= */}

        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <h5 className="fw-bold mb-3">Upload Banner</h5>

            <div className="row g-3 align-items-end">
              <div className="col-md-5">
                <label className="form-label fw-semibold">Banner Image</label>

                <input
                  id="banner-file-input"
                  type="file"
                  accept="image/*"
                  className="form-control"
                  onChange={handleFileChange}
                  disabled={uploadLoading}
                />

                {selectedFile && (
                  <div className="small text-muted mt-2">
                    {selectedFile.name}
                  </div>
                )}
              </div>

              <div className="col-md-5">
                <label className="form-label fw-semibold">
                  Destination URL
                  <span className="text-muted fw-normal"> (Optional)</span>
                </label>

                <input
                  type="url"
                  className="form-control"
                  placeholder="https://example.com"
                  value={destinationUrl}
                  onChange={(e) => setDestinationUrl(e.target.value)}
                  disabled={uploadLoading}
                />
              </div>

              <div className="col-md-2">
                <button
                  type="button"
                  className="btn btn-primary w-100"
                  disabled={uploadLoading || !selectedFile}
                  onClick={handleUpload}
                >
                  {uploadLoading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                      />
                      Uploading
                    </>
                  ) : (
                    "Upload"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================= */}
        {/* INITIAL LOADING */}
        {/* ============================================= */}

        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" />

            <div className="text-muted mt-3">Loading banners...</div>
          </div>
        )}

        {/* ============================================= */}
        {/* EMPTY */}
        {/* ============================================= */}

        {!loading && images.length === 0 && (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5">
              <h5>No banners found</h5>

              <p className="text-muted mb-0">Upload your first banner above.</p>
            </div>
          </div>
        )}

        {/* ============================================= */}
        {/* BANNERS */}
        {/* ============================================= */}

        {!loading && images.length > 0 && (
          <div className="row g-4">
            {images.map((img) => {
              const deleting = deleteLoadingId === img.id;

              return (
                <div className="col-xl-4 col-lg-6 col-md-6" key={img.id}>
                  <div
                    className="card border-0 shadow-sm overflow-hidden h-100"
                    style={{
                      borderRadius: "18px",
                    }}
                  >
                    {/* IMAGE */}

                    <div
                      className="position-relative overflow-hidden"
                      style={{
                        height: "280px",
                      }}
                    >
                      <img
                        src={img.imageUrl}
                        alt={img.fileName}
                        className="w-100 h-100"
                        style={{
                          objectFit: "cover",
                        }}
                      />

                      <div
                        className="position-absolute bottom-0 start-0 w-100 p-3"
                        style={{
                          background:
                            "linear-gradient(to top, rgba(0,0,0,.85), transparent)",
                        }}
                      >
                        <h6 className="text-white fw-bold mb-1">
                          {img.fileName}
                        </h6>

                        <small className="text-white-50">
                          {img.folderName}
                        </small>
                      </div>
                    </div>

                    {/* BODY */}

                    <div className="card-body">
                      {img.url && (
                        <div className="mb-3">
                          <small className="text-muted d-block mb-1">
                            Destination
                          </small>

                          <a
                            href={img.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-truncate d-block"
                          >
                            {img.url}
                          </a>
                        </div>
                      )}

                      <div className="d-flex gap-2">
                        {/* DOWNLOAD */}

                        <a
                          href={img.imageUrl}
                          download={img.fileName}
                          className="btn btn-primary flex-fill"
                        >
                          Download
                        </a>

                        {/* PREVIEW */}

                        <button
                          type="button"
                          className="btn btn-dark flex-fill"
                          onClick={() =>
                            window.open(
                              img.imageUrl,
                              "_blank",
                              "noopener,noreferrer",
                            )
                          }
                        >
                          Preview
                        </button>

                        {/* DELETE */}

                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          disabled={deleting}
                          onClick={() => handleDelete(img)}
                        >
                          {deleting ? (
                            <span
                              className="spinner-border spinner-border-sm"
                              role="status"
                            />
                          ) : (
                            "Delete"
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default TestImage;
