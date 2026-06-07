import { useState } from "react";
import { styles, COLORS } from "../styles/themes";
import TossPage from "./TossPage";

export default function TeamSetupPage({ onDone }) {
  const [overs, setOvers] = useState(20);
  const [teams, setTeams] = useState([
    { name: "Team Alpha", players: Array(11).fill("") },
    { name: "Team Beta", players: Array(11).fill("") },
  ]);
  const [step, setStep] = useState(0); // 0 = team1, 1 = team2, 2 = toss

  const updateTeamName = (ti, val) => {
    setTeams((t) =>
      t.map((team, i) => (i === ti ? { ...team, name: val } : team))
    );
  };

  const updatePlayer = (ti, pi, val) => {
    setTeams((t) =>
      t.map((team, i) =>
        i === ti
          ? { ...team, players: team.players.map((p, j) => (j === pi ? val : p)) }
          : team
      )
    );
  };

  const finalizeTeam = (ti) => {
    setTeams((t) =>
      t.map((team, i) =>
        i === ti
          ? {
              ...team,
              players: team.players.map((p, j) => p.trim() || `Player ${j + 1}`),
            }
          : team
      )
    );
    setStep(ti + 1);
  };

  if (step === 2) {
    return <TossPage teams={teams} overs={overs} onDone={onDone} />;
  }

  const ti = step;
  const team = teams[ti];

  return (
    <div style={styles.page}>
      {/* App Title */}
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 48, marginBottom: 6 }}>🏏</div>
        <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.gold }}>
          IPL Cricket Scorer
        </div>
        <div style={{ fontSize: 13, color: COLORS.gray, marginTop: 4 }}>
          Setting up {step === 0 ? "Team 1" : "Team 2"}
        </div>
      </div>

      {/* Overs — only on step 0 */}
      {step === 0 && (
        <div style={styles.card}>
          <div style={styles.cardTitle}>Match Overs</div>
          <div style={{ display: "flex", gap: 8 }}>
            {[5, 10, 20].map((o) => (
              <button
                key={o}
                onClick={() => setOvers(o)}
                style={{
                  ...styles.btnSecondary,
                  flex: 1,
                  background: overs === o ? COLORS.gold : "transparent",
                  color: overs === o ? "#000" : COLORS.gold,
                }}
              >
                {o} Overs
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Team Name */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>Team {ti + 1} Name</div>
        <input
          style={styles.input}
          value={team.name}
          onChange={(e) => updateTeamName(ti, e.target.value)}
          placeholder={`Enter team ${ti + 1} name`}
        />
      </div>

      {/* Players */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>
          Players (leave blank for defaults)
        </div>
        {team.players.map((p, pi) => (
          <input
            key={pi}
            style={{ ...styles.input, marginBottom: 6 }}
            value={p}
            onChange={(e) => updatePlayer(ti, pi, e.target.value)}
            placeholder={`Player ${pi + 1}`}
          />
        ))}
      </div>

      <button style={styles.btnPrimary} onClick={() => finalizeTeam(ti)}>
        {step === 0 ? "Next → Setup Team 2" : "Proceed to Toss →"}
      </button>
    </div>
  );
}