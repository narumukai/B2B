import "../styles/footer.css";

// Paste your own page links here. Delete any line you don't need.
const socialLinks = [
  {
    name: "Facebook",
    url: "https://facebook.com/",
    color: "#1877f2",
    icon: <path fill="currentColor" d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.6V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.3H7.6V13h2.7v8z" />,
  },
  {
    name: "Instagram",
    url: "https://instagram.com/",
    color: "#d62976",
    icon: (
      <g fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="4" y="4" width="16" height="16" rx="5" />
        <circle cx="12" cy="12" r="3.6" />
        <circle cx="16.7" cy="7.3" r="0.6" />
      </g>
    ),
  },
  {
    name: "LinkedIn",
    url: "https://linkedin.com/",
    color: "#0a66c2",
    icon: <path fill="currentColor" d="M4.5 9h3.2v10.5H4.5zM6.1 4a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zM10 9h3v1.5c.5-.9 1.6-1.8 3.3-1.8 3.3 0 3.9 2.1 3.9 4.9v5.9H17v-5.2c0-1.3 0-2.8-1.8-2.8s-2 1.3-2 2.7v5.3H10z" />,
  },
  {
    name: "YouTube",
    url: "https://youtube.com/",
    color: "#ff0000",
    icon: <path fill="currentColor" d="M9 7l8 5-8 5z" />,
  },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-main">
          <div className="footer-about">
            <h2 className="footer-brand">Injection Hub</h2>
            <p>
              Injection Hub is a B2B portal for used injection moulding machines. We import, refurbish and sell machines, and we help buyers across India find the right machine and sellers reach those buyers.
            </p>
          </div>

          <div>
            <h3 className="footer-follow">Follow us on</h3>
            <ul className="footer-social">
              {socialLinks.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.name}
                    style={{ background: s.color }}
                  >
                    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                      {s.icon}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <a href="#terms">Terms and Conditions</a>
          <a href="#privacy">Privacy Policy</a>
          <span>© {new Date().getFullYear()} Injection Hub</span>
        </div>
      </div>
    </footer>
  );
}