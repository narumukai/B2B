import { Link } from "react-router-dom";

export default function Home() {
  return (
    <section className="hero">
      <div className="container">
        <h1>Used injection moulding machines, checked and ready to run</h1>
        <p className="mb-4">Browse refurbished machines by brand, tonnage and location.</p>
        <Link to="/machines" className="btn btn-mould btn-lg me-2">View machines</Link>
        <Link to="/sell" className="btn btn-outline-light btn-lg">Sell your machine</Link>
      </div>
    </section>
  );
}