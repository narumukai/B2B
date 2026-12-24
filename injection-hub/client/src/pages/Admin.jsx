import { useState } from "react";
import { getPendingMachines, approveMachine, deleteMachine, FILE_BASE } from "../services/api.js";

export default function Admin() {
  const [key, setKey] = useState("");
  const [list, setList] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    try { setList(await getPendingMachines(key)); }
    catch (e) { setError(e.message); }
  };

  const approve = async (id) => {
    setError("");
    try {
      await approveMachine(id, key);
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

  return (
    <div className="container py-4">
      <h2>Pending machines</h2>
      <div className="input-group mb-3">
        <input type="password" className="form-control" placeholder="Admin key"
          value={key} onChange={(e) => setKey(e.target.value)} />
        <button className="btn btn-primary" onClick={load}>Load</button>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {list?.length === 0 && <p>No pending machines.</p>}

      {list?.map((m) => (
        <div className="card mb-3" key={m.id}>
          <div className="card-body">
            <h5>{m.title}</h5>
            <p>Seller: {m.sellerPhone} | Brand: {m.brand || "-"} | Tonnage: {m.tonnage}</p>
            <p>
              Seller type: {m.sellerType || "-"} |{" "}
              {m.gstNumber ? "GST" : "PAN"}: <strong>{m.gstNumber || m.panNumber || "Not given"}</strong>
            </p>
            <ul>
              {Object.entries(m.specs).map(([k, v]) => <li key={k}>{k}: {v}</li>)}
            </ul>
            <div className="d-flex flex-wrap gap-2 mb-3">
              {m.photos?.map((p) => (
                <img key={p} src={FILE_BASE + p} alt="" width="160" height="160"
                  style={{ objectFit: "cover", alignSelf: "flex-start" }} />
              ))}
              {m.videos?.map((v) => (
                <video key={v} src={FILE_BASE + v} controls width="160" height="220"
                  style={{ objectFit: "contain", background: "#000", alignSelf: "flex-start" }} />
              ))}
            </div>
            <button className="btn btn-success" onClick={() => approve(m.id)}>Approve</button>
            <button className="btn btn-outline-danger ms-2" onClick={() => remove(m.id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}