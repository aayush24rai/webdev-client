"use client";
// FILE: app/(kambaz)/account/Session.tsx
// PURPOSE: On page load, asks the server "who is signed in on this browser?" once, and puts
//          the answer in AccountContext. Without it, a page refresh would forget the user even
//          though the server session (cookie) is still valid.
// WHO USES IT: (kambaz)/layout.tsx, inside <AccountProvider>.
// DATA FLOW: Session -> account/client.ts profile() -> GET /api/users/profile -> req.session -> setCurrentUser
import { useEffect, useState, type ReactNode } from "react";
import * as client from "./client";
import { useAccount } from "./AccountContext";

export default function Session({ children }: { children: ReactNode }) {
  const { setCurrentUser } = useAccount();
  // pending: true until the profile check finishes, so screens like Profile don't
  // redirect to Sign in before we know whether someone is signed in.
  const [pending, setPending] = useState(true);
  useEffect(() => {
    // Runs once ([] dependency list). A 401 just means nobody is signed in.
    const fetchProfile = async () => {
      try {
        setCurrentUser(await client.profile());
      } catch {
        setCurrentUser(null);
      }
      setPending(false);
    };
    fetchProfile();
  }, [setCurrentUser]);
  // A sleeping free Render server can take a while to answer, so say so instead of a blank page.
  if (pending) return <div className="p-4">Loading...</div>;
  return <>{children}</>;
}
