"use client";
// FILE: app/(kambaz)/courses/[cid]/people/PeopleTable.tsx
// PURPOSE: Table of people (name, login, section, role, activity). Clicking a name opens
//          PeopleDetails to edit or delete that person.
// WHO USES IT: the course People page (people/table/page.tsx) and the ADMIN Users screen
//              (account/users/page.tsx). The parent fetches the users and passes them in.
// DATA FLOW: parent screen -> client.ts -> server -> MongoDB -> users prop -> THIS TABLE
import { useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import PeopleDetails from "./PeopleDetails";
import type { User } from "../../../account/client";

export default function PeopleTable({
  users = [],
  fetchUsers,
}: {
  users?: User[];
  fetchUsers?: () => void; // called after the details panel closes, to reload the list
}) {
  // Which user's details panel is open (null = none).
  const [showUserId, setShowUserId] = useState<string | null>(null);
  return (
    <div id="wd-people-table" className="overflow-x-auto">
      {showUserId && (
        <PeopleDetails
          uid={showUserId}
          onClose={() => {
            setShowUserId(null);
            fetchUsers?.(); // the user may have been renamed or deleted
          }}
        />
      )}
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Name</th>
            <th className="p-2">Login ID</th>
            <th className="p-2">Section</th>
            <th className="p-2">Role</th>
            <th className="p-2">Last Activity</th>
            <th className="p-2">Total Activity</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id} className="odd:bg-neutral-50">
              <td className="wd-full-name p-2 text-nowrap">
                <button
                  type="button"
                  onClick={() => setShowUserId(user._id)}
                  className="text-left text-red-700 hover:underline"
                >
                  <FaUserCircle className="me-2 inline text-4xl text-neutral-500" />
                  <span className="wd-first-name">{user.firstName}</span>{" "}
                  <span className="wd-last-name">{user.lastName}</span>
                </button>
              </td>
              <td className="wd-login-id p-2">{user.loginId}</td>
              <td className="wd-section p-2">{user.section}</td>
              <td className="wd-role p-2">{user.role}</td>
              {/* Dates come back as ISO strings; the first 10 characters are YYYY-MM-DD. */}
              <td className="wd-last-activity p-2">{user.lastActivity?.slice(0, 10)}</td>
              <td className="wd-total-activity p-2">{user.totalActivity}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
