import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getApprovedMachines } from "../services/api.js";
import MachineCard from "../components/MachineCard.jsx";

const allMachines = { q: "", brand: "", minTon: "", maxTon: "" };

export default function MachineDetail() {
  const { slug } = useParams();
  const id = slug.split("-").pop(); // URL-ன் கடைசி பகுதி தான் id
  const [machine, setMachine] = useState(null);
  const [status, setStatus] = useState("Loading...");

  useEffect(() => {
    setMachine(null);
    setStatus("Loading...");
    getApprovedMachines(allMachines)
      .then((list) => {
        const found = list.find((m) => String(m.id) === id);
        setMachine(found || null);
        setStatus(found ? "" : "This machine is no longer available.");
      })
      .catch((e) => setStatus(e.message));
  }, [id]);

  useEffect(() => {
    if (!machine) return;
    const meta = document.querySelector('meta[name="description"]');
    const oldTitle = document.title;
    const oldDescription = meta?.content;
    const name = machine.title || `${machine.brand} ${machine.tonnage} Ton`;
    document.title = `Used ${name} Injection Moulding Machine | Injection Hub`;
    if (meta) {
      meta.content = `Used ${name} injection moulding machine for sale. View specs, photos and running videos, and contact the seller.`;
    }
    return () => {
      document.title = oldTitle;
      if (meta) meta.content = oldDescription;
    };
  }, [machine]);

  return (
    <div className="container py-4" style={{ maxWidth: 720 }}>
      <Link to="/machines">← All machines</Link>
      {machine ? (
        <>
          <h1 className="h2 my-3">Used {machine.title || `${machine.brand} ${machine.tonnage} Ton`} for sale</h1>
          <MachineCard key={machine.id} machine={machine} />
        </>
      ) : (
        <p className="text-muted mt-3">{status}</p>
      )}
    </div>
  );
}