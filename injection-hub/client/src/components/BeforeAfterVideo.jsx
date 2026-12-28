import { useRef } from "react";
import "../styles/video.css";

// One block = one card. Copy a block to add another video.
const VIDEOS = [
  {
    title: "Dongshin Vertical 60 MC",
    text: "Used injection moulding machine for sale",
    url: "https://youtu.be/2L0FBYjXDQI",
  },
];

function getVideoId(url) {
  const match = url.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/);
  return match ? match[1] : null;
}

export default function BeforeAfterVideo() {
  const rowRef = useRef(null);

  const slide = (direction) => {
    const row = rowRef.current;
    const card = row.firstElementChild;
    row.scrollBy({ left: direction * (card.offsetWidth + 20), behavior: "smooth" });
  };

  return (
    <section className="video-section">
      <div className="container">
        <h2>Watch our machines</h2>
        <p className="video-intro">A closer look at the used machines we have for sale.</p>

        <div className="video-row" ref={rowRef}>
          {VIDEOS.map((v) => (
            <article className="video-card" key={v.url}>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
              <div className="video-frame">
                <iframe
                  src={`https://www.youtube.com/embed/${getVideoId(v.url)}`}
                  title={v.title}
                  loading="lazy"
                  allow="encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              </div>
            </article>
          ))}
        </div>

        {VIDEOS.length > 1 && (
          <div className={`video-arrows ${VIDEOS.length <= 3 ? "few" : ""}`}>
            <button type="button" aria-label="Previous video" onClick={() => slide(-1)}>←</button>
            <button type="button" aria-label="Next video" onClick={() => slide(1)}>→</button>
          </div>
        )}
      </div>
    </section>
  );
}