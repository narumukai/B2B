export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container d-flex flex-column flex-md-row justify-content-between gap-2">
        <span>Injection Hub - used and refurbished injection moulding machines</span>
        <span>&copy; {new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}
