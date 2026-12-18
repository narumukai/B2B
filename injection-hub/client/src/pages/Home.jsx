import { Link } from "react-router-dom";

export default function Home() {
  return (
    <section className="hero">
      <div className="container">
        <h1>Used injection moulding machines, checked and ready to run</h1>
        <p className="mb-4">Browse refurbished machines by brand, tonnage and location.</p>
        <Link to="/machines" className="btn btn-mould btn-lg">View machines</Link>
      </div>
    </section>
  );
}
