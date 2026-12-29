import { useEffect, useState } from "react";

export const EMPTY_LOCATION = { pincode: "", city: "", state: "" };

export const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim",
  "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

export default function PinLocation({ value, onChange }) {
  const [status, setStatus] = useState(""); // "", loading, found, manual
  const { pincode, city, state } = value;

  useEffect(() => {
    if (!/^[1-9]\d{5}$/.test(pincode)) {
      setStatus("");
      return;
    }
    let cancelled = false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    setStatus("loading");

    fetch(`https://api.postalpincode.in/pincode/${pincode}`, { signal: controller.signal })
      .then((res) => res.json())
      .then(([data]) => {
        const office = data?.PostOffice?.[0];
        if (!office) throw new Error("Not found");
        if (cancelled) return;
        onChange({ pincode, city: office.District, state: office.State });
        setStatus("found");
      })
      .catch(() => !cancelled && setStatus("manual"))
      .finally(() => clearTimeout(timer));

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [pincode, onChange]);

  return (
    <div className="border-top pt-3 mt-2">
      <h5>Where is the machine?</h5>
      <div className="row">
        <div className="col-md-3 mb-2">
          <label className="form-label" htmlFor="pincode">PIN code<span className="text-danger"> *</span></label>
          <input
            id="pincode"
            className="form-control"
            inputMode="numeric"
            value={pincode}
            onChange={(e) =>
              onChange({ pincode: e.target.value.replace(/\D/g, "").slice(0, 6), city: "", state: "" })
            }
          />
        </div>

        {status === "manual" && (
          <>
            <div className="col-md-4 mb-2">
              <label className="form-label" htmlFor="city">City<span className="text-danger"> *</span></label>
              <input
                id="city"
                className="form-control"
                value={city}
                onChange={(e) => onChange({ ...value, city: e.target.value })}
              />
            </div>
            <div className="col-md-5 mb-2">
              <label className="form-label" htmlFor="state">State<span className="text-danger"> *</span></label>
              <select
                id="state"
                className="form-select"
                value={state}
                onChange={(e) => onChange({ ...value, state: e.target.value })}
              >
                <option value="">Select state</option>
                {STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </>
        )}
      </div>

      {status === "loading" && <small className="text-muted">Finding location...</small>}
      {status === "found" && <div className="text-success">✓ {city}, {state}</div>}
      {status !== "manual" && (
        <button type="button" className="btn btn-link p-0" onClick={() => setStatus("manual")}>
          Enter manually
        </button>
      )}
    </div>
  );
}