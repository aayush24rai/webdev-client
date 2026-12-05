"use client";
// FILE: app/(kambaz)/dashboard/CourseCard.tsx
// PURPOSE: One course card on the Dashboard with Go, Enroll/Unenroll, Delete, and Edit buttons.
// WHO USES IT: dashboard/page.tsx.
// DATA FLOW: Enroll/Unenroll -> courses/client.ts -> POST/DELETE /api/users/:uid/courses/:cid
//            -> Enrollments DAO -> MongoDB, then onChange() makes the Dashboard reload.
import Link from "next/link";
import Image from "next/image";
import type { Course } from "../store/coursesStore";
import { useAccount } from "../account/AccountContext";
import * as client from "../courses/client";
export default function CourseCard({
  course,
  onEdit,
  onDelete,
  enrolled,
  onChange,
}: {
  course: Course;
  onEdit: (course: Course) => void;
  onDelete: (courseId: string) => void;
  enrolled: boolean | null; // null = nobody signed in, so no Enroll button
  onChange: () => void; // tells the Dashboard to reload after enrolling/unenrolling
}) {
  const { _id, name, description, image } = course;
  const { currentUser } = useAccount();
  // Enrolls or unenrolls the signed-in user, then asks the Dashboard to reload.
  const toggleEnrollment = async () => {
    if (!currentUser) return;
    if (enrolled) await client.unenrollFromCourse(currentUser._id, _id);
    else await client.enrollIntoCourse(currentUser._id, _id);
    onChange();
  };
  return (
    <div className="wd-dashboard-course w-[300px] max-w-full overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
      <Link
        href={`/courses/${_id}/home`}
        className="wd-dashboard-course-link block text-neutral-900 no-underline"
      >
        <Image
          src={image || "/images/reactjs.jpg"}
          width={300}
          height={160}
          alt={name}
          className="h-40 w-full object-cover"
        />
        <div className="p-4">
          <h5 className="wd-dashboard-course-title m-0 mb-2 truncate text-lg font-semibold whitespace-nowrap">
            {name}
          </h5>
          <p className="wd-dashboard-course-description m-0 mb-3 h-[100px] overflow-hidden text-sm text-neutral-600">
            {description}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
            >
              Go
            </button>
            {enrolled !== null && (
              <button
                type="button"
                id="wd-enrollment-click"
                onClick={(event) => {
                  event.preventDefault(); // the card is a link; don't navigate
                  toggleEnrollment();
                }}
                className={`rounded px-3 py-1.5 text-sm font-medium text-white ${
                  enrolled ? "bg-red-600" : "bg-green-600"
                }`}
              >
                {enrolled ? "Unenroll" : "Enroll"}
              </button>
            )}
            <button
              type="button"
              id="wd-delete-course-click"
              onClick={(event) => {
                event.preventDefault();
                onDelete(_id);
              }}
              className="ms-auto rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            >
              Delete
            </button>
            <button
              type="button"
              id="wd-edit-course-click"
              onClick={(event) => {
                event.preventDefault();
                onEdit(course);
              }}
              className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium text-neutral-900"
            >
              Edit
            </button>
          </div>
        </div>
      </Link>
    </div>
  );
}
