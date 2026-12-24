import { useMemo, useState } from "react";
import { parseSpecs } from "../utils/parseSpecs.js";
import { submitMachine } from "../services/api.js";

const MAX_PHOTO_MB = 5;
const MAX_VIDEO_MB = 50;

const FIELDS = [
  { name: "brand", label: "Brand", type: "text", required: true },
  { name: "model", label: "Model", type: "text" },
  { name: "tonnage", label: "Tonnage", type: "number", required: true },
];

const VIDEO_FIELDS = [
  { name: "injection", label: "1. Injection unit video" },
  { name: "hydraulic", label: "2. Hydraulic unit video" },
  { name: "clamping", label: "3. Clamping unit video" },
];

const GST_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN_PATTERN = /^[A-Z]{5}\d{4}[A-Z]$/;

const SELLER_TYPES = {
  company: {
    label: "Company",
    idLabel: "GST number",
    placeholder: "15 characters",
    maxLength: 15,
    error: "Enter a valid 15-character GST number",
  },
  individual: {
    label: "Individual owner",
    idLabel: "PAN",
    placeholder: "ABCDE1234F",
    maxLength: 10,
    error: "Enter a valid PAN (example: ABCDE1234F)",
  },
  broker: {
    label: "Broker",
    idLabel: "GST number or PAN",
    placeholder: "GST if you have one, otherwise PAN",
    maxLength: 15,
    error: "Enter a valid GST number or PAN",
  },
};

// seller type-க்கு ஏற்ற format இருந்தால் { gstNumber } அல்லது { panNumber }, இல்லையென்றால் null
const readSellerId = (sellerType, id) => {
  if (sellerType !== "individual" && GST_PATTERN.test(id)) return { gstNumber: id };
  if (sellerType !== "company" && PAN_PATTERN.test(id)) return { panNumber: id };
  return null;
};

const Star = () => <span className="text-danger"> *</span>;

