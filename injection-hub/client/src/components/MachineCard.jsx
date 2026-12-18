export default function MachineCard({ machine }) {
  const { brand, model, tonnage, year, condition, location, price } = machine;
  return (
    <div className="machine-card p-3">
      <div className="machine-tag mb-2">{condition}</div>
      <h5 className="mb-1">{brand} {model}</h5>
      <p className="spec mb-2">{tonnage} ton | {year} | {location}</p>
      <p className="fw-bold mb-3">Rs. {price.toLocaleString("en-IN")}</p>
      <button className="btn btn-mould btn-sm">Enquire</button>
    </div>
  );
}
