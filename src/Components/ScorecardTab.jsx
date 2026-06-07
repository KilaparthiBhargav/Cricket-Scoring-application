import { styles, COLORS } from "../styles/themes";
import { formatOvers, calcSR, calcEcon } from "../utils/helpers";
import BallChip from "./BallChip";

export default function ScorecardTab({ state: s }) {
  return (
    <div style={styles.page}>
      {/* Batting Scorecard */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>Batting — {s.battingTeam.name}</div>
        <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ color: COLORS.gray }}>
              <td style={{ padding: "4px 0", width: "35%" }}>Batter</td>
              <td style={{ textAlign: "center" }}>R</td>
              <td style={{ textAlign: "center" }}>B</td>
              <td style={{ textAlign: "center" }}>4s</td>
              <td style={{ textAlign: "center" }}>6s</td>
              <td style={{ textAlign: "center" }}>SR</td>
            </tr>
          </thead>
          <tbody>
            {s.batters
              .filter((b) => b.balls > 0 || b.out)
              .map((b, i) => (
                <tr key={i} style={{ borderTop: `1px solid ${COLORS.border}` }}>
                  <td style={{ padding: "6px 0" }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{b.name}</div>
                    <div
                      style={{
                        fontSize: 10,
                        color: b.out ? COLORS.red : COLORS.green,
                      }}
                    >
                      {b.out ? `${b.dismissal}` : "not out"}
                    </div>
                  </td>
                  <td style={{ textAlign: "center", fontWeight: 700 }}>{b.runs}</td>
                  <td style={{ textAlign: "center", color: COLORS.gray }}>{b.balls}</td>
                  <td style={{ textAlign: "center", color: COLORS.blue }}>{b.fours}</td>
                  <td style={{ textAlign: "center", color: COLORS.orange }}>{b.sixes}</td>
                  <td style={{ textAlign: "center", fontSize: 11 }}>
                    {calcSR(b.runs, b.balls)}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>

        {/* Extras + Total */}
        <div
          style={{
            marginTop: 10,
            padding: "8px 0",
            borderTop: `1px solid ${COLORS.border}`,
            fontSize: 13,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: COLORS.gray }}>Extras</span>
            <span>
              {s.extras.wides + s.extras.noBalls + s.extras.byes + s.extras.legByes}
              <span style={{ color: COLORS.gray, fontSize: 11 }}>
                {" "}
                (w:{s.extras.wides} nb:{s.extras.noBalls} b:{s.extras.byes} lb:
                {s.extras.legByes})
              </span>
            </span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 4,
              fontWeight: 700,
            }}
          >
            <span>Total</span>
            <span style={{ color: COLORS.gold }}>
              {s.runs}/{s.wickets} ({formatOvers(s.balls)} ov)
            </span>
          </div>
        </div>
      </div>

      {/* Bowling Scorecard */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>Bowling — {s.bowlingTeam.name}</div>
        <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ color: COLORS.gray }}>
              <td style={{ padding: "4px 0", width: "35%" }}>Bowler</td>
              <td style={{ textAlign: "center" }}>O</td>
              <td style={{ textAlign: "center" }}>M</td>
              <td style={{ textAlign: "center" }}>R</td>
              <td style={{ textAlign: "center" }}>W</td>
              <td style={{ textAlign: "center" }}>Eco</td>
            </tr>
          </thead>
          <tbody>
            {s.bowlers
              .filter((b) => b.balls > 0)
              .map((b, i) => (
                <tr key={i} style={{ borderTop: `1px solid ${COLORS.border}` }}>
                  <td
                    style={{
                      padding: "6px 0",
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    {b.name}
                  </td>
                  <td style={{ textAlign: "center" }}>{formatOvers(b.balls)}</td>
                  <td style={{ textAlign: "center" }}>{b.maidens}</td>
                  <td style={{ textAlign: "center" }}>{b.runs}</td>
                  <td
                    style={{
                      textAlign: "center",
                      fontWeight: 700,
                      color: b.wickets > 0 ? COLORS.gold : COLORS.white,
                    }}
                  >
                    {b.wickets}
                  </td>
                  <td style={{ textAlign: "center", fontSize: 11 }}>
                    {calcEcon(b.runs, b.balls)}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Over-by-Over Summary */}
      {s.overLog.length > 0 && (
        <div style={styles.card}>
          <div style={styles.cardTitle}>Over Summary</div>
          {s.overLog.map((o, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "6px 0",
                borderBottom: `1px solid ${COLORS.border}`,
                fontSize: 13,
              }}
            >
              <span style={{ color: COLORS.gray, minWidth: 52 }}>Over {o.over + 1}</span>
              <div style={{ flex: 1, textAlign: "center" }}>
                {o.balls.map((b, j) => (
                  <BallChip key={j} val={b} />
                ))}
              </div>
              <span style={{ color: COLORS.gold, fontWeight: 700, minWidth: 52, textAlign: "right" }}>
                {o.runs} runs
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}