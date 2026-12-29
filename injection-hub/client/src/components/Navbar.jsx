import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";

const links = [
  { to: "/machines", label: "Machines" },
  { to: "/about", label: "About" },
];

// LOGIN_PATH: App.jsx-ல் PhoneVerify route-ன் path
const AUTH_KEY = "authToken";
const LOGIN_PATH = "/verify";

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const loggedIn = !!localStorage.getItem(AUTH_KEY);
  const showSell = pathname !== "/" && pathname !== "/sell";
  const authClass = `btn btn-outline-dark btn-sm order-lg-3 ${showSell ? "ms-2" : "ms-auto ms-lg-3"}`;

  const logout = () => {
    localStorage.removeItem(AUTH_KEY);
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg site-nav sticky-top">
      <div className="container">
        <Link className="navbar-brand brand-mark" to="/">Injection Hub</Link>

        {showSell && (
          <Link className="btn nav-sell ms-auto ms-lg-3 order-lg-3" to="/sell">
            Sell<span className="d-none d-sm-inline"> your machine</span>
          </Link>
        )}

        {loggedIn && (
          <button type="button" className={authClass} onClick={logout}>Logout</button>
        )}

        <button className="navbar-toggler ms-2" type="button"
          data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav"
          aria-expanded="false" aria-label="Toggle menu">
          <span className="navbar-toggler-icon" />
        </button>

        {/* key: பேஜ் மாறினதும் mobile menu மூடிக்கும் */}
        <div key={pathname} className="collapse navbar-collapse order-lg-2" id="mainNav">
          <ul className="navbar-nav ms-lg-4 me-auto">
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