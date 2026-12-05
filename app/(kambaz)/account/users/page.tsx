"use client";
// FILE: app/(kambaz)/account/users/page.tsx
// PURPOSE: ADMIN-only Users screen: list everyone, filter by role or name, add a user,
//          and (through PeopleTable/PeopleDetails) edit or delete one.
// DATA FLOW: this page -> account/client.ts -> /api/users?role=&name= -> Users DAO -> MongoDB
import { useCallback, useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import PeopleTable from "../../courses/[cid]/people/PeopleTable";
import * as client from "../client";
import { useAccount, type User } from "../AccountContext";

export default function Users() {
  const { currentUser } = useAccount();
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");

  // Asks the server for the right list: by role, by name, or everyone.
  const fetchUsers = useCallback(async () => {
    if (role) setUsers(await client.findUsersByRole(role));
    else if (name) setUsers(await client.findUsersByPartialName(name));
    else setUsers(await client.findAllUsers());
  }, [role, name]);
  // Re-runs whenever the role or name filter changes.
  useEffect(() => {
    const load = async () => {
      await fetchUsers();
    };
    load();
  }, [fetchUsers]);

  // Creates a placeholder user; click their name afterwards to rename them.
  // Date.now() keeps the username unique (the server rejects duplicates).
  const createUser = async () => {
    const user = await client.createUser({
      firstName: "New",
      lastName: `User${users.length + 1}`,
      username: `newuser${Date.now()}`,
      password: "password123",
      section: "S101",
      role: "STUDENT",
    });
    setUsers([...users, user]);
  };

  // DEMO NOTE: this screen is hidden from the menu for non-admins; this check also blocks direct visits.
  if (currentUser?.role !== "ADMIN") {
    return <div id="wd-account-users">Only administrators can view this page.</div>;
  }
  return (
    <div id="wd-account-users">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h3 className="me-auto text-2xl font-semibold">Users</h3>
        <input
          id="wd-filter-by-name"
          placeholder="Search people"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setRole(""); // one filter at a time keeps the logic simple
          }}
          className="rounded border border-neutral-300 px-3 py-1.5"
        />
        <select
          id="wd-filter-by-role"
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setName("");
          }}
          className="rounded border border-neutral-300 bg-white px-3 py-1.5"
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </select>
        <button
          type="button"
          onClick={createUser}
          className="wd-add-people inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-white"
        >
          <FaPlus /> Users
        </button>
      </div>
      <PeopleTable users={users} fetchUsers={fetchUsers} />
    </div>
  );
}
