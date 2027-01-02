import { useState } from "react";
import { getPendingMachines, approveMachine, deleteMachine, FILE_BASE } from "../services/api.js";
import Problems from "../components/Problems.jsx";

const GST_URL = "https://services.gst.gov.in/services/searchtp";
const PAN_URL = "https://eportal.incometax.gov.in/iec/foservices/#/pre-login/verifyYourPAN/";
const VIDEO_LABELS = ["Injection unit", "Hydraulic unit", "Clamping unit"];

export default function Admin() {
  const [key, setKey] = useState("");
  const [list, setList] = useState(null);
  const [checked, setChecked] = useState({});
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    try { setList(await getPendingMachines(key)); }
    catch (e) { setError(e.message); }
  };

  const approve = async (id) => {
    setError("");
    try {
      await approveMachine(id, key, !!checked[id]);
      setList((prev) => prev.filter((m) => m.id !== id));
    } catch (e) { setError(e.message); }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this machine permanently?")) return;
    setError("");
    try {
      await deleteMachine(id, key);
      setList((prev) => prev.filter((m) => m.id !== id));
    } catch (e) { setError(e.message); }
  };

  const idRow = (label, value, url) => value && (
    <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
      <span>{label}: <strong>{value}</strong></span>
      <button className="btn btn-sm btn-outline-secondary"
        onClick={() => navigator.clipboard.writeText(value)}>Copy</button>
      <a className="btn btn-sm btn-outline-primary" href={url}
        target="_blank" rel="noreferrer">Check {label}</a>
    </div>
  );

  return (
    <div className="container py-4">
      <h2>Pending machines</h2>
      <div className="input-group mb-3">
        <input type="password" className="form-control" placeholder="Admin key"
          value={key} onChange={(e) => setKey(e.target.value)} />
        <button className="btn btn-primary" onClick={load}>Load</button>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {list && <Problems adminKey={key} />}
      {list?.length === 0 && <p>No pending machines.</p>}

      {list?.map((m) => (
        <div className="card mb-3" key={m.id}>
          <div className="card-body">
            <h5>{m.title}</h5>
            <p>Seller: {m.sellerPhone} | Brand: {m.brand || "-"} | Tonnage: {m.tonnage}</p>
            <p className="mb-2">Seller type: {m.sellerType || "-"}</p>
            {idRow("GST", m.gstNumber, GST_URL)}
            {idRow("PAN", m.panNumber, PAN_URL)}
            {m.panNumber && (
              <div className="mb-2">
                <div>Name as per PAN: <strong>{m.panName || "-"}</strong></div>
                <div>
                  Date of birth: <strong>{m.panDob ? m.panDob.split("-").reverse().join("/") : "-"}</strong>
                </div>
              </div>
            )}
            <ul>
              {Object.entries(m.specs).map(([k, v]) => <li key={k}>{k}: {v}</li>)}
            </ul>
            <div className="d-flex flex-wrap gap-2 mb-3">
              {m.photos?.map((p) => (
                <img key={p} src={FILE_BASE + p} alt="" width="160" height="160"
                  style={{ objectFit: "cover", alignSelf: "flex-start" }} />
              ))}
              {m.videos?.map((v, i) => (
                <div key={v} style={{ width: 160 }}>
                  <div className="small fw-bold">{VIDEO_LABELS[i] || `Video ${i + 1}`}</div>
                  <video src={FILE_BASE + v} controls width="160" height="220"
                    style={{ objectFit: "contain", background: "#000" }} />
                </div>
              ))}
            </div>
            <div className="form-check mb-2">
              <input type="checkbox" className="form-check-input" id={`v-${m.id}`}
                checked={!!checked[m.id]}
                onChange={(e) => setChecked({ ...checked, [m.id]: e.target.checked })} />
              <label className="form-check-label" htmlFor={`v-${m.id}`}>
                I have verified the seller's GST and PAN details. The seller is genuine.
              </label>
            </div>
            <button className="btn btn-success" onClick={() => approve(m.id)}>
              {checked[m.id] ? "Approve as Verified" : "Approve"}
            </button>
            <button className="btn btn-outline-danger ms-2" onClick={() => remove(m.id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}