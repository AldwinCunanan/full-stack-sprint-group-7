
import type { Teamsheet } from "../../../../../../shared/types/teamsheet_type";
import { calculateBettingOdds } from "../../../utils/bettingCalc";
import { useState } from "react";

type BettingProps = {
    teamsheets: Teamsheet[];
    deleteTeamsheet: (id: string) => Promise<void>;
    totalAvailableRacers: number;
};

function Betting({ teamsheets, deleteTeamsheet, totalAvailableRacers }: BettingProps) {
    const [selectedTeamsheetId, setSelectedTeamsheetId] = useState("");

    const selectedTeamsheet = 
        teamsheets.find((teamsheet) => teamsheet.id === selectedTeamsheetId)
        ?? teamsheets[0]

    const odds = selectedTeamsheet
        ? calculateBettingOdds(selectedTeamsheet.racers, totalAvailableRacers)
        : null;

// TEMPORARY DEBUGGING
// console.log("Total available racers:", totalAvailableRacers);
// console.log("Selected racers:", selectedTeamsheet?.racers);
// console.log(
//     "Season positions:",
//     selectedTeamsheet?.racers.map((racer) => racer.season_position)
// );
// console.log("Calculated odds:", odds);

    return (
        <main className="betting-container">
            <h2>Select Your Teamsheet</h2>

            <select
                value={selectedTeamsheet?.id ?? ""}
                onChange={(e) => setSelectedTeamsheetId(e.target.value)}
            >
                {teamsheets.map((teamsheet) => (
                    <option key={teamsheet.id} value={teamsheet.id}>
                        {teamsheet.teamName}
                    </option>
                ))}
            </select>

            {!selectedTeamsheet && (
                <p>Create a teamsheet to start betting.</p>
            )}

            {selectedTeamsheet && odds && (
                <div className="betting-card">
                    <h3>{selectedTeamsheet.teamName}</h3>

                    <p>Success Chance: {odds.successChance.toFixed(2)}%</p>

                    <p>Payout Multiplier: {odds.payoutMultiplier.toFixed(2)}x</p>

                    <button>Let's Race!</button>

                    <button onClick={() => deleteTeamsheet(selectedTeamsheet.id)}>
                        Delete Teamsheet
                    </button>
                </div>
            )}
        </main>
    );
}

export default Betting;
