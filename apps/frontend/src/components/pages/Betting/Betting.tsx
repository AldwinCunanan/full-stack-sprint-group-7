
import type { Teamsheet } from "../../../../../../shared/types/teamsheet_type";
import { runRace } from "../../../utils/bettingUtils";
import { useState } from "react";
import { calculateBettingOdds } from "../../../utils/bettingCalc";

type BettingProps = {
    teamsheets: Teamsheet[];
    deleteTeamsheet: (id: string) => Promise<void>;
    totalAvailableRacers: number;
    deposit: (amount: string) => Promise<boolean>;
};

function Betting({
    teamsheets,
    deleteTeamsheet,
    totalAvailableRacers,
    deposit
}: BettingProps) {
    const [selectedTeamsheetId, setSelectedTeamsheetId] = useState("");
    const [result, setResult] = useState("");
    const [isRacing, setIsRacing] = useState(false);

    const selectedTeamsheet =
        teamsheets.find((teamsheet) => teamsheet.id === selectedTeamsheetId)
        ?? teamsheets[0];

    const raceOdds = selectedTeamsheet
        ? calculateBettingOdds(selectedTeamsheet.racers, totalAvailableRacers)
        : null;

    async function handleRace() {
        if (!selectedTeamsheet || !raceOdds || isRacing) return;

        setIsRacing(true);
        setResult("");

        try {
            const race = runRace(selectedTeamsheet, totalAvailableRacers);

            if (race.won) {
                const deposited = await deposit(race.payout.toFixed(2));

                setResult(
                    deposited
                        ? `You won! $${race.payout.toFixed(2)} has been added to your wallet.`
                        : "You won, but your payout could not be deposited."
                );
            } else {
                setResult("You lost! Better luck next time.");
            }

            await deleteTeamsheet(selectedTeamsheet.id);

        } catch (error) {
            console.error("Race processing failed:", error);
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
                disabled={isRacing}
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

            {selectedTeamsheet && raceOdds && (
                <div className="betting-card">
                    <h3>{selectedTeamsheet.teamName}</h3>

                    <p>Success Chance: {raceOdds.successChance.toFixed(2)}%</p>

                    <p>Payout Multiplier: {raceOdds.payoutMultiplier.toFixed(2)}x</p>

                    <p>
                        Potential Payout: $
                        {(selectedTeamsheet.bettingTotal * raceOdds.payoutMultiplier).toFixed(2)}
                    </p>

                    <button onClick={handleRace} disabled={isRacing}>
                        {isRacing ? "Racing..." : "Let's Race!"}
                    </button>
                </div>
            )}

            {result && <p>{result}</p>}
        </main>
    );
}

export default Betting;
