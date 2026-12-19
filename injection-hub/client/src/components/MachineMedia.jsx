import { useState } from "react";
import { FILE_BASE } from "../services/api.js";

export default function MachineMedia({ photos = [], videos = [] }) {
  const [active, setActive] = useState(0);

  // seed (பழைய) machines-ல photos/videos இருக்காது
  if (photos.length === 0 && videos.length === 0) return null;

  return (
    <div className="mb-4">
      {photos.length > 0 && (
        <>
          <img
            src={FILE_BASE + photos[active]}
            alt="Machine"
            className="img-fluid rounded mb-2"
            style={{ maxHeight: 400, width: "100%", objectFit: "contain", background: "#f8f9fa" }}
          />
          <div className="d-flex gap-2 flex-wrap">
            {photos.map((p, i) => (
              <img
                key={p}
                src={FILE_BASE + p}
                alt={`Photo ${i + 1}`}
                onClick={() => setActive(i)}
                className={"rounded border " + (i === active ? "border-primary border-3" : "")}
                style={{ width: 80, height: 60, objectFit: "cover", cursor: "pointer" }}
              />
            ))}
          </div>
        </>
      )}

      {videos.length > 0 && (
        <div className="mt-3">
          <h6>Running videos</h6>
          <div className="row g-2">
            {videos.map((v) => (
              <div className="col-12 col-md-6" key={v}>
                <video src={FILE_BASE + v} controls preload="metadata" className="w-100 rounded" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}