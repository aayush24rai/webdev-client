"use client";
// FILE: app/(kambaz)/dashboard/CourseForm.tsx
// PURPOSE: The New Course form (name, number, dates, description) with Add and Update buttons.
//          Only faculty see it; the Dashboard decides that.
// WHO USES IT: dashboard/page.tsx, which owns the `course` state and the server calls.
// DATA FLOW: typing -> setCourse (Dashboard state); Add/Update -> Dashboard's functions -> courses/client.ts
import type { Course } from "../store/coursesStore";

const inputClass = "w-full rounded border border-neutral-300 px-3 py-2";

// <input type="date"> needs "YYYY-MM-DD"; MongoDB sends "YYYY-MM-DDT00:00:00.000Z".
const dateOnly = (date?: string) => (date ?? "").slice(0, 10);

// Props: the course being edited, a setter for it, and the two button actions.
export default function CourseForm({
  course,
  setCourse,
  onAdd,
  onUpdate,
}: {
  course: Course;
  setCourse: (course: Course) => void;
  onAdd: () => void;
  onUpdate: () => void;
}) {
  return (
    <div id="wd-dashboard-course-form" className="mb-4 max-w-2xl">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h5 className="text-lg font-semibold">New Course</h5>
        <div className="flex gap-2">
          <button
            type="button"
            id="wd-add-new-course-click"
            onClick={onAdd}
            className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            Add
          </button>
          <button
            type="button"
            id="wd-update-course-click"
            onClick={onUpdate}
            className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium text-neutral-900"
          >
            Update
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <input
          id="wd-course-name"
          aria-label="Course name"
          placeholder="Course name"
          value={course.name}
          onChange={(e) => setCourse({ ...course, name: e.target.value })}
          className={inputClass}
        />
        <input
          id="wd-course-number"
          aria-label="Course number"
          placeholder="Course number"
          value={course.number}
          onChange={(e) => setCourse({ ...course, number: e.target.value })}
          className={inputClass}
        />
        <input
          id="wd-course-start-date"
          aria-label="Start date"
          type="date"
          value={dateOnly(course.startDate)}
          onChange={(e) => setCourse({ ...course, startDate: e.target.value })}
          className={inputClass}
        />
        <input
          id="wd-course-end-date"
          aria-label="End date"
          type="date"
          value={dateOnly(course.endDate)}
          onChange={(e) => setCourse({ ...course, endDate: e.target.value })}
          className={inputClass}
        />
        <textarea
          id="wd-course-description"
          aria-label="Course description"
          placeholder="Course description"
          value={course.description}
          onChange={(e) => setCourse({ ...course, description: e.target.value })}
          className={`${inputClass} sm:col-span-2`}
        />
      </div>
    </div>
  );
}
