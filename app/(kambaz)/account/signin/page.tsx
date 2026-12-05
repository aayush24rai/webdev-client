"use client";
// FILE: app/(kambaz)/account/signin/page.tsx
// PURPOSE: Sign in screen. Sends the username/password to the server; on success the server
//          stores the user in its session and we store it in AccountContext.
// DATA FLOW: Signin -> account/client.ts signin() -> POST /api/users/signin -> Users DAO -> MongoDB
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import * as client from "../client";
import { useAccount } from "../AccountContext";

export default function Signin() {
  // DEMO NOTE: these defaults pre-fill a seeded login; change them to sign in as someone else.
  const [credentials, setCredentials] = useState({
    username: "iron_man",
    password: "stark123",
  });
  const [error, setError] = useState("");
  const { setCurrentUser } = useAccount();
  const router = useRouter();
  // Asks the server to check the credentials. A wrong password makes axios throw (401).
  const signin = async () => {
    try {
      const user = await client.signin(credentials);
      setCurrentUser(user);
      router.push("/dashboard");
    } catch {
      setError("Invalid username or password");
    }
  };
  return (
    <div id="wd-signin-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Sign in</h1>
      <input
        id="wd-username"
        placeholder="username"
        value={credentials.username}
        onChange={(e) =>
          setCredentials({ ...credentials, username: e.target.value })
        }
        className="wd-username mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />
      <input
        id="wd-password"
        placeholder="password"
        type="password"
        value={credentials.password}
        onChange={(e) =>
          setCredentials({ ...credentials, password: e.target.value })
        }
        className="wd-password mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />
      <label htmlFor="wd-ai-signin-note" className="mb-1 block text-sm">
        Sample note
      </label>
      <input
        id="wd-ai-signin-note"
        placeholder="sample note"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />
      {error && (
        <div id="wd-signin-error" className="mb-2 text-sm text-red-600">
          {error}
        </div>
      )}
      <button
        id="wd-signin-btn"
        type="button"
        onClick={signin}
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Sign in
      </button>
      <Link id="wd-signup-link" href="/account/signup">
        Sign up
      </Link>
    </div>
  );
}
