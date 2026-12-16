
import { TeamsheetList } from "../Racers/Racers";
import type { Teamsheet } from "../../../../../../shared/types/teamsheet_type";
import { calculateBettingOdds } from "../../../utils/bettingCalc";

type BettingProps = {
    teamsheets: Teamsheet[];
    deleteTeamsheet: (id: string) => Promise<void>;
};

function Betting({ teamsheets, deleteTeamsheet }: BettingProps) {
    return (
        <main className="betting-container">
            <TeamsheetList
                teamsheets={teamsheets}
                deleteTeamsheet={deleteTeamsheet}
            />
            {teamsheets.map((teamsheet) => (
                <div key={teamsheet.id} className="betting-card">
                    <button className="net-now-button"> Lets Race!</button>
                </div>
            ))}
        </main>
    );
}

export default Betting;
