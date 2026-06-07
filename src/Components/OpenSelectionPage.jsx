import { useState } from "react";
import { styles, COLORS } from "../styles/themes";

export default function OpeningSelectionPage({ battingTeam, bowlingTeam, onDone }) {
  const [striker, setStriker] = useState(null);
  const [nonStriker, setNonStriker] = useState(null);
  const [bowler, setBowler] = useState(null);

  const canStart = striker !== null && nonStriker !== null && bowler !== null;

  const handleBatterClick = (i) => {
    if (striker === i) { setStriker(null); return; }
    if (nonStriker === i) { setNonStriker(null); return; }
    if (striker === null) setStriker(i);
    else if (nonStriker === null) setNonStriker(i);
  };

  return (
    <div style={styles.page}>
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.gold }}>
          Select Opening Players
        </div>
        <div style={{ fontSize: 13, color: COLORS.gray, marginTop: 4 }}>
          Choose 2 batters and 1 bowler
        </div>
      </div>

      {/* Batting team */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>🏏 Opening Batters — {battingTeam.name}</div>
        <div
          style={{
            fontSize: 12,
            color: COLORS.gray,
            marginBottom: 10,
          }}
        >
          Tap first for Striker ★, second for Non-Striker
        </div>
        {battingTeam.players.map((p, i) => {
          const isStriker = striker === i;
          const isNonStriker = nonStriker === i;
          return (
            <button
              key={i}
              onClick={() => handleBatterClick(i)}
              style={{
                ...styles.playerBtn(isStriker || isNonStriker),
                background: isStriker
                  ? COLORS.gold
                  : isNonStriker
                  ? "#1a3a6e"
                  : COLORS.navyLight,
                color: isStriker ? "#000" : COLORS.white,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>{p}</span>
              {isStriker && (
                <span style={{ fontSize: 11, fontWeight: 700 }}>★ Striker</span>
              )}
              {isNonStriker && (
                <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.blue }}>
                  Non-Striker
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bowling team */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>⚾ Opening Bowler — {bowlingTeam.name}</div>
        {bowlingTeam.players.map((p, i) => (
          <button
            key={i}
            style={styles.playerBtn(bowler === i)}
            onClick={() => setBowler(i)}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Summary bar */}
      {(striker !== null || nonStriker !== null || bowler !== null) && (
        <div style={{ ...styles.card, background: "#0d1526", marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 12, fontSize: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={styles.statLabel}>Striker</div>
              <div style={{ color: COLORS.gold, fontWeight: 700 }}>
                {striker !== null ? battingTeam.players[striker] : "—"}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={styles.statLabel}>Non-Striker</div>
              <div style={{ color: COLORS.blue, fontWeight: 700 }}>
                {nonStriker !== null ? battingTeam.players[nonStriker] : "—"}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={styles.statLabel}>Bowler</div>
              <div style={{ color: COLORS.white, fontWeight: 700 }}>
                {bowler !== null ? bowlingTeam.players[bowler] : "—"}
              </div>
            </div>
          </div>
        </div>
      )}

      <button
        style={{ ...styles.btnPrimary, opacity: canStart ? 1 : 0.4 }}
        disabled={!canStart}
        onClick={() => onDone({ striker, nonStriker, bowler })}
      >
        Start Innings →
      </button>
    </div>
  );
}