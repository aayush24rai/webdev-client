"use client";
// FILE: app/(kambaz)/courses/[cid]/CourseShell.tsx
// PURPOSE: Frame around every course screen: course title breadcrumb plus course navigation.
// DATA FLOW: CourseShell -> courses/client.ts findCourseById -> GET /api/courses/:cid -> MongoDB
import { useEffect, useState, type ReactNode } from "react";
import { FaAlignJustify } from "react-icons/fa6";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import type { Course } from "../../store/coursesStore";
import * as client from "../client";
export default function CourseShell({
  cid,
  children,
}: {
  cid: string;
  children: ReactNode;
}) {
  // Load this course from the server (so a direct link or page refresh still shows its name).
  const [course, setCourse] = useState<Course | undefined>(undefined);
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setCourse(await client.findCourseById(cid));
      } catch {
        setCourse(undefined); // unknown course id: show the id only
      }
    };
    fetchCourse();
  }, [cid]);
  const [showNavigation, setShowNavigation] = useState(true);
  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <button
          type="button"
          id="wd-course-navigation-toggle"
          aria-label="Toggle course navigation"
          onClick={() => setShowNavigation(!showNavigation)}
          className="me-4 mb-1 inline align-middle"
        >
          <FaAlignJustify className="inline text-xl" />
        </button>
        <Breadcrumb course={course} />
        <span id="wd-course-id" className="ms-2 text-base font-normal text-neutral-500">
          ({course?._id ?? cid})
        </span>
      </h2>
      <hr className="my-3" />
      <div className="flex gap-4">
        {showNavigation && (
          <div className="hidden w-[140px] shrink-0 md:block">
            <CourseNavigation cid={cid} />
          </div>
        )}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
