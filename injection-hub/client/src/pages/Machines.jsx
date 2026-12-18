import { useEffect, useState } from "react";
import { getMachines } from "../services/api.js";
import MachineCard from "../components/MachineCard.jsx";

export default function Machines() {
  const [machines, setMachines] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getMachines().then(setMachines).catch(e => setError(e.message));
  }, []);

  return (
    <section className="page-section">
      <div className="container">
        <h2 className="mb-4">Selling machines</h2>
        {error && <div className="alert alert-danger">{error}</div>}
        <div className="row g-3">
          {machines.map(m => (
            <div className="col-12 col-sm-6 col-lg-4" key={m.id}>
              <MachineCard machine={m} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
