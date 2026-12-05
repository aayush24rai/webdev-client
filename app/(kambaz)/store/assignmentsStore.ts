// FILE: app/(kambaz)/store/assignmentsStore.ts
// PURPOSE: Zustand store that CACHES the current course's assignments from the server.
// WHO USES IT: courses/[cid]/assignments/page.tsx and AssignmentEditor.tsx.
// DATA FLOW: Assignments screens -> courses/client.ts -> server -> MongoDB, then setAssignments / addAssignment / ...
import { create } from "zustand";

// Field names match the server's assignment schema exactly.
export type Assignment = {
  _id: string;
  title: string;
  course: string;
  description?: string;
  points?: number;
  availableDate?: string; // "YYYY-MM-DD"
  dueDate?: string;
  untilDate?: string;
};

type AssignmentsState = {
  assignments: Assignment[];
  setAssignments: (assignments: Assignment[]) => void;
  addAssignment: (assignment: Assignment) => void;
  updateAssignment: (assignment: Assignment) => void;
  deleteAssignment: (assignmentId: string) => void;
};

export const useAssignmentsStore = create<AssignmentsState>((set) => ({
  assignments: [],
  setAssignments: (assignments) => set({ assignments }),
  // Append the assignment the SERVER created (with its real _id).
  addAssignment: (assignment) =>
    set((state) => ({ assignments: [...state.assignments, assignment] })),
  updateAssignment: (assignment) =>
    set((state) => ({
      assignments: state.assignments.map((a) => (a._id === assignment._id ? assignment : a)),
    })),
  deleteAssignment: (assignmentId) =>
    set((state) => ({
      assignments: state.assignments.filter((a) => a._id !== assignmentId),
    })),
}));
