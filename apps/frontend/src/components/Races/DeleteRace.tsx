import { useState } from "react";
import type { Race } from "../../../../../shared/types/races";
import useFormSubmit from "../../hooks/useFormSubmission";
import { raceFormService } from "../../services/raceFormServices";
import { useIsAdmin } from "../../hooks/useIsAdmin";

type deleteRaceProps = {
    raceId: string,
    updateRaces: React.Dispatch<React.SetStateAction<Race[]>>
}

/*
 * Calls raceFormService.deleteRace to check and delete a race through
 * racesRepo. Updates the displayed race list on success or shows an error.
 *
 * @param props.raceId The ID of the race to delete.
 * @param props.updateRaces Updates the page's race list after deletion.
 */
function DeleteRace({raceId, updateRaces}: deleteRaceProps){
    const isAdmin = useIsAdmin();
    const [isDeleting, setIsDeleting] = useState(false)
    const { handleSubmit, formMessages } = useFormSubmit(async (token) => {
        await raceFormService.deleteRace(raceId, token)
        updateRaces(prev => prev.filter(r => r.id !== raceId))
    })
    const [error] = formMessages

    const handleDelete = async () => {
        setIsDeleting(true)

        try{
            await handleSubmit()
        } finally {
            setIsDeleting(false)
        }
    };

    if (!isAdmin) return null;

    return (
        <>
            <button
                type="button"
                className="delete-race-btn"
                onClick={handleDelete}
                disabled={isDeleting}
            >
                {isDeleting ? "Deleting…" : "Delete"}
            </button>

            {error && <p role="alert">{error}</p>}
        </>
    );
}

export default DeleteRace;
