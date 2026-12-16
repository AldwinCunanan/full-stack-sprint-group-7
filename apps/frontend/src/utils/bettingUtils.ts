import type { Teamsheet } from "../../../../shared/types/teamsheet_type";
import { calculateBettingOdds } from "./bettingCalc";

export function runRace(teamsheet: Teamsheet, totalAvailableRacers: number) {
    const odds = calculateBettingOdds(
        teamsheet.racers,
        totalAvailableRacers
    );

    const roll = Math.random() * 100;
    const won = roll < odds.successChance;

    const payout = won
        ? Number((teamsheet.bettingTotal * odds.payoutMultiplier).toFixed(2))
        : 0;

    return {
        won,
        payout,
        odds
    }
}