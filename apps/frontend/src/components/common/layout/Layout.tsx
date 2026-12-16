import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/react";
import { Outlet } from "react-router-dom";
import { Nav }  from "../nav/Nav";
import Footer from "../footer/Footer";
import logo from "../../../data/logo.svg";

interface LayoutProps {
  credits: number;
}

export function Layout({ credits }: LayoutProps) {
    const authControls = (
        <>
            <Show when="signed-out">
                <SignInButton mode="modal">
                    <button type="button" className="nav-auth-button nav-auth-button--primary">
                        Log In
                    </button>
                </SignInButton>
                <SignUpButton mode="modal">
                    <button type="button" className="nav-auth-button">
                        Register
                    </button>
                </SignUpButton>
            </Show>
            <Show when="signed-in">
                <UserButton />
            </Show>
        </>
    );

    return(
        <>
            <div className="site-banner">
                <div className="site-banner-pattern" aria-hidden="true" />
                <header className="global-header">
                    <img src={logo} alt="F1 Logo" className="logo" />
                    <h1>Formula One 2026</h1>
                </header>
                <Nav credits={credits} authControls={authControls} />
            </div>
            <div className="page-surround">
                <main>
                    <Outlet />
                </main>
            </div>
            <Footer />
        </>
    )
}
