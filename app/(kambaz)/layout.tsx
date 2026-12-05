// FILE: app/(kambaz)/layout.tsx
// PURPOSE: Wraps every Kambaz screen: account context, the Session check, the left navigation.
// DATA FLOW: AccountProvider holds currentUser; Session fills it from the server once on load.
import { ReactNode } from "react";
import "./kambaz.css";
import KambazNavigation from "./Navigation";
import { AccountProvider } from "./account/AccountContext";
import Session from "./account/Session";
export default function KambazLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <AccountProvider>
      {/* Session must be INSIDE AccountProvider so it can call setCurrentUser. */}
      <Session>
        <div id="wd-kambaz" className="font-sans">
          <KambazNavigation />
          <div className="wd-main-content-offset p-3">{children}</div>
        </div>
      </Session>
    </AccountProvider>
  );
}
