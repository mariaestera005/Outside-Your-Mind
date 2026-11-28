import { useEffect, useState } from "react";

// seconds = durata fazei, scale = mărimea cercului la finalul fazei
const TECHNIQUES = [
  {
    name: "Respirație în pătrat (4-4-4-4)",
    phases: [
      { label: "Inspiră", seconds: 4, scale: 1 },
      { label: "Ține aerul", seconds: 4, scale: 1 },
      { label: "Expiră", seconds: 4, scale: 0.5 },
      { label: "Pauză", seconds: 4, scale: 0.5 },
    ],
  },
  {
    name: "Respirație 4-7-8",
    phases: [
      { label: "Inspiră", seconds: 4, scale: 1 },
      { label: "Ține aerul", seconds: 7, scale: 1 },
      { label: "Expiră", seconds: 8, scale: 0.5 },
    ],
  },
  {
    name: "Respirație calmă (4-6)",
    phases: [
      { label: "Inspiră", seconds: 4, scale: 1 },
      { label: "Expiră", seconds: 6, scale: 0.5 },
    ],
  },
];

function phaseAt(phases, elapsed) {
  const cycle = phases.reduce((sum, p) => sum + p.seconds, 0);
  let t = elapsed % cycle;
  for (const phase of phases) {
    if (t < phase.seconds) return { ...phase, left: phase.seconds - t };
    t -= phase.seconds;
  }
}

const formatTime = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function BreathingSection() {
  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const phase = phaseAt(TECHNIQUES[index].phases, elapsed);

  const reset = () => {
    setRunning(false);
    setElapsed(0);
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h1 className="page-title">Tehnici de respirație</h1>
      <p className="page-subtitle">Alege o tehnică și urmărește cercul: inspiri când crește, expiri când se micșorează.</p>

      <select
        aria-label="Tehnica de respirație"
        value={index}
        onChange={(e) => {
          reset();
          setIndex(Number(e.target.value));
        }}
      >
        {TECHNIQUES.map((t, i) => (
          <option key={t.name} value={i}>{t.name}</option>
        ))}
      </select>

      <div style={{ height: 260, display: "grid", placeItems: "center" }}>
        <div
          style={{
            width: 220,
            height: 220,
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--coral), #ff8a73 55%, #ffb199)",
            boxShadow: "0 10px 40px rgba(255, 111, 97, 0.45)",
            transform: `scale(${running ? phase.scale : 0.5})`,
            transition: `transform ${running ? phase.seconds : 0.5}s ease-in-out`,
          }}
        />
      </div>

      <p aria-live="polite" style={{ fontFamily: "'Poppins', sans-serif", fontSize: 24, fontWeight: 600, margin: "0 0 4px" }}>
        {running ? phase.label : "Apasă Start când ești gata"}
      </p>
      <p style={{ margin: "0 0 4px" }}>{running ? `${phase.left} s` : " "}</p>
      <p className="muted" style={{ marginBottom: 16 }}>Timp total: {formatTime(elapsed)}</p>

      {/* Pauza reia de la începutul fazei, ca cercul să rămână sincronizat */}
      <button
        className="cta-btn"
        onClick={() => {
          if (running) {
            setElapsed(elapsed - (phase.seconds - phase.left));
          }
          setRunning(!running);
        }}
      >
        {running ? "Pauză" : "Start"}
      </button>{" "}
      <button className="ghost-btn" onClick={reset}>Resetează</button>

      <p className="muted" style={{ fontSize: 14, marginTop: 20 }}>
        Dacă te simți amețit(ă), oprește-te și respiră normal.
      </p>
    </div>
  );
}
