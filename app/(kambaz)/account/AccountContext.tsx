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

// Hook: const { currentUser, setCurrentUser } = useAccount();
export function useAccount() {
  return useContext(AccountContext);
}
