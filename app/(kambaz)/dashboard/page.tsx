"use client";
// FILE: app/(kambaz)/dashboard/page.tsx
// PURPOSE: Dashboard: the course form (add/update), the list of course cards, and the
//          Enrollments toggle that shows every course with Enroll/Unenroll buttons.
// DATA FLOW: Dashboard -> courses/client.ts -> /api/courses, /api/users/current/courses
//            -> Courses + Enrollments DAOs -> MongoDB, then reload() refreshes the screen.
import { useCallback, useEffect, useState } from "react";
import CourseCard from "./CourseCard";
import { useCoursesStore, type Course } from "../store/coursesStore";
import { useAccount } from "../account/AccountContext";
import * as client from "../courses/client";

// Starting values for the New Course form. The server assigns the real _id.
const emptyCourse: Course = {
  _id: "0",
  name: "New Course",
  number: "New Number",
  startDate: "2023-09-10",
  endDate: "2023-12-15",
  department: "D123",
  credits: 4,
  description: "New Description",
  image: "/images/reactjs.jpg",
  term: "Fall 2023",
};

const inputClass = "w-full rounded border border-neutral-300 px-3 py-2";

export default function Dashboard() {
  const { courses, setCourses } = useCoursesStore();
  const { currentUser } = useAccount();
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [showAll, setShowAll] = useState(false);
  // _ids of the courses the signed-in user is enrolled in (from the server).
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);

  // Reloads everything from the server: all courses, then "my" courses if signed in.
  // Every button below calls the server first and then reload(), so the screen always
  // shows what MongoDB really holds.
  const reload = useCallback(async () => {
    setCourses(await client.fetchAllCourses());
    if (currentUser) {
      try {
        const myCourses: Course[] = await client.findMyCourses();
        setEnrolledIds(myCourses.map((c) => c._id));
      } catch {
        // 401: the server forgot our session (e.g. it restarted). Show no enrollments.
        setEnrolledIds([]);
      }
    } else {
      setEnrolledIds([]);
    }
  }, [currentUser, setCourses]);
  // Run reload when the page opens and whenever the signed-in user changes.
  useEffect(() => {
    const load = async () => {
      await reload();
    };
    load();
  }, [reload]);

  const isEnrolled = (courseId: string) => enrolledIds.includes(courseId);
  // Signed out: show every course. Signed in: show only enrolled courses
  // unless the Enrollments toggle is on.
  // DEMO NOTE: to always show every course, replace this with `const visibleCourses = courses;`.
  const visibleCourses =
    currentUser && !showAll ? courses.filter((c) => isEnrolled(c._id)) : courses;

  // Sends the form to the server. We drop the placeholder _id so the server makes a real one;
  // the server also enrolls the signed-in creator.
  const addNewCourse = async () => {
    const { _id, ...newCourse } = course;
    void _id;
    await client.createCourse(newCourse);
    await reload();
  };
  // Saves the course currently loaded in the form (picked with a card's Edit button).
  const onUpdateCourse = async () => {
    if (course._id === emptyCourse._id) return; // nothing picked with Edit yet
    await client.updateCourse(course);
    await reload();
  };
  const removeCourse = async (courseId: string) => {
    await client.deleteCourse(courseId);
    await reload();
  };
  // <input type="date"> needs "YYYY-MM-DD"; MongoDB sends "YYYY-MM-DDT00:00:00.000Z".
  const dateOnly = (date?: string) => (date ?? "").slice(0, 10);

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title" className="text-3xl font-semibold">
        Dashboard
      </h1>
      <hr className="my-3" />
      <div id="wd-dashboard-course-form" className="mb-4 max-w-2xl">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h5 className="text-lg font-semibold">New Course</h5>
          <div className="flex gap-2">
            <button
              type="button"
              id="wd-add-new-course-click"
              onClick={addNewCourse}
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
            >
              Add
            </button>
            <button
              type="button"
              id="wd-update-course-click"
              onClick={onUpdateCourse}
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
            onChange={(e) =>
              setCourse({ ...course, startDate: e.target.value })
            }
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
            onChange={(e) =>
              setCourse({ ...course, description: e.target.value })
            }
            className={`${inputClass} sm:col-span-2`}
          />
        </div>
      </div>
      <hr className="my-3" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="wd-dashboard-published" className="text-2xl">
          Published Courses ({visibleCourses.length})
        </h2>
        {currentUser && (
          <button
            type="button"
            id="wd-enrollments-toggle"
            onClick={() => setShowAll(!showAll)}
            className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            {showAll ? "My Courses" : "Enrollments"}
          </button>
        )}
      </div>
      <hr className="my-3" />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {visibleCourses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            onEdit={setCourse}
            onDelete={removeCourse}
            enrolled={currentUser ? isEnrolled(c._id) : null}
            onChange={reload}
          />
        ))}
      </div>
    </div>
  );
}
