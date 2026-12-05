// FILE: app/(kambaz)/store/coursesStore.ts
// PURPOSE: Zustand store that CACHES the courses the server sent us. MongoDB is the source
//          of truth; this store only remembers the last list so screens can share it.
// WHO USES IT: dashboard/page.tsx.
// DATA FLOW: React screen -> courses/client.ts -> server -> MongoDB, then the screen calls setCourses(list).
import { create } from "zustand";

// Dates arrive from MongoDB as ISO strings like "2026-01-10T00:00:00.000Z".
export type Course = {
  _id: string;
  name: string;
  number?: string;
  startDate?: string;
  endDate?: string;
  department?: string;
  credits?: number;
  description?: string;
  image?: string;
  term?: string;
};

type CoursesState = {
  courses: Course[];
  setCourses: (courses: Course[]) => void;
  addCourse: (course: Course) => void;
  updateCourse: (course: Course) => void;
  deleteCourse: (courseId: string) => void;
};

export const useCoursesStore = create<CoursesState>((set) => ({
  courses: [], // empty until a screen loads courses from the server
  // Replace the whole cached list with what the server returned.
  setCourses: (courses) => set({ courses }),
  // Append the course object the SERVER returned (it has the real _id).
  addCourse: (course) => set((state) => ({ courses: [...state.courses, course] })),
  // Swap in the server's updated copy of one course.
  updateCourse: (course) =>
    set((state) => ({
      courses: state.courses.map((c) => (c._id === course._id ? course : c)),
    })),
  // Drop a course the server just deleted.
  deleteCourse: (courseId) =>
    set((state) => ({ courses: state.courses.filter((c) => c._id !== courseId) })),
}));
