import { useState } from "react";

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

// Correct name : ways the mic may hear it (lowercase)
const BRANDS = {
    Dongshin: ["dongshin", "dong shin", "dancing", "dancin", "dancy", "dansi", "tansi", "donshin", "don shin"],
    Haitian: ["haitian", "haitien", "hai tian", "haitan"],
    Toshiba: ["toshiba", "to shiba"],
    Woojin: ["woojin", "woo jin", "wujin", "wu jin", "woo gin", "oojin", "ujin", "wooden", "wu chin"],
    Demag: ["demag", "de mag", "d mag", "dmag", "the mag", "demand", "damage", "dimag"],
    Nissei: ["nissei", "nissei", "nisei", "ni sei", "nissan", "nissi", "nice say", "nisse", "niece a"],
    Wonil: ["wonil", "won il", "one il", "one ill", "one nil", "vonil", "vanil", "vanilla", "o'neil", "oneil"],
    "L&T": ["l and t", "l n t", "lnt"],
};

function fixBrand(text) {
    for (const [brand, heard] of Object.entries(BRANDS)) {
        for (const word of heard) {
            const pattern = new RegExp(`\\b${word}\\b`, "i");
            if (pattern.test(text)) {
                return { text: text.replace(pattern, brand), found: true };
            }
        }
    }
    return { text, found: false };
}

export default function VoiceSearch({ onResult }) {
    const [listening, setListening] = useState(false);

    if (!SpeechRecognition) return null; // hide mic if not supported

    const start = () => {
        const rec = new SpeechRecognition();
        rec.lang = "en-IN";
        rec.maxAlternatives = 5; // get several guesses
        rec.onresult = (e) => {
            const guesses = Array.from(e.results[0], (a) =>
                a.transcript.replace(/[.?!]+$/, "").trim()
            );
            console.log("Heard:", guesses);
            const match = guesses.map(fixBrand).find((r) => r.found);
            onResult(match ? match.text : guesses[0]);
        };
        rec.onend = () => setListening(false);
        rec.onerror = (e) => {
            setListening(false);
            console.log("Voice error:", e.error);
        };
        setListening(true);
        rec.start();
    };

    return (
        <button
            type="button"
            className={`btn ${listening ? "btn-danger" : "btn-outline-secondary"}`}
            onClick={start}
            disabled={listening}
            aria-label="Search by voice"
        >
            {listening ? "Listening…" : "🎤"}
        </button>
    );
}