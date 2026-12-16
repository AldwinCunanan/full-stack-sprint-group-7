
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
    return (
        <main className="betting-container">
            {teamsheets.map((teamsheet) => {
                const odds = calculateBettingOdds(
                    teamsheet.racers,
                    totalAvailableRacers
                );

                return (
                    <div key={teamsheet.id} className="betting-card">
                        <h3>{teamsheet.teamName}</h3>

                        <p>
                            Success Chance: {odds.successChance.toFixed(2)}%
                        </p>

                        <p>
                            Payout Multiplier: {odds.payoutMultiplier.toFixed(2)}x
                        </p>

                        <button>Let's Race!</button>
                    </div>
                );
            })}
        </main>
    );
}

export default Betting;
