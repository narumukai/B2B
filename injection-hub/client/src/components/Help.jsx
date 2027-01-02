import { useState } from "react";
import { FILE_BASE } from "../services/api.js";

const WHATSAPP = import.meta.env.VITE_SUPPORT_WHATSAPP;

export default function Help() {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");

  const send = async (e) => {
    e.preventDefault();
    const form = e.target;
    const res = await fetch(`${FILE_BASE}/api/problems`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    }).catch(() => null);
    setNote(res?.ok ? "Sent. We will contact you." : "Not sent. Please try again.");
    if (res?.ok) form.reset();
  };

  return (
    <div className="position-fixed bottom-0 end-0 m-3 d-flex flex-column align-items-end" style={{ zIndex: 1050 }}>
      {open && (
        <form onSubmit={send} className="card card-body shadow mb-2 gap-2" style={{ width: 280 }}>
          <input name="name" className="form-control" placeholder="Your name" required />
          <input name="phone" className="form-control" placeholder="Mobile number" pattern="[6-9][0-9]{9}" required />
          <textarea name="message" className="form-control" placeholder="What is the problem?" required />
          <button className="btn btn-warning">Send</button>
          {WHATSAPP && <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">Chat on WhatsApp</a>}
          {note && <small>{note}</small>}
        </form>
      )}
      <button type="button" aria-label="Help" aria-expanded={open}
        className="btn btn-warning rounded-circle shadow d-flex flex-column align-items-center justify-content-center p-0"
        style={{ width: 64, height: 64, lineHeight: 1 }}
        onClick={() => setOpen(!open)}>
        <span className="fs-4" aria-hidden="true">🎧</span>
        <span className="fw-bold" style={{ fontSize: 12 }}>Help</span>
      </button>
    </div>
  );
}