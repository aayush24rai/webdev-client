"use client";
// FILE: app/(kambaz)/courses/[cid]/people/PeopleDetails.tsx
// PURPOSE: Side panel for one person: shows their details, lets you rename them, change
//          their role, or delete them.
// WHO USES IT: PeopleTable.tsx, when a name is clicked.
// DATA FLOW: PeopleDetails -> account/client.ts findUserById/updateUser/deleteUser
//            -> /api/users/:uid -> Users DAO -> MongoDB
import { useEffect, useState } from "react";
import { FaPencil, FaCheck } from "react-icons/fa6";
import { FaUserCircle } from "react-icons/fa";
import { IoCloseSharp } from "react-icons/io5";
import * as client from "../../../account/client";
import type { User } from "../../../account/client";
import { useAccount } from "../../../account/AccountContext";

export default function PeopleDetails({
  uid,
  onClose,
}: {
  uid: string | null;
  onClose: () => void;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const { currentUser } = useAccount();
  // Only an ADMIN may rename, change the role of, or delete another person (the server
  // refuses everyone else with 403), so the controls are shown to admins only.
  const canEdit = currentUser?.role === "ADMIN";

  // Load this person from the server whenever the uid changes.
  useEffect(() => {
    if (!uid) return;
    const fetchUser = async () => {
      const found = await client.findUserById(uid);
      setUser(found);
      setName(`${found.firstName ?? ""} ${found.lastName ?? ""}`.trim());
    };
    fetchUser();
  }, [uid]);

  // Splits "First Last" into two fields and saves them. The panel then closes so the
  // table reloads with the new name.
  const saveUser = async () => {
    if (!user) return;
    const [firstName, ...rest] = name.trim().split(" ");
    await client.updateUser({ _id: user._id, firstName, lastName: rest.join(" ") });
    setEditing(false);
    onClose();
  };
  // DEMO NOTE: role changes save immediately; to add a confirm step, wrap this in window.confirm.
  const saveRole = async (role: string) => {
    if (!user) return;
    setUser(await client.updateUser({ _id: user._id, role }));
  };
  const deleteUser = async () => {
    if (!user) return;
    await client.deleteUser(user._id);
    onClose();
  };

  if (!uid || !user) return null;
  return (
    <div className="wd-people-details fixed top-0 right-0 z-50 h-full w-80 overflow-y-auto border-l border-neutral-300 bg-white p-4 shadow-lg">
      <button type="button" onClick={onClose} className="wd-close-details float-right text-2xl" aria-label="Close">
        <IoCloseSharp />
      </button>
      <div className="mb-3 text-center">
        <FaUserCircle className="inline text-8xl text-neutral-500" />
      </div>
      <div className="mb-3 text-xl text-red-700">
        {!editing && (
          <span className="wd-name">
            {user.firstName} {user.lastName}
            {canEdit && (
              <button type="button" onClick={() => setEditing(true)} className="wd-edit ms-2 text-base" aria-label="Edit name">
                <FaPencil className="inline" />
              </button>
            )}
          </span>
        )}
        {editing && (
          <span className="flex items-center gap-2">
            <input
              className="wd-edit-name w-full rounded border border-neutral-300 px-2 py-1 text-base text-neutral-900"
              value={name}
              autoFocus
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveUser();
              }}
            />
            <button type="button" onClick={saveUser} className="wd-save text-base text-green-600" aria-label="Save name">
              <FaCheck />
            </button>
          </span>
        )}
      </div>
      <div className="mb-1">
        <b>Roles:</b>{" "}
        <select
          className="wd-roles rounded border border-neutral-300 px-1"
          value={user.role}
          disabled={!canEdit}
          onChange={(e) => saveRole(e.target.value)}
        >
          <option value="STUDENT">STUDENT</option>
          <option value="TA">TA</option>
          <option value="FACULTY">FACULTY</option>
          <option value="ADMIN">ADMIN</option>
          <option value="USER">USER</option>
        </select>
      </div>
      <div className="mb-1"><b>Login ID:</b> <span className="wd-login-id">{user.loginId}</span></div>
      <div className="mb-1"><b>Section:</b> <span className="wd-section">{user.section}</span></div>
      <div className="mb-3"><b>Total Activity:</b> <span className="wd-total-activity">{user.totalActivity}</span></div>
      <hr className="mb-3" />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className="wd-cancel rounded bg-neutral-200 px-3 py-1.5">
          Cancel
        </button>
        {canEdit && (
          <button type="button" onClick={deleteUser} className="wd-delete rounded bg-red-600 px-3 py-1.5 text-white">
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
