import { useEffect, useMemo, useState } from "react";
import { parseSpecs } from "../utils/parseSpecs.js";
import { submitMachine } from "../services/api.js";
import "../styles/sell.css";
import HelpVideoLink from "../components/HelpVideoLink";
import PinLocation, { EMPTY_LOCATION } from "../components/PinLocation";

const MAX_PHOTO_MB = 5;
const MAX_VIDEO_MB = 50;

const FIELDS = [
  { name: "brand", label: "Brand", type: "text", required: true },
  { name: "model", label: "Model", type: "text" },
  { name: "tonnage", label: "Tonnage", type: "number", required: true },
];

const VIDEO_FIELDS = [
  { name: "injection", label: "Injection unit video" },
  { name: "hydraulic", label: "Hydraulic unit video" },
  { name: "clamping", label: "Clamping unit video" },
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

const EMPTY_PAN_DETAILS = { panName: "", panDob: "", panConsent: false };

// seller type-க்கு ஏற்ற format இருந்தால் { gstNumber } அல்லது { panNumber }, இல்லையென்றால் null
const readSellerId = (sellerType, id) => {
  if (sellerType !== "individual" && GST_PATTERN.test(id)) return { gstNumber: id };
  if (sellerType !== "company" && PAN_PATTERN.test(id)) return { panNumber: id };
  return null;
};

const capitalize = (s) => (s ? String(s).charAt(0).toUpperCase() + String(s).slice(1) : s);

const Star = () => <span className="text-danger"> *</span>;

export default function SellMachine() {
  const [text, setText] = useState("");
  const [edits, setEdits] = useState({}); // seller type செய்த values
  const [location, setLocation] = useState(EMPTY_LOCATION);
  const [sellerType, setSellerType] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [panDetails, setPanDetails] = useState(EMPTY_PAN_DETAILS);
  const [photos, setPhotos] = useState([]);
  const [videos, setVideos] = useState({});
  const [inputKey, setInputKey] = useState(0);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const parsed = useMemo(() => parseSpecs(text), [text]);
  const rows = Object.entries(parsed.specs);
  const seller = SELLER_TYPES[sellerType];

  const previews = useMemo(() => photos.map((f) => URL.createObjectURL(f)), [photos]);
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  // Individual owner, அல்லது PAN கொடுக்கும் broker
  const needsPan =
    sellerType === "individual" || (sellerType === "broker" && PAN_PATTERN.test(sellerId));
  const BRANDS = ["Dongshin", "Donshin", "Haitian", "Toshiba", "L&T", "Ferromatik", "Windsor", "JSW", "Engel", "Arburg"];
  const textBrand =
    BRANDS.find((b) => text.toLowerCase().includes(b.toLowerCase())) ?? "";
  const textTonnage =
    text.match(/\b(\d{2,4})\s*(?:T|Tons?|Tonnes?)\b/i)?.[1] ?? "";

  const values = {
    brand: edits.brand ?? (capitalize(parsed.brand) || textBrand),
    model: edits.model ?? parsed.model,
    tonnage: edits.tonnage ?? (parsed.tonnage || textTonnage),
  };

  const setField = (name, value) => setEdits((prev) => ({ ...prev, [name]: value }));
  const setPanField = (name, value) => setPanDetails((prev) => ({ ...prev, [name]: value }));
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
    if (location.pincode.length !== 6 || !location.city.trim() || !location.state)
      return fail("Please enter the machine location (PIN code)");
    if (!seller) return fail("Please choose Company, Individual owner or Broker");
    const idFields = readSellerId(sellerType, sellerId);
    if (!idFields) return fail(seller.error);
    if (needsPan) {
      if (!panDetails.panName.trim()) return fail("Please enter the name as per PAN");
      if (!panDetails.panDob) return fail("Please enter the date of birth as per PAN");
      if (!panDetails.panConsent) return fail("Please give consent to verify your PAN");
    }
    if (photos.length === 0) return fail("Please upload at least 1 photo");
    if (VIDEO_FIELDS.some((v) => !videos[v.name])) return fail("Please upload all 3 unit videos");
    setProgress(0);
    setLoading(true);
    try {
      await submitMachine({
        title: parsed.title,
        specs: parsed.specs,
        ...values,
        ...location,
        sellerType,
        ...idFields,
        ...(needsPan && { ...panDetails, panName: panDetails.panName.trim() }),
        photos,
        videos: VIDEO_FIELDS.map((v) => videos[v.name]),
      }, setProgress);

      setMsg({
        type: "success",
        text: "Machine submitted! Visible on the list once verified by an admin.",
      });
      setText("");
      setEdits({});
      setLocation(EMPTY_LOCATION);
      setSellerType("");
      setSellerId("");
      setPanDetails(EMPTY_PAN_DETAILS);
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
    <div className="container py-4 sell">
      <h2 className="mb-2">Sell your machine</h2>
      <p className="text-muted mb-4">
        Add your machine details, photos and videos. Your listing goes live after our review.
      </p>
      <HelpVideoLink />

      <section className="sell-card">
        <h3>1. Machine details</h3>
        <label className="form-label fw-bold" htmlFor="specs">Machine specs<Star /></label>
        <textarea
          id="specs"
          className="form-control mb-3"
          rows={10}
          placeholder="Paste specs, one per line. e.g. Clamping Force: 170 Ton"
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
                <label className="form-label" htmlFor={f.name}>
                  {f.label}{f.required && <Star />}
                </label>
                <input
                  id={f.name}
                  type={f.type}
                  className="form-control"
                  value={values[f.name]}
                  onChange={(e) => setField(f.name, e.target.value)}
                />
              </div>
            ))}
          </div>
        )}

        <PinLocation value={location} onChange={setLocation} />

        {rows.length > 0 && (
          <>
            <h5 className="mt-3">{parsed.title}</h5>
            <dl className="sell-specs">
              {rows.map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </section>

      <section className="sell-card">
        <h3>2. You are<Star /></h3>
        <div className="sell-types">
          {Object.entries(SELLER_TYPES).map(([type, option]) => (
            <label key={type} className={sellerType === type ? "on" : ""}>
              <input
                type="radio"
                className="visually-hidden"
                name="sellerType"
                checked={sellerType === type}
                onChange={() => {
                  setSellerType(type);
                  setSellerId("");
                  setPanDetails(EMPTY_PAN_DETAILS);
                }}
              />
              {option.label}
            </label>
          ))}
        </div>

        {seller && (
          <div className="row mt-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="seller-id">{seller.idLabel}<Star /></label>
              <input
                type="text"
                id="seller-id"
                className="form-control"
                placeholder={seller.placeholder}
                value={sellerId}
                onChange={(e) => {
                  setSellerId(
                    e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, seller.maxLength)
                  );
                  // PAN மாறினால் consent மீண்டும் வேண்டும்
                  setPanField("panConsent", false);
                }}
              />
              <small className="text-muted">Only the admin sees this. Buyers do not.</small>
            </div>
          </div>
        )}

        {needsPan && (
          <div className="row mt-3">
            <div className="col-md-6 mb-2">
              <label className="form-label" htmlFor="pan-name">Name as per PAN<Star /></label>
              <input
                type="text"
                id="pan-name"
                className="form-control"
                value={panDetails.panName}
                onChange={(e) => setPanField("panName", e.target.value)}
              />
            </div>
            <div className="col-md-6 mb-2">
              <label className="form-label" htmlFor="pan-dob">
                Date of birth / incorporation (as per PAN)<Star />
              </label>
              <input
                type="date"
                id="pan-dob"
                className="form-control"
                max={new Date().toISOString().slice(0, 10)}
                value={panDetails.panDob}
                onChange={(e) => setPanField("panDob", e.target.value)}
              />
            </div>
            <div className="col-12">
              <div className="form-check">
                <input
                  type="checkbox"
                  id="pan-consent"
                  className="form-check-input"
                  checked={panDetails.panConsent}
                  onChange={(e) => setPanField("panConsent", e.target.checked)}
                />
                <label className="form-check-label" htmlFor="pan-consent">
                  I agree to my PAN details being used to verify me as a seller.<Star />
                </label>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="sell-card">
        <h3>3. Photos and videos<Star /></h3>
        <label className="sell-drop mb-2">
          <input
            key={`p-${inputKey}`}
            type="file"
            className="visually-hidden"
            accept="image/*"
            multiple
            onChange={(e) => setPhotos(pickFiles(e, MAX_PHOTO_MB).slice(0, 5))}
          />
          <strong>{photos.length ? `${photos.length} photo(s) selected. Tap to change` : "Add photos"}</strong>
          <span>Up to 5 photos, {MAX_PHOTO_MB} MB each</span>
        </label>
        <div className="sell-thumbs">
          {previews.map((url, i) => (
            <img key={url} src={url} alt={`Selected photo ${i + 1}`} />
          ))}
        </div>

        <div className="sell-videos">
          {VIDEO_FIELDS.map((v) => (
            <label className={`sell-drop ${videos[v.name] ? "done" : ""}`} key={`${v.name}-${inputKey}`}>
              <input
                type="file"
                className="visually-hidden"
                accept="video/*"
                onChange={(e) => {
                  const file = pickFiles(e, MAX_VIDEO_MB)[0];
                  setVideos((prev) => ({ ...prev, [v.name]: file }));
                }}
              />
              <strong>{v.label}</strong>
              <span>{videos[v.name] ? `✓ ${videos[v.name].name}` : `Tap to add, max ${MAX_VIDEO_MB} MB`}</span>
            </label>
          ))}
        </div>
      </section>

      {msg.text && (
        <div className={`alert alert-${msg.type}`} role="alert">{msg.text}</div>
      )}

      {loading && (
        <div className="progress mb-3">
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>
      )}

      <button className="btn sell-submit" onClick={handleSubmit} disabled={loading}>
        {loading ? (progress < 100 ? `Uploading... ${progress}%` : "Processing...") : "Submit machine"}
      </button>
    </div>
  );
}