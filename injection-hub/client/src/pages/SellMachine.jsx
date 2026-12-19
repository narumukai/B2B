import { useMemo, useState } from "react";
import { parseSpecs } from "../utils/parseSpecs.js";
import { submitMachine } from "../services/api.js";

export default function SellMachine() {
  const [text, setText] = useState("");
  const [photos, setPhotos] = useState([]);
  const [videos, setVideos] = useState([]);
  const [inputKey, setInputKey] = useState(0); // file inputs-ஐ reset செய்ய
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const parsed = useMemo(() => parseSpecs(text), [text]);
  const rows = Object.entries(parsed.specs);

  const handleSubmit = async () => {
    setMsg({ type: "", text: "" });
    if (rows.length < 3) {
      return setMsg({
        type: "danger",
        text: "At least 3 spec lines are required (in Key: Value format)",
      });
    }
    setLoading(true);
    try {
      await submitMachine({
        title: parsed.title,
        specs: parsed.specs,
        photos,
        videos,
      });
      setMsg({
        type: "success",
        text: "Machine submitted! Visible on the list once verified by an admin.",
      });
      setText("");
      setPhotos([]);
      setVideos([]);
      setInputKey((k) => k + 1);
    } catch (e) {
      setMsg({ type: "danger", text: e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      <h2 className="mb-3">Sell your machine</h2>
      <p className="text-muted">
        Copy and paste your machine's specs as they are (in Key: Value format).
      </p>

      {msg.text && (
        <div className={`alert alert-${msg.type}`} role="alert">
          {msg.text}
        </div>
      )}

      <textarea
        className="form-control mb-3"
        rows={10}
        placeholder="Paste your machine specs here..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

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

      <div className="mb-3">
        <label className="form-label">Photos</label>
        <input
          key={`p-${inputKey}`}
          type="file"
          className="form-control"
          accept="image/*"
          multiple
          onChange={(e) => setPhotos([...e.target.files])}
        />
      </div>

      <div className="mb-3">
        <label className="form-label">Running videos (max 3)</label>
        <input
          key={`v-${inputKey}`}
          type="file"
          className="form-control"
          accept="video/*"
          multiple
          onChange={(e) => setVideos([...e.target.files].slice(0, 3))}
        />
      </div>

      <button
        className="btn btn-primary"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? "Submitting..." : "Submit machine"}
      </button>
    </div>
  );
}