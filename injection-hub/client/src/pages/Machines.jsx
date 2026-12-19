import { useEffect, useState } from "react";
import { getApprovedMachines } from "../services/api.js";
import MachineCard from "../components/MachineCard.jsx";

const emptyFilters = { q: "", brand: "", minTon: "", maxTon: "" };

export default function Machines() {
  const [filters, setFilters] = useState(emptyFilters);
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

  useEffect(() => { load(emptyFilters); }, []);

  const change = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const handleSearch = (e) => {
    e.preventDefault();
    load(filters);
  };

  const handleClear = () => {
    setFilters(emptyFilters);
    load(emptyFilters);
  };

  return (
    <section className="page-section">
      <div className="container">
        <h2 className="mb-3">Selling machines</h2>

        <form className="card card-body shadow-sm mb-4" onSubmit={handleSearch}>
          <div className="row g-2">
            <div className="col-12 col-md-4">
              <input className="form-control" name="q" value={filters.q} onChange={change}
                placeholder="Machine name (e.g. Haitian)" />
            </div>
            <div className="col-6 col-md-2">
              <input className="form-control" name="brand" value={filters.brand} onChange={change}
                placeholder="Brand" />
            </div>
            <div className="col-3 col-md-2">
              <input className="form-control" type="number" name="minTon" value={filters.minTon}
                onChange={change} placeholder="Min Ton" />
            </div>
            <div className="col-3 col-md-2">
              <input className="form-control" type="number" name="maxTon" value={filters.maxTon}
                onChange={change} placeholder="Max Ton" />
            </div>
            <div className="col-12 col-md-2 d-flex gap-2">
              <button className="btn btn-primary flex-fill">Search</button>
              <button type="button" className="btn btn-outline-secondary" onClick={handleClear}>Clear</button>
            </div>
          </div>
        </form>

        {error && <div className="alert alert-danger">{error}</div>}
        {loading && <p className="text-muted">Loading...</p>}
        {!loading && !error && machines.length === 0 && (
          <p className="text-muted">பொருந்தும் மிஷின்கள் இல்லை.</p>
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