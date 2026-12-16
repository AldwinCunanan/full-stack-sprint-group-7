/**
 * Sprint 3 Architectural Note (Requirement I.3):
 * 
 * Why this is set up this way:
 * We're using a clean Repository-Service-Hook-View architecture here. 
 * By keeping business logic and state out of the UI components, this file 
 * stays clean, easy to read, and simple to test.
 * 
 * How data and logic flow through here:
 * 1. View: This component (`UserProfile`) and `WalletSection` handle what the user sees and does.
 * 2. Hook: `useWallet` manages the live state (like credits and transaction history).
 * 3. Service: `walletService` runs all the safety checks and rules (no negative deposits, etc.).
 * 4. Repository: `transactionRepo` handles saving and loading the mock data.
 */
import { Show, SignInButton, SignUpButton, useUser } from "@clerk/react";
import { useWallet } from "../../../hooks/useWallet";
import { ProfileCard } from "../../../components/userProfile/ProfileCard";
import { WalletSection } from "../../../components/userProfile/WalletSection";
import type { ProfileData } from "../../../../../../shared/types/userProfile";
import "./UserProfile.css";

interface UserProfileProps {
  wallet: ReturnType<typeof useWallet>;
}

export function UserProfile({ wallet }: UserProfileProps) {
  const { user } = useUser();

  const displayName =
    user?.username ||
    user?.firstName ||
    user?.primaryEmailAddress?.emailAddress ||
    "User";

  const currentUserProfile: ProfileData | null = wallet.profile
    ? {
        id: 0,
        username: displayName,
        dob: wallet.profile.dob,
        favoriteRacer: wallet.profile.favoriteRacer,
        favoriteTrack: wallet.profile.favoriteTrack,
        credits: wallet.credits,
        totalProfit: wallet.profile.totalProfit,
        bettingStats: {
          activeBets: 0,
          wonBets: 0,
          totalBets: 0
        }
      }
    : null;

  return (
    <section className="user-profile-page">
      <Show when="signed-out">
        <div className="login-prompt">
          <h2>Sign In Required</h2>
          <p>
            No user is currently logged in. Please log in or register to view
            your profile and manage your wallet.
          </p>
          <div className="login-prompt-actions">
            <SignInButton mode="modal">
              <button type="button">Log In</button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button type="button">Register</button>
            </SignUpButton>
          </div>
        </div>
      </Show>

      <Show when="signed-in">
        <h2>User Profile & Wallet</h2>

        <div className="profile-list">
          {wallet.loading || !currentUserProfile ? (
            <p>Loading profile...</p>
          ) : (
            <ProfileCard
              profile={currentUserProfile}
              currentCredits={wallet.credits}
            />
          )}
        </div>

        <WalletSection wallet={wallet} />
      </Show>
    </section>
  );
}

export default UserProfile;
