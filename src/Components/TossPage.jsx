import { useState } from "react";
import { styles, COLORS } from "../styles/themes";

export default function TossPage({ teams, overs, onDone }) {
  const [winner, setWinner] = useState(null);
  const [choice, setChoice] = useState(null);
  const [flipping, setFlipping] = useState(false);

  const doToss = () => {
    setFlipping(true);
    setTimeout(() => {
      setWinner(Math.random() < 0.5 ? 0 : 1);
      setChoice(null);
      setFlipping(false);
    }, 600);
  };

  const startMatch = () => {
    if (winner === null || !choice) return;
    const battingFirst = choice === "bat" ? winner : 1 - winner;
    onDone({ teams, overs, battingFirst });
  };

  return (
    <div style={styles.page}>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div
          style={{
            fontSize: 64,
            marginBottom: 8,
            display: "inline-block",
            transition: "transform 0.3s",
            transform: flipping ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          🪙
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.gold }}>
          TOSS
        </div>
        <div style={{ fontSize: 13, color: COLORS.gray, marginTop: 4 }}>
          {teams[0].name} vs {teams[1].name} · {overs} Overs
        </div>
      </div>

      {/* Teams display */}
      <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        {teams.map((t, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              textAlign: "center",
              padding: 16,
              background:
                winner === i ? `${COLORS.gold}22` : COLORS.navyCard,
              border: `1px solid ${
                winner === i ? COLORS.gold : COLORS.border
              }`,
              borderRadius: 12,
              transition: "all 0.3s",
            }}
          >
            <div style={{ fontSize: 24, marginBottom: 4 }}>
              {i === 0 ? "🏏" : "⚾"}
            </div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: winner === i ? COLORS.gold : COLORS.white,
              }}
            >
              {t.name}
            </div>
            {winner === i && (
              <div
                style={{
                  fontSize: 11,
                  color: COLORS.green,
                  marginTop: 4,
                  fontWeight: 600,
                }}
              >
                ✓ Won Toss
              </div>
            )}
          </div>
        ))}
      </div>

      <button style={styles.btnPrimary} onClick={doToss} disabled={flipping}>
        {flipping ? "Flipping..." : "🪙 Flip Coin"}
      </button>

      {/* Choice: bat or bowl */}
      {winner !== null && (
        <div style={{ ...styles.card, marginTop: 16 }}>
          <div
            style={{
              textAlign: "center",
              marginBottom: 14,
            }}
          >
            <div style={{ color: COLORS.gold, fontWeight: 700, fontSize: 16 }}>
              {teams[winner].name} won the toss!
            </div>
            <div style={{ fontSize: 13, color: COLORS.gray, marginTop: 4 }}>
              Elects to:
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {[
              { val: "bat", label: "🏏 Bat First" },
              { val: "bowl", label: "⚾ Bowl First" },
            ].map(({ val, label }) => (
              <button
                key={val}
                onClick={() => setChoice(val)}
                style={{
                  ...styles.btnSecondary,
                  flex: 1,
                  background: choice === val ? COLORS.gold : "transparent",
                  color: choice === val ? "#000" : COLORS.gold,
                  transition: "all 0.2s",
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {choice && (
        <div style={{ marginTop: 12 }}>
          <div
            style={{
              textAlign: "center",
              fontSize: 13,
              color: COLORS.grayLight,
              marginBottom: 10,
            }}
          >
            <strong style={{ color: COLORS.white }}>
              {teams[choice === "bat" ? winner : 1 - winner].name}
            </strong>{" "}
            will bat first
          </div>
          <button style={styles.btnPrimary} onClick={startMatch}>
            Start Match →
          </button>
        </div>
      )}
    </div>
  );
}