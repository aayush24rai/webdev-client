"use client";
// FILE: app/(kambaz)/courses/[cid]/assignments/page.tsx
// PURPOSE: Assignments list for one course, with delete and a button to create a new one.
// DATA FLOW: this page -> courses/client.ts -> /api/courses/:cid/assignments, /api/assignments/:id
//            -> Assignments DAO -> MongoDB "assignments", cached in the Zustand store.
//
// HOW THIS SCREEN WORKS
// - State: `assignments` live in the Zustand store; `canEdit` = is the user faculty.
// - On load: fetches this course's assignments from the server.
// - "+ Assignment" (faculty only): opens the editor at .../assignments/new.
// - Trash icon (faculty only): asks to confirm, then deletes on the server.
import { useEffect } from "react";
import { FaPlus, FaSearch } from "react-icons/fa";
import { useParams, useRouter } from "next/navigation";
import AssignmentItem from "./AssignmentItem";
import { useAssignmentsStore } from "../../../store/assignmentsStore";
import * as client from "../../client";
import { useAccount, isFaculty } from "../../../account/AccountContext";
export default function Assignments() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const { assignments, setAssignments, deleteAssignment } = useAssignmentsStore();
  const { currentUser } = useAccount();
  // RUBRIC: Courses per User — faculty can edit course content; students cannot
  const canEdit = isFaculty(currentUser);
  // Load this course's assignments from the server.
  useEffect(() => {
    const fetchAssignments = async () => {
      setAssignments(await client.findAssignmentsForCourse(cid));
    };
    fetchAssignments();
  }, [cid, setAssignments]);
  // Asks first, deletes on the server, then removes it from the cache.
  const removeAssignment = async (aid: string) => {
    if (window.confirm("Are you sure you want to remove this assignment?")) {
      await client.deleteAssignment(aid);
      deleteAssignment(aid);
    }
  };
  return (
    <div id="wd-assignments">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            placeholder="Search for Assignments"
            id="wd-search-assignment"
            className="rounded border py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        {canEdit && (
          <div className="flex gap-2">
            <button
              id="wd-add-assignment-group"
              type="button"
              className="inline-flex items-center gap-1 rounded border px-3 py-1.5 text-sm"
            >
              <FaPlus /> Group
            </button>
            <button
              id="wd-add-assignment"
              type="button"
              onClick={() => router.push(`/courses/${cid}/assignments/new`)}
              className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            >
              <FaPlus /> Assignment
            </button>
          </div>
        )}
      </div>
      <h3
        id="wd-assignments-title"
        className="mb-3 flex items-center justify-between rounded bg-neutral-200 p-3 text-lg"
      >
        <span>ASSIGNMENTS 40% of Total</span>
        <button type="button" className="rounded border bg-white px-2 py-0.5 text-sm">
          <FaPlus />
        </button>
      </h3>
      <ul id="wd-assignment-list" className="m-0 list-none p-0">
        {assignments.map((assignment) => (
          <AssignmentItem
            key={assignment._id}
            cid={cid}
            aid={assignment._id}
            title={assignment.title}
            onDelete={canEdit ? removeAssignment : undefined}
            details={`Multiple Modules | Not available until ${assignment.availableDate ?? "-"} | Due ${assignment.dueDate ?? "-"} | ${assignment.points ?? 0} pts`}
          />
        ))}
      </ul>
    </div>
  );
}
