import type { Racer } from "../../../../shared/types/racer_type";

function getRacerWeight(seasonPosition: string, totalAvailableRacers: number): number {
    const position = parseInt(seasonPosition, 10);

    return 1.20 - ((position -1) / (totalAvailableRacers -1)) * 0.20;
}

export function calculateBettingOdds(racers: Racer[], totalAvailableRacers: number) {
    const racerCount = racers.length;

    const totalWeight = racers.reduce(
        (total, racer) => total + getRacerWeight(racer.season_position, totalAvailableRacers),
        0
    );

    const averageWeight = totalWeight / racerCount

    const baseChance = racerCount / totalAvailableRacers

    const successChance = Math.min(
        baseChance * averageWeight * 100,
        100
    );

    const payoutMultiplier = 100 / successChance;

    return {
        racerCount,
        averageWeight,
        successChance,
        payoutMultiplier
    }
}