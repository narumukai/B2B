import { NavLink, Link, useLocation } from "react-router-dom";

const links = [
  { to: "/", label: "Home" },
  { to: "/machines", label: "Machines" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
];

export default function Navbar() {
  const { pathname } = useLocation();

  return (
    <nav className="navbar navbar-expand-lg site-nav sticky-top">
      <div className="container">
        <Link className="navbar-brand brand-mark" to="/">Injection Hub</Link>

        {pathname !== "/" && pathname !== "/sell" && (
          <Link className="btn nav-sell ms-auto ms-lg-3 order-lg-3" to="/sell">
            Sell<span className="d-none d-sm-inline"> your machine</span>
          </Link>
        )}

        <button className={`navbar-toggler ${pathname === "/" || pathname === "/sell" ? "ms-auto" : "ms-2"}`} type="button"
          data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav"
          aria-expanded="false" aria-label="Toggle menu">
          <span className="navbar-toggler-icon" />
        </button>

        {/* key: பேஜ் மாறினதும் mobile menu மூடிக்கும் */}
        <div key={pathname} className="collapse navbar-collapse order-lg-2" id="mainNav">
          <ul className="navbar-nav ms-auto">
            {links.map((l) => (
              <li className="nav-item" key={l.to}>
                <NavLink end={l.to === "/"} className="nav-link" to={l.to}>
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}