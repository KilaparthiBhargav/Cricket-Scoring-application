import { useState, useCallback } from "react";
import { styles, COLORS } from "../styles/themes";
import { formatOvers, calcSR, calcEcon, calcCRR, calcRRR } from "../utils/helpers";
import BallChip from "./BallChip";
import ScorecardTab from "./ScorecardTab";
import PlayerSelectModal from "./PlayerSelectModal";

export default function ScoringPage({ innings, target, onInningsEnd }) {
  const [state, setState] = useState(innings);
  const [flash, setFlash] = useState(null);
  const [showNextBatter, setShowNextBatter] = useState(false);
  const [showNextBowler, setShowNextBowler] = useState(false);
  const [activeTab, setActiveTab] = useState("score");
  const [wicketFlash, setWicketFlash] = useState(false);

  const triggerFlash = (val) => {
    setFlash(val);
    setTimeout(() => setFlash(null), 300);
  };

  const handleScore = (type, value) => {
    setState((prev) => {
      let s = JSON.parse(JSON.stringify(prev));
      const strikerIdx = s.striker;
      const bowlerIdx = s.currentBowler;
      const isExtra = type === "extra";
      const isRebound = isExtra && (value === "Wide" || value === "NoBall");

      // ── Apply scoring ──────────────────────────────────────────
      if (type === "run") {
        s.runs += value;
        s.batters[strikerIdx].runs += value;
        s.batters[strikerIdx].balls += 1;
        if (value === 4) s.batters[strikerIdx].fours += 1;
        if (value === 6) s.batters[strikerIdx].sixes += 1;
        s.bowlers[bowlerIdx].runs += value;
        s.bowlers[bowlerIdx].currentOverRuns += value;
        s.balls += 1;
        s.bowlers[bowlerIdx].balls += 1;
        s.currentOverBalls.push(value === 0 ? "0" : String(value));
        s.currentOverRuns += value;
        // Strike rotation on odd runs
        if (value % 2 !== 0) {
          const tmp = s.striker;
          s.striker = s.nonStriker;
          s.nonStriker = tmp;
        }
      } else if (type === "extra") {
        if (value === "Wide") {
          s.runs += 1;
          s.bowlers[bowlerIdx].runs += 1;
          s.bowlers[bowlerIdx].currentOverRuns += 1;
          s.extras.wides += 1;
          s.currentOverBalls.push("Wd");
          s.currentOverRuns += 1;
          // Wide: ball NOT counted, stays with same bowler
        } else if (value === "NoBall") {
          s.runs += 1;
          s.bowlers[bowlerIdx].runs += 1;
          s.bowlers[bowlerIdx].currentOverRuns += 1;
          s.extras.noBalls += 1;
          s.batters[strikerIdx].balls += 1;
          s.currentOverBalls.push("Nb");
          s.currentOverRuns += 1;
          // No Ball: ball NOT counted in over
        } else if (value === "Bye") {
          s.runs += 1;
          s.extras.byes += 1;
          s.balls += 1;
          s.bowlers[bowlerIdx].balls += 1;
          s.batters[strikerIdx].balls += 1;
          s.currentOverBalls.push("By");
          s.currentOverRuns += 1;
        } else if (value === "LegBye") {
          s.runs += 1;
          s.extras.legByes += 1;
          s.balls += 1;
          s.bowlers[bowlerIdx].balls += 1;
          s.batters[strikerIdx].balls += 1;
          s.currentOverBalls.push("Lb");
          s.currentOverRuns += 1;
        }
      } else if (type === "wicket") {
        s.batters[strikerIdx].out = true;
        s.batters[strikerIdx].dismissal = value;
        s.batters[strikerIdx].bowlerName = s.bowlers[bowlerIdx].name;
        s.batters[strikerIdx].balls += 1;
        s.wickets += 1;
        s.bowlers[bowlerIdx].wickets += 1;
        s.bowlers[bowlerIdx].balls += 1;
        s.balls += 1;
        s.currentOverBalls.push("W");
        s.currentOverRuns += 0;
        setWicketFlash(true);
        setTimeout(() => setWicketFlash(false), 700);
      }

      // ── Over complete check ─────────────────────────────────────
      if (!isRebound && s.balls > 0 && s.balls % 6 === 0) {
        // Maiden over: 0 runs and no wide/no-ball
        const overBalls = s.currentOverBalls;
        const isMaiden =
          s.currentOverRuns === 0 &&
          overBalls.every((b) => b !== "Wd" && b !== "Nb");
        if (isMaiden) s.bowlers[bowlerIdx].maidens += 1;

        // Log the over
        s.overLog.push({
          over: Math.floor(s.balls / 6) - 1,
          balls: [...s.currentOverBalls],
          runs: s.currentOverRuns,
        });
        s.currentOverBalls = [];
        s.currentOverRuns = 0;
        s.bowlers[bowlerIdx].currentOverRuns = 0;

        // Strike swap at end of over
        const tmp = s.striker;
        s.striker = s.nonStriker;
        s.nonStriker = tmp;

        s.lastBowler = s.currentBowler;

        // Prompt next bowler if innings not over
        if (s.wickets < 10 && s.balls < s.totalBalls) {
          setTimeout(() => setShowNextBowler(true), 200);
        }
      }

      // ── Next batter after wicket ────────────────────────────────
      if (type === "wicket" && s.wickets < 10 && s.nextBatterIdx <= 10) {
        setTimeout(() => setShowNextBatter(true), 200);
      }

      // ── Target check (2nd innings) ──────────────────────────────
      if (target && s.runs >= target) {
        s.isComplete = true;
        setTimeout(() => onInningsEnd(s), 400);
      }

      // ── Innings end ─────────────────────────────────────────────
      if (s.wickets >= 10 || s.balls >= s.totalBalls) {
        s.isComplete = true;
        setTimeout(() => onInningsEnd(s), 400);
      }

      return s;
    });

    if (type === "run") triggerFlash(value);
  };

  const selectNextBatter = (idx) => {
    setState((prev) => {
      const s = JSON.parse(JSON.stringify(prev));
      s.striker = idx;
      if (idx >= s.nextBatterIdx) s.nextBatterIdx = idx + 1;
      return s;
    });
    setShowNextBatter(false);
  };

  const selectNextBowler = (idx) => {
    setState((prev) => {
      const s = JSON.parse(JSON.stringify(prev));
      s.currentBowler = idx;
      return s;
    });
    setShowNextBowler(false);
  };

  // ── Derived values ──────────────────────────────────────────────
  const s = state;
  const currentOver = Math.floor(s.balls / 6);
  const isPowerPlay = currentOver < 6;
  const striker = s.batters[s.striker];
  const nonStriker = s.batters[s.nonStriker];
  const bowler = s.bowlers[s.currentBowler];

  const availableBatters = s.batters
    .map((b, i) => ({ ...b, idx: i }))
    .filter(
      (b) =>
        !b.out &&
        b.idx !== s.striker &&
        b.idx !== s.nonStriker &&
        b.idx < 11
    );

  const availableBowlers = s.bowlers
    .map((b, i) => ({ ...b, idx: i }))
    .filter((b) => b.idx !== s.lastBowler)
    .map((b) => ({
      ...b,
      stats: `${formatOvers(b.balls)}-${b.maidens}-${b.runs}-${b.wickets}`,
    }));

  return (
    <div
      style={{
        ...styles.app,
        minHeight: "100vh",
        background: wicketFlash ? "#1a0000" : COLORS.navy,
        transition: "background 0.3s",
      }}
    >
      {/* ── Header ── */}
      <div style={styles.header}>
        <div>
          <div style={{ fontSize: 13, color: COLORS.grayLight }}>
            {s.battingTeam.name} batting
          </div>
          {target && (
            <div style={{ fontSize: 11, color: COLORS.orange }}>
              Target: {target} | Need: {Math.max(0, target - s.runs)} off{" "}
              {s.totalBalls - s.balls} balls
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {["score", "card"].map((t) => (
            <button
              key={t}
              style={{ ...styles.tab(activeTab === t), padding: "6px 14px" }}
              onClick={() => setActiveTab(t)}
            >
              {t === "score" ? "Live" : "Card"}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "score" ? (
        <div style={styles.page}>
          {/* ── Main Score ── */}
          <div style={styles.card}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div>
                <div style={styles.scoreMain}>
                  {s.runs}/{s.wickets}
                </div>
                <div style={styles.scoreOvers}>
                  {formatOvers(s.balls)} overs
                  {isPowerPlay && (
                    <span style={styles.ppBadge}>POWERPLAY</span>
                  )}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={styles.statLabel}>CRR</div>
                <div style={{ ...styles.statVal, color: COLORS.gold }}>
                  {calcCRR(s.runs, s.balls)}
                </div>
                {target && (
                  <>
                    <div style={{ ...styles.statLabel, marginTop: 6 }}>RRR</div>
                    <div style={{ ...styles.statVal, color: COLORS.orange }}>
                      {calcRRR(target, s.runs, s.balls, s.totalBalls)}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Last 6 balls of current over */}
            <div
              style={{
                marginTop: 12,
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 2,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  color: COLORS.gray,
                  marginRight: 6,
                }}
              >
                This over:
              </span>
              {s.currentOverBalls.length === 0 ? (
                <span style={{ fontSize: 12, color: COLORS.border }}>
                  No balls yet
                </span>
              ) : (
                s.currentOverBalls.map((b, i) => (
                  <BallChip key={i} val={b} />
                ))
              )}
            </div>
          </div>

          {/* ── Batters ── */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>Batters</div>
            {[
              { batter: striker, isStriker: true },
              { batter: nonStriker, isStriker: false },
            ].map(({ batter, isStriker }, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "8px 0",
                  borderBottom:
                    i === 0 ? `1px solid ${COLORS.border}` : "none",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {isStriker && (
                    <span style={{ color: COLORS.gold, fontSize: 16 }}>★</span>
                  )}
                  <span
                    style={{
                      fontWeight: isStriker ? 700 : 400,
                      fontSize: 14,
                    }}
                  >
                    {batter.name}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    fontSize: 13,
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontWeight: 700 }}>
                    {batter.runs}{" "}
                    <span style={{ color: COLORS.gray, fontWeight: 400 }}>
                      ({batter.balls})
                    </span>
                  </span>
                  <span style={{ color: COLORS.blue }}>4s:{batter.fours}</span>
                  <span style={{ color: COLORS.orange }}>6s:{batter.sixes}</span>
                  <span style={{ color: COLORS.gray, fontSize: 11 }}>
                    SR:{calcSR(batter.runs, batter.balls)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* ── Bowler ── */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>Bowler</div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontWeight: 700, fontSize: 14 }}>
                {bowler.name}
              </span>
              <div style={{ display: "flex", gap: 10, fontSize: 13 }}>
                <span style={{ color: COLORS.grayLight }}>
                  {formatOvers(bowler.balls)}-{bowler.maidens}-{bowler.runs}-{bowler.wickets}
                </span>
                <span style={{ color: COLORS.gold }}>
                  Eco:{calcEcon(bowler.runs, bowler.balls)}
                </span>
              </div>
            </div>
          </div>

          {/* ── Run Buttons ── */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>Runs</div>
            <div style={{ display: "flex", gap: 6 }}>
              {[0, 1, 2, 3, 4, 6].map((r) => (
                <button
                  key={r}
                  style={styles.btnRun(r, flash)}
                  onClick={() => handleScore("run", r)}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* ── Extras ── */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>Extras</div>
            <div style={{ display: "flex", gap: 6 }}>
              {[
                ["Wide", "Wide"],
                ["NoBall", "No Ball"],
                ["Bye", "Bye"],
                ["LegBye", "Leg Bye"],
              ].map(([val, label]) => (
                <button
                  key={val}
                  style={{ ...styles.btnExtra, flex: 1 }}
                  onClick={() => handleScore("extra", val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* ── Wickets ── */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>Wicket</div>
            <div
              style={{
                display: "flex",
                gap: 6,
                flexWrap: "wrap",
              }}
            >
              {[
                "Bowled",
                "Caught",
                "LBW",
                "Run Out",
                "Stumped",
                "Hit Wicket",
              ].map((w) => (
                <button
                  key={w}
                  style={{
                    ...styles.btnWicket,
                    flex: "1 1 calc(33% - 6px)",
                    minWidth: 90,
                  }}
                  onClick={() => handleScore("wicket", w)}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <ScorecardTab state={s} />
      )}

      {/* ── Next Batter Modal ── */}
      {showNextBatter && (
        <PlayerSelectModal
          title="⚠ Wicket! Select Next Batter"
          titleColor={COLORS.red}
          players={availableBatters}
          onSelect={selectNextBatter}
        />
      )}

      {/* ── Next Bowler Modal ── */}
      {showNextBowler && (
        <PlayerSelectModal
          title="Over Complete! Select Next Bowler"
          titleColor={COLORS.gold}
          players={availableBowlers}
          onSelect={selectNextBowler}
        />
      )}
    </div>
  );
}