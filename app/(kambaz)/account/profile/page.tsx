"use client";
// FILE: app/(kambaz)/account/profile/page.tsx
// PURPOSE: Shows and edits the signed-in user's profile; also signs out.
// DATA FLOW: Profile -> account/client.ts updateUser()/signout() -> PUT /api/users/:id or POST /signout
//            -> Users DAO -> MongoDB, then setCurrentUser with the server's answer.
//
// HOW THIS SCREEN WORKS
// - State: `profile` = a local copy of the signed-in user that the form edits; `error`.
// - On load: nothing is fetched (the user is already known); signed out -> go to Sign in.
// - Role dropdown: enabled only for an ADMIN, so nobody can make themselves faculty here.
// - Update: saves the form to the server. Sign out: ends the session and goes to Sign in.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import * as client from "../client";
import { useAccount, type User } from "../AccountContext";

const inputClass =
  "mb-2 w-full rounded border border-neutral-300 px-3 py-2";

export default function Profile() {
  const { currentUser, setCurrentUser } = useAccount();
  const router = useRouter();
  const [profile, setProfile] = useState<User | null>(currentUser);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!currentUser) router.replace("/account/signin");
  }, [currentUser, router]);
  if (!currentUser || !profile) return null;
  // Only an ADMIN may change roles (the server enforces this too), so a student
  // cannot turn themselves into faculty here.
  const canChangeRole = currentUser.role === "ADMIN";
  // Saves the form. The server never sends the password back, so the field starts empty;
  // we only send a password if the user typed a new one (otherwise we'd save "").
  const updateProfile = async () => {
    const { password, ...rest } = profile;
    const updates = password ? { ...rest, password } : rest;
    try {
      const updatedUser = await client.updateUser(updates);
      setCurrentUser(updatedUser);
      setProfile(updatedUser);
      setError("");
    } catch {
      // e.g. the new username is already taken (MongoDB's unique index rejects it)
      setError("Could not save your profile. Try a different username.");
    }
  };
  // Ends the session on the server, then forgets the user in the browser.
  const signout = async () => {
    await client.signout();
    setCurrentUser(null);
    router.push("/account/signin");
  };
  return (
    <div id="wd-profile-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Profile</h1>
      <input
        id="wd-username"
        value={profile.username}
        placeholder="username"
        onChange={(e) => setProfile({ ...profile, username: e.target.value })}
        className={`wd-username ${inputClass}`}
      />
      <input
        id="wd-password"
        value={profile.password ?? ""}
        placeholder="new password (leave blank to keep)"
        type="password"
        onChange={(e) => setProfile({ ...profile, password: e.target.value })}
        className={`wd-password ${inputClass}`}
      />
      <input
        id="wd-firstname"
        value={profile.firstName ?? ""}
        placeholder="First Name"
        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
        className={inputClass}
      />
      <input
        id="wd-lastname"
        value={profile.lastName ?? ""}
        placeholder="Last Name"
        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
        className={inputClass}
      />
      <input
        id="wd-email"
        value={profile.email ?? ""}
        type="email"
        placeholder="email"
        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
        className={inputClass}
      />
      <select
        id="wd-role"
        value={profile.role ?? "USER"}
        onChange={(e) => setProfile({ ...profile, role: e.target.value })}
        disabled={!canChangeRole}
        className={`${inputClass} bg-white disabled:bg-neutral-100`}
      >
        <option value="USER">User</option>
        <option value="ADMIN">Admin</option>
        <option value="FACULTY">Faculty</option>
        <option value="STUDENT">Student</option>
        <option value="TA">TA</option>
      </select>
      {error && (
        <div id="wd-profile-error" className="mb-2 text-sm text-red-600">
          {error}
        </div>
      )}
      <button
        id="wd-update-profile-btn"
        type="button"
        onClick={updateProfile}
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Update
      </button>
      <button
        id="wd-signout-btn"
        type="button"
        onClick={signout}
        className="mb-2 block w-full rounded bg-red-600 px-3 py-2 text-center text-white"
      >
        Sign out
      </button>
    </div>
  );
}
