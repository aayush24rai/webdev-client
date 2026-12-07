"use client";
// FILE: app/(kambaz)/dashboard/enroll/page.tsx
// PURPOSE: "Enroll in courses": every course, each with an Enroll or Unenroll button.
//          Linked from the Dashboard, which itself only shows MY courses.
// DATA FLOW: Enroll page -> courses/client.ts -> GET /api/courses, GET /api/users/current/courses,
//            POST/DELETE /api/users/:uid/courses/:cid -> Courses + Enrollments DAOs -> MongoDB
//
// HOW THIS SCREEN WORKS
// - State: `allCourses` = every course; `enrolledIds` = ids of the courses I am in.
// - On load: reload() fetches both lists from the server.
// - Enroll / Unenroll: changes my enrollment on the server, then reload() so the button flips.
// - "Back to Dashboard": returns to my courses, where a newly enrolled course now appears.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Course } from "../../store/coursesStore";
import { useAccount } from "../../account/AccountContext";
import * as client from "../../courses/client";

export default function EnrollInCourses() {
  const { currentUser } = useAccount();
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);

  // Loads every course and the ids of the courses I am enrolled in.
  const reload = useCallback(async () => {
    if (!currentUser) return;
    setAllCourses(await client.fetchAllCourses());
    const myCourses: Course[] = await client.findMyCourses();
    setEnrolledIds(myCourses.map((course) => course._id));
  }, [currentUser]);
  // Run reload when the page opens and whenever the signed-in user changes.
  useEffect(() => {
    const load = async () => {
      await reload();
    };
    load();
  }, [reload]);

  // Enrolls me if I am not in the course, unenrolls me if I am, then refreshes the list.
  // RUBRIC: Courses per User — students can enroll in a course
  const toggleEnrollment = async (courseId: string) => {
    if (!currentUser) return;
    if (enrolledIds.includes(courseId)) {
      await client.unenrollFromCourse(currentUser._id, courseId);
    } else {
      await client.enrollIntoCourse(currentUser._id, courseId);
    }
    await reload();
  };

  if (!currentUser) {
    return <p>Please <Link href="/account/signin">sign in</Link> to enroll in courses.</p>;
  }
  return (
    <div id="wd-enroll-courses" className="max-w-3xl">
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Enroll in courses</h1>
        <Link href="/dashboard" id="wd-back-to-dashboard">Back to Dashboard</Link>
      </div>
      <ul className="m-0 list-none divide-y rounded border p-0">
        {allCourses.map((course) => {
          const enrolled = enrolledIds.includes(course._id);
          return (
            <li key={course._id} className="wd-enroll-course flex items-center justify-between gap-2 p-3">
              <span>
                <b>{course.number}</b> {course.name}
              </span>
              <button
                type="button"
                id={`wd-enroll-${course._id}`}
                onClick={() => toggleEnrollment(course._id)}
                className={`rounded px-3 py-1.5 text-sm font-medium text-white ${enrolled ? "bg-red-600" : "bg-green-600"}`}
              >
                {enrolled ? "Unenroll" : "Enroll"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
