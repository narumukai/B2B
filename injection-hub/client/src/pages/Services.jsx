const services = [
  { title: "Machine buying", text: "We buy used injection moulding machines." },
  { title: "Refurbishing", text: "Overhaul of hydraulics, barrel, screw and controller." },
  { title: "Sales", text: "Inspected machines listed with clear specifications." }
];

export default function Services() {
  return (
    <section className="page-section">
      <div className="container">
        <h2 className="mb-4">Services</h2>
        <div className="row g-3">
          {services.map(s => (
            <div className="col-12 col-md-4" key={s.title}>
              <div className="machine-card p-3">
                <h5>{s.title}</h5>
                <p className="spec mb-0">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
