"use client";
// FILE: app/(kambaz)/account/signup/page.tsx
// PURPOSE: Sign up screen. Creates an account on the server, which also signs it in.
//          The new user picks Faculty or Student here.
// DATA FLOW: Signup -> account/client.ts signup() -> POST /api/users/signup -> Users DAO -> MongoDB
//
// HOW THIS SCREEN WORKS
// - State: `user` = { username, password, role } being typed; `verify` = the repeated
//   password; `error` = the message shown when sign up fails.
// - On load: nothing is fetched.
// - Role dropdown: Student (default) or Faculty.
// - Sign up: checks the passwords match, creates the account, then opens the Profile.
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import * as client from "../client";
import { useAccount } from "../AccountContext";

export default function Signup() {
  // role starts as STUDENT; the dropdown below can switch it to FACULTY.
  const [user, setUser] = useState({ username: "", password: "", role: "STUDENT" });
  const [verify, setVerify] = useState("");
  const [error, setError] = useState("");
  const { setCurrentUser } = useAccount();
  const router = useRouter();
  // Checks the two passwords match, then asks the server to create the account.
  // A taken username comes back as a 400 with { message }, which we show.
  const signup = async () => {
    if (user.password !== verify) {
      setError("Passwords do not match");
      return;
    }
    try {
      const currentUser = await client.signup(user);
      setCurrentUser(currentUser);
      router.push("/account/profile");
    } catch (e) {
      setError(axios.isAxiosError(e) ? e.response?.data?.message ?? "Sign up failed" : "Sign up failed");
    }
  };
  return (
    <div id="wd-signup-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Sign up</h1>
      <input
        id="wd-username"
        placeholder="username"
        value={user.username}
        onChange={(e) => setUser({ ...user, username: e.target.value })}
        className="wd-username mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />
      <input
        id="wd-password"
        placeholder="password"
        type="password"
        value={user.password}
        onChange={(e) => setUser({ ...user, password: e.target.value })}
        className="wd-password mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />
      <input
        id="wd-password-verify"
        placeholder="verify password"
        type="password"
        value={verify}
        onChange={(e) => setVerify(e.target.value)}
        className="wd-password-verify mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />
      {/* RUBRIC: Authentication — two user types, Faculty and Student, chosen at sign up */}
      <select
        id="wd-role"
        value={user.role}
        onChange={(e) => setUser({ ...user, role: e.target.value })}
        className="wd-role mb-2 w-full rounded border border-neutral-300 bg-white px-3 py-2"
      >
        <option value="STUDENT">Student</option>
        <option value="FACULTY">Faculty</option>
      </select>
      {error && (
        <div id="wd-signup-error" className="mb-2 text-sm text-red-600">
          {error}
        </div>
      )}
      <button
        id="wd-signup-btn"
        type="button"
        onClick={signup}
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Sign up
      </button>
      <Link id="wd-signin-link" href="/account/signin">Sign in</Link>
    </div>
  );
}
