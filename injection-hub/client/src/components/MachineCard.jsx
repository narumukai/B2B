import { notifyView, FILE_BASE } from "../services/api.js";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useState, useEffect, useRef } from "react";

// SellMachine page-ல videos அனுப்பும் அதே வரிசை
const VIDEO_NAMES = ["Injection", "Hydraulic", "Clamping"];
// title, badge-ல ஏற்கனவே தெரியும் specs
const HIDDEN_TAGS = ["Make", "Brand", "Model", "Machine Capacity", "Clamping Force"];

// "Type" value-ஐ பார்த்து தெளிவான label
const labelFor = (key, value) => {
  if (key !== "Type") return key;
  if (/toggle|hydraulic/i.test(value)) return "Clamping Type";
  if (/rotary|vertical|horizontal|sliding/i.test(value)) return "Machine Type";
  return key;
};

export default function MachineCard({ machine }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const cardRef = useRef(null);
  const revealKey = "revealMachineId";

  const title = machine.title || `${machine.brand} ${machine.model || ""}`;
  const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${machine.id}`;

  const specs = machine.specs || {
    Brand: machine.brand,
    Model: machine.model,
    "Clamping Force": machine.tonnage && `${machine.tonnage} Ton`,
    Year: machine.year,
    Condition: machine.condition,
    Location: machine.location,
    Price: machine.price && `₹${machine.price.toLocaleString("en-IN")}`,
  };

  const allRows = Object.entries(specs).filter(([, v]) => v);
  const tonnage = machine.tonnage
    ? `${machine.tonnage} Ton`
    : specs["Machine Capacity"] || specs["Clamping Force"];
  const tags = ["Type", "Screw Diameter", "Shot Weight"]
    .filter((k) => specs[k])
    .map((k) => [k, specs[k]]);

  const media = [
    ...(machine.photos || []).map((src) => ({ src, video: false, name: "Photo" })),
    ...(machine.videos || []).map((src, i) => ({ src, video: true, name: VIDEO_NAMES[i] || "Video" })),
  ];
  const current = media[index] || media[0];

  const handleContact = async () => {
    const goToVerify = () => {
      sessionStorage.setItem(revealKey, String(machine.id));
      navigate("/verify", { state: { from: location.pathname } });
    };
    if (!localStorage.getItem("authToken")) return goToVerify();
    setError("");
    setLoading(true);
    try {
      const data = await notifyView(machine.id);
      setContact(data.contact || data);
    } catch (e) {
      if (e.status === 401) {
        localStorage.removeItem("authToken"); // காலாவதியான token
        goToVerify();
      } else setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // OTP முடிந்து திரும்பியதும், click செய்த மிஷினின் நம்பரைக் காட்டும்
  useEffect(() => {
    if (sessionStorage.getItem(revealKey) !== String(machine.id)) return;
    sessionStorage.removeItem(revealKey);
    if (!localStorage.getItem("authToken")) return; // OTP போடாமல் திரும்பினால்
    cardRef.current?.scrollIntoView({ block: "center" });
    handleContact();
  }, []);

  const mediaStyle = { display: "block", width: "100%", aspectRatio: "4 / 3" };

  return (
    <div ref={cardRef} className="card h-100 shadow-sm overflow-hidden p-0">
      <div className="position-relative">
        {current &&
          (current.video ? (
            <video key={current.src} src={FILE_BASE + current.src} controls preload="metadata"
              style={{ ...mediaStyle, objectFit: "contain", background: "#000" }} />
          ) : (
            <img src={FILE_BASE + current.src} alt={title}
              style={{ ...mediaStyle, objectFit: "contain", background: "var(--ih-steel)" }} />
          ))}
        {tonnage && (
          <span className="position-absolute top-0 start-0 m-2 px-3 py-1 rounded fw-bold fs-4"
            style={{ background: "var(--ih-amber)", color: "var(--ih-steel)" }}>
            {tonnage}
          </span>
        )}
      </div>

      {media.length > 1 && (
        <div className="d-flex flex-wrap gap-2 px-3 pt-3">
          {media.map((m, i) => (
            <button key={m.src} type="button" onClick={() => setIndex(i)}
              aria-label={m.video ? `Show ${m.name} video` : "Show photo"}
              aria-pressed={i === index}
              className="btn p-0 overflow-hidden"
              style={{
                minWidth: 56, height: 44,
                border: i === index ? "3px solid var(--ih-amber)" : "1px solid #ccc",
                background: "var(--ih-steel)", color: "#fff",
              }}>
              {m.video ? (
                <span className="px-2 small">▶ {m.name}</span>
              ) : (
                <img src={FILE_BASE + m.src} alt="" width="56" height="100%"
                  style={{ objectFit: "cover" }} />
              )}
            </button>
          ))}
        </div>
      )}

      <div className="card-body d-flex flex-column">
        <h5 className="card-title fs-4 mb-2">
          <Link to={`/machines/${slug}`} className="text-reset">{title}</Link>
        </h5>
        {machine.state && (
          <p className="text-muted mb-2">📍 {machine.city}, {machine.state}</p>
        )}
        {machine.sellerVerified && (
          <span className="badge bg-success mb-2 align-self-start">✔ Verified seller</span>
        )}

        {showAll ? (
          <table className="table table-sm table-striped">
            <tbody>
              {allRows.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row">{labelFor(k, v)}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="d-flex flex-wrap gap-2 mb-2">
            {tags.map(([k, v]) => (
              <span key={k} className="px-2 py-1 rounded" style={{ background: "var(--ih-enamel)" }}>
                {labelFor(k, v)}: <strong>{v}</strong>
              </span>
            ))}
          </div>
        )}

        {allRows.length > tags.length && (
          <button type="button" className="btn btn-link p-0 mb-3 align-self-start"
            style={{ color: "var(--ih-green)" }} onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show fewer specs" : "View all specs"}
          </button>
        )}

        {error && <div className="alert alert-danger py-2">{error}</div>}

        {contact ? (
          <div className="alert alert-success mt-auto mb-0 py-2">
            {contact.name && <div>{contact.name}</div>}
            <a href={`tel:+91${contact.phone}`} className="fw-bold">
              +91 {contact.phone}
            </a>
          </div>
        ) : (
          <button type="button" className="btn btn-lg w-100 mt-auto fw-semibold"
            style={{ background: "var(--ih-amber)", color: "var(--ih-steel)" }}
            onClick={handleContact} disabled={loading}>
            {loading ? "Please wait..." : "Contact Seller"}
          </button>
        )}
      </div>
    </div>
  );
}