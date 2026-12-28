import { useState } from "react";

export default function LiteYouTube({ id, title }) {
  const [play, setPlay] = useState(false);
  const box = { width: "100%", aspectRatio: "16 / 9", border: 0 };

  if (play) {
    return (
      <iframe
        style={box}
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlay(true)}
      aria-label={`Play ${title}`}
      style={{ ...box, position: "relative", padding: 0, cursor: "pointer" }}
    >
      <img
        src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt={title}
        loading="lazy"
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <span style={{
        position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%, -50%)", fontSize: 40, color: "#fff",
        background: "rgba(0,0,0,.65)", borderRadius: 12, padding: "4px 20px"
      }}>▶</span>
    </button>
  );
}