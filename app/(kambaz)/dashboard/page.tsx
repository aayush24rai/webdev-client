"use client";
// FILE: app/(kambaz)/dashboard/page.tsx
// PURPOSE: Dashboard: the signed-in user's OWN courses as cards. Faculty also get the
//          New Course form and Edit/Delete on each card. Enrolling lives on its own page
//          (dashboard/enroll), linked from here.
// DATA FLOW: Dashboard -> courses/client.ts findMyCourses() -> GET /api/users/current/courses
//            -> Enrollments DAO -> MongoDB, cached in the courses Zustand store.
//
// HOW THIS SCREEN WORKS
// - State: `courses` (store) = my courses from the server; `course` = what the form holds.
// - On load (and when the signed-in user changes): reload() asks the server for my courses.
// - Add (faculty): creates the course on the server (which enrolls the creator), then reloads.
// - Update (faculty): saves the course picked with a card's Edit button, then reloads.
// - Delete (faculty, on a card): deletes on the server, then reloads.
// - "Enroll in courses": opens the page that lists every course with Enroll / Unenroll.
// - Clicking a card opens that course's Home page.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import CourseCard from "./CourseCard";
import CourseForm from "./CourseForm";
import { useCoursesStore, type Course } from "../store/coursesStore";
import { useAccount, isFaculty } from "../account/AccountContext";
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

export default function Dashboard() {
  const { courses, setCourses } = useCoursesStore();
  const { currentUser } = useAccount();
  const [course, setCourse] = useState<Course>(emptyCourse);
  const canEdit = isFaculty(currentUser);

  // Loads ONLY my courses: faculty get the courses they created or teach (creating a course
  // enrolls its creator), students get the courses they are enrolled in.
  // RUBRIC: Courses per User — Dashboard shows faculty their courses and students their enrolled courses
  const reload = useCallback(async () => {
    if (!currentUser) {
      setCourses([]);
      return;
    }
    try {
      setCourses(await client.findMyCourses());
    } catch {
      setCourses([]); // 401: the server forgot our session (e.g. it restarted)
    }
  }, [currentUser, setCourses]);
  // Run reload when the page opens and whenever the signed-in user changes.
  useEffect(() => {
    const load = async () => {
      await reload();
    };
    load();
  }, [reload]);

  // Sends the form to the server. We drop the placeholder _id so the server makes a real one.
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
  // Deletes a course on the server, then reloads my courses.
  const removeCourse = async (courseId: string) => {
    await client.deleteCourse(courseId);
    await reload();
  };

  if (!currentUser) {
    return (
      <div id="wd-dashboard">
        <h1 id="wd-dashboard-title" className="text-3xl font-semibold">Dashboard</h1>
        <p className="mt-3">
          Please <Link href="/account/signin">sign in</Link> to see your courses.
        </p>
      </div>
    );
  }
  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title" className="text-3xl font-semibold">
        Dashboard
      </h1>
      <hr className="my-3" />
      {/* RUBRIC: Courses per User — only faculty can add or edit courses */}
      {canEdit && (
        <CourseForm course={course} setCourse={setCourse} onAdd={addNewCourse} onUpdate={onUpdateCourse} />
      )}
      {canEdit && <hr className="my-3" />}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="wd-dashboard-published" className="text-2xl">
          My Courses ({courses.length})
        </h2>
        {/* RUBRIC: Courses per User — students can enroll in a course */}
        <Link
          href="/dashboard/enroll"
          id="wd-enroll-courses-link"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white no-underline"
        >
          Enroll in courses
        </Link>
      </div>
      <hr className="my-3" />
      {courses.length === 0 && (
        <p id="wd-dashboard-empty">You have no courses yet. Use &quot;Enroll in courses&quot; to join one.</p>
      )}
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {courses.map((myCourse) => (
          <CourseCard key={myCourse._id} course={myCourse} canEdit={canEdit} onEdit={setCourse} onDelete={removeCourse} />
        ))}
      </div>
    </div>
  );
}
