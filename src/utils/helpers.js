export function mkPlayer(name) {
  return {
    name,
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    out: false,
    dismissal: "",
    bowlerName: "",
  };
}

export function mkBowler(name) {
  return {
    name,
    balls: 0,
    runs: 0,
    wickets: 0,
    maidens: 0,
    currentOverRuns: 0,
  };
}

export function formatOvers(balls) {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

export function calcSR(runs, balls) {
  if (!balls) return "0.0";
  return ((runs / balls) * 100).toFixed(1);
}

export function calcEcon(runs, balls) {
  if (!balls) return "0.00";
  return ((runs / balls) * 6).toFixed(2);
}

export function calcCRR(runs, balls) {
  if (!balls) return "0.00";
  return ((runs / balls) * 6).toFixed(2);
}

export function calcRRR(target, runs, balls, totalBalls) {
  const remaining = totalBalls - balls;
  if (remaining <= 0) return "0.00";
  return (((target - runs) / remaining) * 6).toFixed(2);
}

export function createInningsState(battingTeam, bowlingTeam, totalBalls) {
  return {
    battingTeam,
    bowlingTeam,
    batters: battingTeam.players.map(mkPlayer),
    bowlers: bowlingTeam.players.map(mkBowler),
    striker: 0,
    nonStriker: 1,
    currentBowler: 0,
    lastBowler: null,
    nextBatterIdx: 2,
    runs: 0,
    wickets: 0,
    balls: 0,
    extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
    ballLog: [],
    overLog: [],
    currentOverBalls: [],
    currentOverRuns: 0,
    isComplete: false,
    totalBalls,
  };
}