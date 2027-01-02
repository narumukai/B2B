import { useEffect, useState } from "react";
import { FILE_BASE } from "../services/api.js";

export default function Problems({ adminKey }) {
  const [list, setList] = useState([]);
  const call = (path = "", method = "GET") =>
    fetch(`${FILE_BASE}/api/problems${path}`, { method, headers: { "x-admin-key": adminKey } });

  useEffect(() => {
    call().then((r) => (r.ok ? r.json() : [])).then(setList);
  }, []);

  const solve = async (id) => {
    if ((await call(`/${id}`, "DELETE")).ok) setList(list.filter((p) => p.id !== id));
  };

  return (
    <div className="mb-4">
      <h5>Problems ({list.length})</h5>
      {list.map((p) => (
        <div className="alert alert-warning" key={p.id}>
          <strong>{p.name}, {p.phone}</strong> ({new Date(p.id).toLocaleString("en-IN")})
          <p className="my-1">{p.message}</p>
          <a className="btn btn-sm btn-success me-2" href={`https://web.whatsapp.com/send?phone=91${p.phone}&text=${encodeURIComponent("Your problem on Injection Hub is solved. Please check.")}`} target="_blank" rel="noreferrer">WhatsApp</a>
          <button className="btn btn-sm btn-outline-dark" onClick={() => solve(p.id)}>Solved</button>
        </div>
      ))}
    </div>
  );
}