import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/react";
import "./Nav.css";

interface NavProps {
    credits: number;
    authControls?: ReactNode;
}

export function Nav({ credits, authControls }: NavProps) {
    return(
        <nav>
            <div className="page-links">
                <div className="nav-auth">{authControls}</div>
                <NavLink to="/" end>
                    Profile
                </NavLink>
                <NavLink to="/racers">
                    Racers 
                </NavLink>
                <NavLink to="/tracks">
                    Tracks 
                </NavLink>
                <NavLink to="/bets">
                    Betting 
                </NavLink>
            </div>
            <div className="nav-wallet">
            	<Show when="signed-in">
              	<span>
                	$<strong>{credits.toFixed(2)}</strong>
                </span>
                <UserButton />
        			</Show>

        			<Show when="signed-out">
          			<SignInButton mode="modal">
            			<button type="button">Log In</button>
          			</SignInButton>
          			<SignUpButton mode="modal">
            			<button type="button">Register</button>
          			</SignUpButton>
        			</Show>
      </div>
        </nav>
    );
}
