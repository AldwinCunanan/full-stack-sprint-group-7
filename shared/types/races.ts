export interface RaceInput {
    name: string;
    location: string;
    trackLength: string;
    trackImg: string;
    date: Date;
}

export interface Race extends RaceInput {
    id: string;
}
