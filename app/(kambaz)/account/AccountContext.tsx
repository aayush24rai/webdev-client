"use client";
// FILE: app/(kambaz)/account/AccountContext.tsx
// PURPOSE: Holds `currentUser` (who is signed in on this browser) in React context so any
//          Kambaz screen can read it with useAccount().
// WHO USES IT: (kambaz)/layout.tsx wraps everything in <AccountProvider>; Session.tsx fills it
//              from the server; signin/signup/profile update it.
// DATA FLOW: server session -> account/client.ts profile() -> Session.tsx -> setCurrentUser -> screens
import { createContext, useContext, useState, type ReactNode } from "react";
import type { User } from "./client";

export type { User };

type AccountContextType = {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
};

const AccountContext = createContext<AccountContextType>({
  currentUser: null,
  setCurrentUser: () => {},
});

// Provider component: stores currentUser in state and shares it with all children.
export function AccountProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  return (
    <AccountContext.Provider value={{ currentUser, setCurrentUser }}>
      {children}
    </AccountContext.Provider>
  );
}

// True when this user is FACULTY. The ONE place the client decides "is this faculty?";
// screens call isFaculty(currentUser) to show or hide editing controls.
// (The server checks the same rule in Kambaz/auth.ts, so hiding a button is not the only guard.)
// DEMO NOTE: to let ADMIN users see the faculty controls too, also return true for "ADMIN".
export function isFaculty(user: User | null) {
  return user?.role === "FACULTY";
}

// Hook: const { currentUser, setCurrentUser } = useAccount();
export function useAccount() {
  return useContext(AccountContext);
}
