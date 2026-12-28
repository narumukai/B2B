import { Link } from "react-router-dom";
import "../styles/about.css";

export default function About() {
  return (
    <main className="about">
      <h1>About Us</h1>
      <p className="about-lead">
        Injection Hub is a B2B portal dedicated to used injection moulding
        machines. We bring buyers and sellers across India together on one
        business platform.
      </p>
      <p>
        Sellers can list their machines with specifications, photos and videos.
        Buyers can search by brand, model and tonnage, compare the details and
        contact sellers directly. Every listing is reviewed before it is
        published.
      </p>

      <div className="about-grid">
        <section>
          <h2>For Buyers</h2>
          <p>
            Find the right used machine by brand and tonnage, check its details
            and videos, and connect with the seller.
          </p>
          <Link to="/machines">Browse machines</Link>
        </section>
        <section>
          <h2>For Sellers</h2>
          <p>
            List your machine in a few simple steps and reach buyers across
            India.
          </p>
          <Link to="/sell">Sell your machine</Link>
        </section>
      </div>
    </main>
  );
}