"use client";
// FILE: app/labs/lab6/Users.tsx
// PURPOSE: Lab 6 demo of the users API: find all, filter by role or by part of a name,
//          create, edit (first name), and delete.
// DATA FLOW: Users -> (kambaz)/account/client.ts -> /api/users... -> Users DAO -> MongoDB "users"
import { useEffect, useState } from "react";
import * as client from "../../(kambaz)/account/client";
import type { User } from "../../(kambaz)/account/client";

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");

  const findAll = async () => setUsers(await client.findAllUsers());
  // ?role= on the server: exact match.
  const filterByRole = async (newRole: string) => {
    setRole(newRole);
    setUsers(newRole ? await client.findUsersByRole(newRole) : await client.findAllUsers());
  };
  // ?name= on the server: case-insensitive "contains" on first or last name.
  const filterByName = async (newName: string) => {
    setName(newName);
    setUsers(newName ? await client.findUsersByPartialName(newName) : await client.findAllUsers());
  };
  // Date.now() makes the username unique, since the server rejects duplicates.
  const createUser = async () => {
    const user = await client.createUser({
      username: `lab6user${Date.now()}`,
      password: "password123",
      firstName: "Lab",
      lastName: "Six",
      role: "STUDENT",
    });
    setUsers([...users, user]);
  };
  // Saves a new first name and swaps in the server's updated copy.
  const renameUser = async (user: User, firstName: string) => {
    const updated = await client.updateUser({ _id: user._id, firstName });
    setUsers(users.map((u) => (u._id === user._id ? updated : u)));
  };
  const deleteUser = async (userId: string) => {
    await client.deleteUser(userId);
    setUsers(users.filter((u) => u._id !== userId));
  };
  useEffect(() => {
    const load = async () => {
      setUsers(await client.findAllUsers());
    };
    load();
  }, []);

  return (
    <div id="wd-lab6-users">
      <h3 className="text-xl font-semibold">Users</h3>
      <div className="my-2 flex flex-wrap gap-2">
        <button type="button" id="wd-find-all-users" onClick={findAll} className="rounded bg-neutral-200 px-3 py-1.5">
          Find all
        </button>
        <select
          id="wd-filter-role"
          value={role}
          onChange={(e) => filterByRole(e.target.value)}
          className="rounded border border-neutral-300 px-2 py-1.5"
        >
          <option value="">All Roles</option>
          <option value="STUDENT">STUDENT</option>
          <option value="TA">TA</option>
          <option value="FACULTY">FACULTY</option>
          <option value="ADMIN">ADMIN</option>
        </select>
        <input
          id="wd-filter-name"
          placeholder="Filter by name"
          value={name}
          onChange={(e) => filterByName(e.target.value)}
          className="rounded border border-neutral-300 px-3 py-1.5"
        />
        <button type="button" id="wd-create-user" onClick={createUser} className="rounded bg-blue-600 px-3 py-1.5 text-white">
          Create
        </button>
      </div>
      <table className="text-sm">
        <thead>
          <tr>
            <th className="p-1 text-left">First name (edit, then click away)</th>
            <th className="p-1 text-left">Last name</th>
            <th className="p-1 text-left">Username</th>
            <th className="p-1 text-left">Role</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id}>
              <td className="p-1">
                <input
                  defaultValue={user.firstName}
                  onBlur={(e) => {
                    if (e.target.value !== user.firstName) renameUser(user, e.target.value);
                  }}
                  className="rounded border border-neutral-300 px-2"
                />
              </td>
              <td className="p-1">{user.lastName}</td>
              <td className="p-1">{user.username}</td>
              <td className="p-1">{user.role}</td>
              <td className="p-1">
                <button type="button" onClick={() => deleteUser(user._id)} className="rounded bg-red-600 px-2 py-0.5 text-white">
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
