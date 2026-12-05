"use client";
// FILE: app/labs/lab6/Connection.tsx
// PURPOSE: Lab 6 demo: shows whether the Node server is connected to MongoDB.
// DATA FLOW: button -> lab6/client.ts fetchStatus -> GET /lab6/status -> mongoose.connection.readyState
import { useEffect, useState } from "react";
import * as client from "./client";

export default function ConnectionStatus() {
  const [status, setStatus] = useState<client.Status | null>(null);
  const [error, setError] = useState("");
  // Asks the server for its database status; a network error means the server is down or asleep.
  const readStatus = async () => {
    try {
      setStatus(await client.fetchStatus());
      setError("");
    } catch {
      setError("Could not reach the server. Free Render servers sleep; try again in a minute.");
    }
  };
  // Check once when the page opens.
  useEffect(() => {
    const load = async () => {
      await readStatus();
    };
    load();
  }, []);
  return (
    <div id="wd-lab6-connection">
      <h3 className="text-xl font-semibold">Database Connection</h3>
      <p>Checks the server&apos;s database connection status.</p>
      <button
        type="button"
        id="wd-read-connection-status"
        onClick={readStatus}
        className="my-2 rounded bg-blue-600 px-3 py-1.5 text-white"
      >
        Read connection status
      </button>
      {status && (
        <ul className="list-disc pl-6">
          <li id="wd-mongo-status">
            MongoDB connected:{" "}
            <b className={status.mongo ? "text-green-700" : "text-red-600"}>
              {status.mongo ? "yes" : "no"}
            </b>{" "}
            (readyState {status.readyState})
          </li>
          <li>Database: {status.database}</li>
          <li>DATABASE_CONNECTION_STRING set: {status.databaseConnectionStringSet ? "yes" : "no"}</li>
          {status.note && <li className="text-red-600">{status.note}</li>}
        </ul>
      )}
      {error && <p className="text-red-600">{error}</p>}
    </div>
  );
}