export default function SellMachine() {
  const [text, setText] = useState("");
  const [edits, setEdits] = useState({}); // seller type செய்த values
  const [sellerType, setSellerType] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [photos, setPhotos] = useState([]);
  const [videos, setVideos] = useState({});
  const [inputKey, setInputKey] = useState(0);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const parsed = useMemo(() => parseSpecs(text), [text]);
  const rows = Object.entries(parsed.specs);
  const seller = SELLER_TYPES[sellerType];

  const values = {
    brand: edits.brand ?? parsed.brand,
    model: edits.model ?? parsed.model,
    tonnage: edits.tonnage ?? parsed.tonnage,
  };

  const setField = (name, value) => setEdits((prev) => ({ ...prev, [name]: value }));
  const fail = (message) => setMsg({ type: "danger", text: message });

  const pickFiles = (e, maxMB) => {
    const files = [...e.target.files];
    if (files.some((f) => f.size > maxMB * 1024 * 1024)) {
      e.target.value = "";
      fail(`Each file must be ${maxMB} MB or smaller`);
      return [];
    }
    setMsg({ type: "", text: "" });
    return files;
  };

  const handleSubmit = async () => {
    setMsg({ type: "", text: "" });
    if (rows.length < 3) return fail("At least 3 spec lines are required (in Key: Value format)");
    if (!String(values.brand).trim() || !(Number(values.tonnage) > 0))
      return fail("Please enter Brand and Tonnage");
    if (!seller) return fail("Please choose Company, Individual owner or Broker");
    const idFields = readSellerId(sellerType, sellerId);
    if (!idFields) return fail(seller.error);
    if (photos.length === 0) return fail("Please upload at least 1 photo");
    if (VIDEO_FIELDS.some((v) => !videos[v.name])) return fail("Please upload all 3 unit videos");
    setProgress(0);
    setLoading(true);
    try {
      await submitMachine({
        title: parsed.title,
        specs: parsed.specs,
        ...values,
        sellerType,
        ...idFields,
        photos,
        videos: VIDEO_FIELDS.map((v) => videos[v.name]),
      }, setProgress);

      setMsg({
        type: "success",
        text: "Machine submitted! Visible on the list once verified by an admin.",
      });
      setText("");
      setEdits({});
      setSellerType("");
      setSellerId("");
      setPhotos([]);
      setVideos({});
      setInputKey((k) => k + 1);
    } catch (e) {
      fail(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      <h2 className="mb-3">Sell your machine</h2>
      <p className="text-muted">
        Paste your machine details below. We'll fill in the brand and tonnage for you.
      </p>

      <label className="form-label fw-bold">Machine specs<Star /></label>
      <textarea
        className="form-control mb-3"
        rows={10}
        placeholder="Paste your machine specs here..."
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (!e.target.value) setEdits({});
        }}
      />

      {text && (
        <div className="row">
          {FIELDS.map((f) => (
            <div className="col-md-4 mb-3" key={f.name}>
              <label className="form-label">{f.label}{f.required && <Star />}</label>
              <input
                type={f.type}
                className="form-control"
                value={values[f.name]}
                onChange={(e) => setField(f.name, e.target.value)}
              />
            </div>
          ))}
        </div>
      )}

      {rows.length > 0 && (
        <div className="table-responsive mb-3">
          <h5>{parsed.title}</h5>
          <table className="table table-bordered">
            <tbody>
              {rows.map(([key, value]) => (
                <tr key={key}>
                  <th style={{ width: "35%" }}>{key}</th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mb-4">
        <label className="form-label fw-bold d-block">You are<Star /></label>
        {Object.entries(SELLER_TYPES).map(([type, option]) => (
          <div className="form-check form-check-inline" key={type}>
            <input
              type="radio"
              className="form-check-input"
              id={`seller-${type}`}
              name="sellerType"
              checked={sellerType === type}
              onChange={() => {
                setSellerType(type);
                setSellerId("");
              }}
            />
            <label className="form-check-label" htmlFor={`seller-${type}`}>{option.label}</label>
          </div>
        ))}

        {seller && (
          <div className="row mt-2">
            <div className="col-md-6">
              <label className="form-label" htmlFor="seller-id">{seller.idLabel}<Star /></label>
              <input
                type="text"
                id="seller-id"
                className="form-control"
                placeholder={seller.placeholder}
                value={sellerId}
                onChange={(e) =>
                  setSellerId(
                    e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, seller.maxLength)
                  )
                }
              />
              <small className="text-muted">Only the admin sees this. Buyers do not.</small>
            </div>
          </div>
        )}
      </div>

      <div className="mb-4">
        <label className="form-label fw-bold">Photos (max 5)<Star /></label>
        <input
          key={`p-${inputKey}`}
          type="file"
          className="form-control"
          accept="image/*"
          multiple
          onChange={(e) => setPhotos(pickFiles(e, MAX_PHOTO_MB).slice(0, 5))}
        />
        <small className="text-muted">Max {MAX_PHOTO_MB} MB per photo</small>
      </div>

      <div className="mb-3">
        <label className="form-label fw-bold d-block">Unit-wise running videos<Star /></label>
        {VIDEO_FIELDS.map((v) => (
          <div className="mb-2" key={`${v.name}-${inputKey}`}>
            <label className="form-label">{v.label}</label>
            <input
              type="file"
              className="form-control"
              accept="video/*"
              onChange={(e) => {
                const file = pickFiles(e, MAX_VIDEO_MB)[0];
                setVideos((prev) => ({ ...prev, [v.name]: file }));
              }}
            />
            <small className="text-muted">Max {MAX_VIDEO_MB} MB</small>
          </div>
        ))}
      </div>

      {msg.text && (
        <div className={`alert alert-${msg.type}`} role="alert">{msg.text}</div>
      )}

      <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? (progress < 100 ? `Uploading... ${progress}%` : "Processing...") : "Submit machine"}
      </button>
    </div>
  );
}