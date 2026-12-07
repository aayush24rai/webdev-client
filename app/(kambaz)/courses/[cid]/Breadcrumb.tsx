"use client";
// FILE: app/(kambaz)/courses/[cid]/Breadcrumb.tsx
// PURPOSE: The "Course name > Section" title above every course screen.
// WHO USES IT: CourseShell.tsx.
// DATA FLOW: the URL (usePathname) -> the section name; the course comes from CourseShell.
import { usePathname } from "next/navigation";

// Props: the course (undefined while it is still loading).
export default function Breadcrumb({
  course,
}: {
  course: { name: string } | undefined;
}) {
  const pathname = usePathname() ?? "";
  // "/courses/RS101/quizzes/<quiz id>/edit" splits into ["", "courses", "RS101", "quizzes", ...].
  // Index 3 is always the course section, so deeper pages (a quiz, an assignment) still say
  // "Quizzes" or "Assignments" instead of showing an id.
  const section = pathname.split("/")[3] ?? "";
  const label = section.charAt(0).toUpperCase() + section.slice(1);
  return (
    <span>
      {course?.name} &gt; {label}
    </span>
  );
}
