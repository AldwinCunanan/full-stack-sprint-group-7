
import type { Teamsheet } from "../../../../../../shared/types/teamsheet_type";
import { calculateBettingOdds } from "../../../utils/bettingCalc";
import { useState } from "react";

type BettingProps = {
    teamsheets: Teamsheet[];
    deleteTeamsheet: (id: string) => Promise<void>;
    totalAvailableRacers: number;
    deposit: (amount: string) => Promise<boolean>;
};

function Betting({ teamsheets, deleteTeamsheet, totalAvailableRacers, deposit }: BettingProps) {
    const [selectedTeamsheetId, setSelectedTeamsheetId] = useState("");
    const [result, setResult] = useState("");
    const [isRacing, setIsRacing] = useState(false);

    const selectedTeamsheet =
        teamsheets.find((teamsheet) => teamsheet.id === selectedTeamsheetId)
        ?? teamsheets[0];

    const odds = selectedTeamsheet
        ? calculateBettingOdds(selectedTeamsheet.racers, totalAvailableRacers)
        : null;

    async function handleRace() {
        if (!selectedTeamsheet || !odds || isRacing) return;

        setIsRacing(true);
        setResult("");
         const teamsheetId = selectedTeamsheet.id;

        try {
            const roll = Math.random() * 100;

            if (roll < odds.successChance) {
                const payout = Number(
                    (selectedTeamsheet.bettingTotal * odds.payoutMultiplier).toFixed(2)
                );

                const deposited = await deposit(payout.toFixed(2));

                if (deposited) {
                    setResult(`You won! $${payout.toFixed(2)} has been added to your wallet.`);
                } else {
                    setResult("You won, but the payout could not be deposited. Check your wallet.");
                }
            } else {
                setResult("You lost! Better luck next time.");
            }

            await deleteTeamsheet(teamsheetId);
        } catch (error) {
            setResult("Something went wrong while processing your race.");
        } finally {
            setIsRacing(false);
        }
    }

    return (
        <main className="betting-container">
            <h2>Select Your Teamsheet</h2>

            <select
                value={selectedTeamsheet?.id ?? ""}
                onChange={(e) => {
                    setSelectedTeamsheetId(e.target.value);
                    setResult("");
                }}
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

                    <p>
                        Potential Payout: $
                        {(selectedTeamsheet.bettingTotal * odds.payoutMultiplier).toFixed(2)}
                    </p>

                    <button onClick={handleRace} disabled={isRacing}>
                        {isRacing ? "Racing..." : "Let's Race!"}
                    </button>

                    <button
                        onClick={() => deleteTeamsheet(selectedTeamsheet.id)}
                        disabled={isRacing}
                    >
                        Delete Teamsheet
                    </button>

                    {result && <p>{result}</p>}
                </div>
            )}
        </main>
    );
}

export default Betting;

// console.log("Total available racers:", totalAvailableRacers);
// console.log("Selected racers:", selectedTeamsheet?.racers);
// console.log(
//     "Season positions:",
//     selectedTeamsheet?.racers.map((racer) => racer.season_position)
// );
// console.log("Calculated odds:", odds);
