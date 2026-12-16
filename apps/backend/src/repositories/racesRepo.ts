import { prisma } from "../db/prisma.ts";
import type { Race, RaceInput } from "../../../../shared/types/races";

export const racesRepo = {
    /**
    * Retrieves all races ordered by name.
    */
    async getAllRaces(): Promise<Race[]> {
        return prisma.race.findMany({
            orderBy: { name: "asc" },
        });
    },

    /**
    * Retrieves a single race by id.
    * @param selectedId The id of the race to find.
    * @returns The matching race, or undefined if none exists.
    */
    async getRace(selectedId: string): Promise<Race | undefined> {
        const race = await prisma.race.findUnique({
            where: { id: selectedId },
        });

        //return race if found, otherwise return undefined
        return race ?? undefined;
    },

    /**
    * Creates a new race.
    * @param raceInput The race details.
    * @param createdById The local ID of the admin creating the race.
    * @returns The newly created race.
    */
    async createRace(raceInput: RaceInput, createdById: number): Promise<Race> {
        return prisma.race.create({
            data: {
                ...raceInput,
                createdBy: { connect: { id: createdById } }
            }
        });
    },

    /**
    * Removes a race by id.
    * @param raceId The id of the race to remove.
    * @returns Whether a race was deleted.
    */
    async deleteRace(raceId: string): Promise<boolean> {
        if (!raceId) return false;

        const result = await prisma.race.deleteMany({ where: { id: raceId } });
        //return if one race was deleted
        return result.count === 1;
    },
}
