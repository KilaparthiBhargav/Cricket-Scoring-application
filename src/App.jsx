import { useState } from "react";
import TeamSetupPage from "./Components/TeamSetupPage";
import ScoringPage from "./Components/ScoringPage";
import { createInningsState } from "./utils/helpers";

function App() {
  const [innings, setInnings] = useState(null);

  const handleMatchStart = (data) => {
    const battingTeam = data.teams[data.battingFirst];
    const bowlingTeam = data.teams[1 - data.battingFirst];

    const inningsState = createInningsState(
      battingTeam,
      bowlingTeam,
      data.overs * 6
    );

    setInnings(inningsState);
  };

  if (innings) {
    return (
      <ScoringPage
        innings={innings}
        target={null}
        onInningsEnd={(result) => console.log(result)}
      />
    );
  }

  return <TeamSetupPage onDone={handleMatchStart} />;
}

export default App;