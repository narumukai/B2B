import { useEffect, useState } from "react";
import { getApprovedMachines } from "../services/api.js";
import MachineCard from "../components/MachineCard.jsx";
import VoiceSearch from "../components/VoiceSearch";
import { STATES } from "../components/PinLocation";

const emptyFilters = { q: "", brand: "", minTon: "", maxTon: "", state: "" };

const RANGES = [
  { label: "All", minTon: "", maxTon: "" },
  { label: "Up to 150 ton", minTon: "", maxTon: "150" },
  { label: "151 to 250 ton", minTon: "151", maxTon: "250" },
  { label: "251 to 450 ton", minTon: "251", maxTon: "450" },
  { label: "Above 450 ton", minTon: "451", maxTon: "" },
];

export default function Machines() {
  const [filters, setFilters] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      ...emptyFilters,
      minTon: params.get("min") || "",
      maxTon: params.get("max") || "",
    };
  });
  const [machines, setMachines] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = (f) => {
    setLoading(true);
    setError("");
    getApprovedMachines(f)
      .then(setMachines)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(filters); }, []);

  const change = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const handleSearch = (e) => {
    e.preventDefault();
    load(filters);
  };

  const pickRange = ({ minTon, maxTon }) => {
    const next = { ...filters, minTon, maxTon };
    setFilters(next);
    load(next);
  };

  const pickState = (e) => {
    const next = { ...filters, state: e.target.value };
    setFilters(next);
    load(next);
  };

  const handleVoice = (text) => {
    const next = { ...filters, q: text };
    setFilters(next);
    load(next);
  };

  const handleClear = () => {
    setFilters(emptyFilters);
    load(emptyFilters);
  };

  return (
    <section className="page-section">
      <div className="container">
        <h2 className="mb-3">Machines for sale</h2>

        <form className="card card-body shadow-sm mb-4" onSubmit={handleSearch}>
          <div className="d-flex flex-wrap gap-2 mb-3">
            <input className="form-control form-control-lg col-12 col-sm" name="q" value={filters.q} onChange={change}
              placeholder="Brand or model" aria-label="Search brand or model" />
            <div className="col-12 col-md-3">
              <select className="form-select form-select-lg" value={filters.state} onChange={pickState}
                aria-label="Filter by state">
                <option value="">All states</option>
                {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <VoiceSearch onResult={handleVoice} />
            <button className="btn px-4 fw-semibold flex-grow-1 flex-sm-grow-0" style={{ background: "var(--ih-amber)" }}>Search</button>
            <button type="button" className="btn btn-outline-secondary" onClick={handleClear}>Clear</button>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {RANGES.map((r) => {
              const on = filters.minTon === r.minTon && filters.maxTon === r.maxTon;
              return (
                <button key={r.label} type="button" aria-pressed={on} onClick={() => pickRange(r)}
                  className="btn border fw-semibold"
                  style={on ? { background: "var(--ih-green)", color: "#fff" } : undefined}>
                  {r.label}
                </button>
              );
            })}
          </div>
        </form>

        {error && <div className="alert alert-danger">{error}</div>}
        {loading && <p className="text-muted">Loading...</p>}
        {!loading && !error && machines.length === 0 && (
          <p className="text-muted">No matching machines found.</p>
        )}
        {!loading && !error && machines.length > 0 && (
          <p className="text-muted">Machines found: {machines.length}</p>
        )}

        <div className="row g-3">
          {machines.map((m) => (
            <div className="col-12 col-sm-6 col-lg-4" key={m.id}>
              <MachineCard machine={m} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}