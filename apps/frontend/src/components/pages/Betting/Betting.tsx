import type { Teamsheet } from "../../../../../../shared/types/teamsheet_type";
import { runRace } from "../../../utils/bettingUtils";
import { useState } from "react";
import { calculateBettingOdds } from "../../../utils/bettingCalc";
import type { Race } from "../../../../../../shared/types/races";
import { Show, SignInButton } from "@clerk/react";
import "./betting.css";

type BettingProps = {
    teamsheets: Teamsheet[];
    deleteTeamsheet: (id: string) => Promise<void>;
    totalAvailableRacers: number;
    deposit: (amount: string) => Promise<boolean>;
    races: Race[];
};

function Betting({
    teamsheets,
    deleteTeamsheet,
    totalAvailableRacers,
    deposit,
    races
}: BettingProps) {
    const [selectedTeamsheetId, setSelectedTeamsheetId] = useState("");
    const [result, setResult] = useState("");
    const [raceWon, setRaceWon] = useState<boolean | null>(null);
    const [isRacing, setIsRacing] = useState(false);
    const [selectedRaceId, setSelectedRaceId] = useState("");

    const selectedTeamsheet =
        teamsheets.find((teamsheet) => teamsheet.id === selectedTeamsheetId)
        ?? teamsheets[0];

    const selectedRace =
        races.find((race) => race.id === selectedRaceId)
        ?? races[0];

    const raceOdds = selectedTeamsheet
        ? calculateBettingOdds(selectedTeamsheet.racers, totalAvailableRacers)
        : null;

    async function handleRace() {
        if (!selectedTeamsheet || !raceOdds || isRacing) return;

        setIsRacing(true);
        setResult("");
        setRaceWon(null);

        try {
            const raceResult = runRace(selectedTeamsheet, totalAvailableRacers);

            setRaceWon(raceResult.won);

            if (raceResult.won) {
                const deposited = await deposit(raceResult.payout.toFixed(2));

                setResult(
                    deposited
                        ? `You won! $${raceResult.payout.toFixed(2)} has been added to your wallet.`
                        : "You won, but your payout could not be deposited."
                );
            } else {
                setResult("You lost! Better luck next time.");
            }

            await deleteTeamsheet(selectedTeamsheet.id);

        } catch (error) {
            console.error("Race processing failed:", error);
            setRaceWon(null);
            setResult("Something went wrong while processing your race.");
        } finally {
            setIsRacing(false);
        }
    }

    return (
        <>
            <Show when="signed-out">
                <section className="betting-login">
                    <h2>Welcome to F1 Racing</h2>
                    <p>Sign in to access your betting account and manage your teamsheets.</p>
 
                    <SignInButton mode="modal">
                        <button>Log In</button>
                    </SignInButton>
                </section>
            </Show>
 
            <Show when="signed-in">
                <main className="betting-container">

                    <h2>Select Your Teamsheet</h2>

                    <select
                        value={selectedTeamsheet?.id ?? ""}
                        onChange={(e) => {
                            setSelectedTeamsheetId(e.target.value);
                            setResult("");
                            setRaceWon(null);
                        }}
                        disabled={isRacing}
                    >
                        {teamsheets.map((teamsheet) => (
                            <option key={teamsheet.id} value={teamsheet.id}>
                                {teamsheet.teamName}
                            </option>
                        ))}
                    </select>

                    <h2>Select Your Race</h2>

                    <select
                        value={selectedRaceId}
                        onChange={(e) => setSelectedRaceId(e.target.value)}
                        disabled={isRacing}
                    >
                        <option value="">Choose a race</option>

                        {races.map((race) => (
                            <option key={race.id} value={race.id}>
                                {race.name} - {race.location}
                            </option>
                        ))}
                    </select>

                    {!selectedRace && (
                        <p>Select a race to view its details.</p>
                    )}

                    {selectedRace && (
                        <div className="selected-race-card">
                            <h3>{selectedRace.name}</h3>
                            <p>Location: {selectedRace.location}</p>
                            <p>Date: {selectedRace.date.toDateString()}</p>
                            <p>Track Length: {selectedRace.trackLength} km</p>

                            <img
                                src={selectedRace.trackImg}
                                alt={`${selectedRace.name} track`}
                            />
                        </div>
                    )}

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

                    {result && raceWon !== null && (
                        <section className={`betting-result ${raceWon ? "win" : "loss"}`}>
                            <span className="result-label">Race Results</span>

                            <h2>{raceWon ? "VICTORY!" : "RACE OVER"}</h2>

                            <p>{result}</p>
                        </section>
                    )}

                    {result && raceWon === null && (
                        <p>{result}</p>
                    )}

                </main>
            </Show>
        </>
    );
}

export default Betting;