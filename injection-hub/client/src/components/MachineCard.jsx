import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { notifyView, FILE_BASE } from "../services/api.js";


export default function MachineCard({ machine }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const title = machine.title || `${machine.brand} ${machine.model}`;

  const specs =
    machine.specs ||
    {
      Brand: machine.brand,
      Model: machine.model,
      "Clamping Force": machine.tonnage && `${machine.tonnage} Ton`,
      Year: machine.year,
      Condition: machine.condition,
      Location: machine.location,
      Price: machine.price && `₹${machine.price.toLocaleString("en-IN")}`,
    };

  const handleContact = async () => {
    if (!localStorage.getItem("authToken")) {
      return navigate("/verify", { state: { from: location.pathname } });
    }
    setError("");
    setLoading(true);
    try {
      const data = await notifyView(machine.id);
      setContact(data.contact || data); // backend: { contact: { name, phone } }
    } catch (e) {
      if (e.status === 401) {
        navigate("/verify", { state: { from: location.pathname } });
      } else {
        setError(e.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card h-100 shadow-sm">
        
      {machine.photos?.[0] && (
        <img
          src={FILE_BASE + machine.photos[0]}
          alt={title}
          className="card-img-top"
          style={{ height: 180, objectFit: "cover" }}
        />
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
          <button
            className="btn btn-primary w-100 mt-auto"
            onClick={handleContact}
            disabled={loading}
          >
            {loading ? "Please wait..." : "Contact Seller"}
          </button>
        )}
      </div>
    </div>
  );
}