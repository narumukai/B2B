import { useState } from "react";
import "../styles/home.css";

const RANGES = [
  { label: "Up to 150 ton", query: "max=150" },
  { label: "151 to 250 ton", query: "min=151&max=250" },
  { label: "251 to 450 ton", query: "min=251&max=450" },
  { label: "Above 450 ton", query: "min=451" },
];

const STEPS = [
  ["Share the details", "Paste your machine specs and upload the videos."],
  ["We check it", "Every listing is reviewed before it goes live."],
  ["Buyers contact you", "Interested buyers reach you about your machine."],
];

export default function Home() {
  const [range, setRange] = useState(RANGES[0]);

  return (
    <div className="ih">
      <section className="ih-hero">
        <div className="ih-wrap ih-split-head">
          <h1>Buy or sell used injection moulding machines</h1>
        </div>

        <div className="ih-wrap ih-split">
          <div className="ih-panel">
            <h2>I want to buy a machine</h2>
            <p>Choose your tonnage to see matching machines.</p>
            <div className="ih-tons">
              {RANGES.map((r) => (
                <button key={r.label} type="button" aria-pressed={r === range} onClick={() => setRange(r)}>
                  {r.label}
                </button>
              ))}
            </div>
            <a className="ih-btn" href={`/machines?${range.query}`}>
              Show {range.label.toLowerCase()} machines
            </a>
          </div>

          <div className="ih-panel">
            <h2>I want to sell my machine</h2>
            <ol className="ih-sell-steps">
              {STEPS.map(([title, text]) => (
                <li key={title}>
                  <strong>{title}</strong>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <a className="ih-btn" href="/sell">Sell your machine</a>
          </div>
        </div>
      </section>
    </div>
  );
}