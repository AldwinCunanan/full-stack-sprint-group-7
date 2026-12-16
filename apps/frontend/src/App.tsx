
import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/common/layout/Layout";
import UserProfile from "./components/pages/Userprofile/UserProfile";
import Racers from "./components/pages/Racers/Racers";
import type { Teamsheet } from "../../../shared/types/teamsheet_type";
import Betting from "./components/pages/Betting/Betting";
import Races from "./components/pages/Races/Races";
import { useWallet } from "./hooks/useWallet";
import { useTeamsheets } from "./hooks/useTeamsheet";
import { teamsheetService } from "./services/teamsheetService";
import type { Racer } from "../../../shared/types/racer_type";
import { racerService } from "./services/racerService";
import type { Race } from "../../../shared/types/races";
import { raceFormService } from "./services/raceFormServices";


function App() {
  const wallet = useWallet();
  const [teamsheets, setTeamsheets] = useState<Teamsheet[]>([]);
  const [racers, setRacers] = useState<Racer[]>([]);
  const [races, setRaces] = useState<Race[]>([]);
  const [creditWarning, setCreditWarning] = useState("");

  useEffect(() => {
    async function loadTeamsheets() {
      try {
        const data = await teamsheetService.getAll();
        setTeamsheets(data);
      } catch (error) {
        console.error("Failed to load teamsheets", error);
      }
    }

    loadTeamsheets();
  }, []);

  const {
      warning,
      createTeamsheet,
      removeTeamsheet
  } = useTeamsheets(setTeamsheets);

  async function handleDeleteTeamsheet(id: string): Promise<void> {
    const target = teamsheets.find((t) => t.id === id);

    await removeTeamsheet(id);

    if (target && wallet.profile) {
      await wallet.deposit(String(target.bettingTotal));
    }
  }

    // 
  async function handleCreateTeamsheet(
    teamName: string,
    selectedRacers: Racer[],
    bettingTotal: number
  ): Promise<boolean> {
    setCreditWarning("");

    if (!wallet.profile) {
      setCreditWarning("Please log in before placing a bet.");
      return false;
    }

    if (bettingTotal > wallet.credits) {
      setCreditWarning("Insufficient credits! Please deposit funds before betting.");
      return false;
    }

    const ok = await createTeamsheet(teamName, selectedRacers, bettingTotal);
    if (!ok) {
      return false;
    }

    const withdrew = await wallet.withdraw(String(bettingTotal));
    if (!withdrew) {
      setCreditWarning("Failed to deduct credits from your wallet.");
      return false;
    }

    return true;
  }
      return (

    useEffect(() => {
        async function loadTeamsheets() {
            try {
                const data = await teamsheetService.getAll();
                setTeamsheets(data);
            } catch (error) {
                console.error("Failed to load teamsheets", error);
            }
        }

        loadTeamsheets();
    }, []);

    useEffect(() => {
        async function loadRacers() {
            try {
                const data = await racerService.getAll();
                setRacers(data);
            } catch (error) {
                console.error("Failed to load racers", error);
            }
        }

        loadRacers();
    }, []);

    useEffect(() => {
        async function loadRaces() {
            try {
                const data = await raceFormService.getRaces();
                setRaces(data);
            } catch (error) {
                console.error("Failed to load races", error);
            }
        }

        loadRaces();
    }, []);

    const {
        warning,
        createTeamsheet,
        removeTeamsheet
    } = useTeamsheets(setTeamsheets);

    return (
        <Routes>
            <Route path="/" element={<Layout credits={wallet.credits} />}>
                <Route index element={<UserProfile wallet={wallet} />} />

                <Route path="racers" element={
                    <Racers
                        teamsheets={teamsheets}
                        createTeamsheet={handleCreateTeamsheet}
                        deleteTeamsheet={handleDeleteTeamsheet}
                        warning={creditWarning || warning}
                    />
                } />

                <Route path="tracks" element={<Races />} />

                <Route path="bets" element={
                    <Betting
                        teamsheets={teamsheets}
                        deleteTeamsheet={removeTeamsheet}
                        totalAvailableRacers={racers.length}
                        deposit={wallet.deposit}
                        races={races}
                    />
                } />
            </Route>
        </Routes>
    );
}

export default App;
