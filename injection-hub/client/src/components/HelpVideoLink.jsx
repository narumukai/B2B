const VIDEO_URL = "https://youtu.be/HMzbKOLMjK4?si=ek1YQhMXCNF55Hbx";

export default function HelpVideoLink() {
  return (
    <p style={{ padding: "12px 16px", border: "1px solid #0f5c55", borderRadius: 6 }}>
      ▶{" "}
      <a href={VIDEO_URL} target="_blank" rel="noopener noreferrer"
         style={{ color: "#0f5c55", fontWeight: 600 }}>
        How to fill this form (watch video)
      </a>
    </p>
  );
}