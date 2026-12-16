import { useAuth } from "@clerk/react";
import { useState } from "react";
import type { Racer } from "../../../../shared/types/racer_type";
import type { Teamsheet } from "../../../../shared/types/teamsheet_type";
import { teamsheetService } from "../services/teamsheetService";

export function useTeamsheets(
    setTeamsheets: (teamsheets: Teamsheet[]) => void,
) {
    const [warning, setWarning] = useState("");
    const { getToken } = useAuth();
        async function createTeamsheet(
            teamName: string,
            selectedRacers: Racer[],
            bettingTotal: number
        ): Promise<boolean> {

            try {
                const token = await getToken();
                if (!token) throw new Error("You must be logged in.");

                const updatedTeamsheets = await teamsheetService.create(
                    teamName,
                    selectedRacers,
                    bettingTotal,
                    token
                );

                setTeamsheets(updatedTeamsheets);
                setWarning("");
                return true;
        } catch (error) {
            setWarning(
                error instanceof Error
                    ? error.message
                    : "Failed to create teamsheet"
            );

            return false;
        }
    }

    async function removeTeamsheet(id: string): Promise<void> {
        try {
            const token = await getToken();
            if (!token) throw new Error("You must be logged in.");

            const updatedTeamsheets = await teamsheetService.delete(id, token);
            setTeamsheets(updatedTeamsheets);
            setWarning("");
        } catch (error) {
            setWarning(
                error instanceof Error
                    ? error.message
                    : "Failed to delete teamsheet"
            );
        }
    }

    return {
        warning,
        createTeamsheet,
        removeTeamsheet
    };
}
 

