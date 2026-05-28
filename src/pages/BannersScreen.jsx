import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  downloadS3Photo,
  clearS3Images,
} from "../store/slices/s3Slice";

const imagesList = [
  {
    folderName: "banners",
    fileName: "training1.jpg",
  },
  {
    folderName: "banners",
    fileName: "training2.jpg",
  },
  {
    folderName: "banners",
    fileName: "training3.jpg",
  },
];

const TestImage = () => {
  const dispatch = useDispatch();

  const { images, loading, error } = useSelector(
    (state) => state.s3
  );

  useEffect(() => {
    imagesList.forEach((img) => {
      dispatch(downloadS3Photo(img));
    });

    return () => {
      dispatch(clearS3Images());
    };
  }, [dispatch]);

  return (
    <div className="container-fluid py-5 bg-light min-vh-100">
      <div className="container">

        <div className="text-center mb-5">
          <h1 className="fw-bold">
            AWS S3 Gallery
          </h1>

          <p className="text-muted">
            Dynamic image rendering from backend
          </p>
        </div>

        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" />
          </div>
        )}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <div className="row g-4">

          {images.map((img) => (
            <div
              className="col-xl-4 col-lg-6 col-md-6"
              key={img.id}
            >
              <div
                className="card border-0 shadow-lg overflow-hidden h-100"
                style={{
                  borderRadius: "24px",
                }}
              >
                <div
                  className="position-relative overflow-hidden"
                  style={{
                    height: "320px",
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
                        "linear-gradient(to top, rgba(0,0,0,0.8), transparent)",
                    }}
                  >
                    <h5 className="text-white fw-bold mb-1">
                      {img.fileName}
                    </h5>

                    <p className="text-white-50 mb-0 small">
                      {img.folderName}
                    </p>
                  </div>
                </div>

                <div className="card-body">
                  <div className="d-flex gap-2">
                    <a
                      href={img.imageUrl}
                      download={img.fileName}
                      className="btn btn-primary flex-fill"
                    >
                      Download
                    </a>

                    <button
                      className="btn btn-dark flex-fill"
                      onClick={() =>
                        window.open(img.imageUrl, "_blank")
                      }
                    >
                      Preview
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

        </div>
      </div>
    </div>
  );
};

export default TestImage;