import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { notifyView, FILE_BASE } from "../services/api.js";

export default function MachineCard({ machine }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [photoIndex, setPhotoIndex] = useState(0);

  const title = machine.title || `${machine.brand} ${machine.model}`;

  const specs = machine.specs || {
    Brand: machine.brand,
    Model: machine.model,
    "Clamping Force": machine.tonnage && `${machine.tonnage} Ton`,
    Year: machine.year,
    Condition: machine.condition,
    Location: machine.location,
    Price: machine.price && `₹${machine.price.toLocaleString("en-IN")}`,
  };

  const handleContact = async () => {
    const goToVerify = () => navigate("/verify", { state: { from: location.pathname } });
    if (!localStorage.getItem("authToken")) return goToVerify();
    setError("");
    setLoading(true);
    try {
      const data = await notifyView(machine.id);
      setContact(data.contact || data);
    } catch (e) {
      if (e.status === 401) goToVerify();
      else setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card h-100 shadow-sm">
      {machine.photos?.length > 0 && (
        <img
          src={FILE_BASE + machine.photos[photoIndex]}
          alt={title}
          className="card-img-top"
          style={{ height: 260, objectFit: "contain", background: "#f1f3f5" }}
        />
      )}

      {machine.photos?.length > 1 && (
        <div className="d-flex gap-2 p-2 overflow-auto">
          {machine.photos.map((p, i) => (
            <img
              key={p}
              src={FILE_BASE + p}
              alt=""
              width="56"
              height="56"
              className={`rounded border ${i === photoIndex ? "border-primary border-3" : ""}`}
              style={{ objectFit: "cover", cursor: "pointer" }}
              onClick={() => setPhotoIndex(i)}
            />
          ))}
        </div>
      )}

      {machine.videos?.length > 0 && (
        <div className="d-flex gap-2 px-2 overflow-auto">
          {machine.videos.map((v) => (
            <video
              key={v}
              src={FILE_BASE + v}
              controls
              preload="metadata"
              width="150"
              height="200"
              style={{ objectFit: "contain", background: "#000", flexShrink: 0 }}
            />
          ))}
        </div>
      )}

      <div className="card-body d-flex flex-column">
        <h5 className="card-title mb-3">{title}</h5>
        <div className="table-responsive">
          <table className="table table-sm table-striped">
            <tbody>
              {Object.entries(specs)
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <tr key={k}>
                    <th scope="row">{k}</th>
                    <td>{v}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        {contact ? (
          <div className="alert alert-success mt-auto mb-0 py-2">
            {contact.name && <div>{contact.name}</div>}
            <a href={`tel:+91${contact.phone}`} className="fw-bold">
              +91 {contact.phone}
            </a>
          </div>
        ) : (
          <button className="btn btn-primary w-100 mt-auto" onClick={handleContact} disabled={loading}>
            {loading ? "Please wait..." : "Contact Seller"}
          </button>
        )}
      </div>
    </div>
  );
}