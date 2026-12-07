"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/QuizContextMenu.tsx
// PURPOSE: The ⋮ (three dots) menu on a quiz row: Edit, Delete, Publish/Unpublish, and Sort.
//          Faculty only (the row decides that).
// WHO USES IT: quizzes/QuizListItem.tsx.
// DATA FLOW: a menu item -> the Quiz List's function (delete / publish / sort) -> courses/client.ts -> server
import { useState } from "react";
import { useRouter } from "next/navigation";
import { IoEllipsisVertical } from "react-icons/io5";
import { type Quiz, type SortField } from "./quizHelpers";

const itemClass = "block w-full px-4 py-2 text-left text-sm hover:bg-neutral-100";

// Props: the quiz this menu belongs to, and the Quiz List's actions.
export default function QuizContextMenu({
  cid,
  quiz,
  onDelete,
  onTogglePublish,
  onSort,
}: {
  cid: string;
  quiz: Quiz;
  onDelete: (quizId: string) => void;
  onTogglePublish: (quizId: string) => void;
  onSort: (field: SortField) => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false); // is the menu showing?

  // Runs a menu action and closes the menu.
  const choose = (action: () => void) => {
    setOpen(false);
    action();
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Quiz menu"
        className="wd-quiz-context-menu-button p-1 text-xl"
        onClick={() => setOpen(!open)}
      >
        <IoEllipsisVertical />
      </button>
      {open && (
        <div className="wd-quiz-context-menu absolute right-0 z-10 w-56 rounded border bg-white shadow">
          {/* RUBRIC: Quiz List — context menu Edit opens Quiz Details */}
          <button type="button" className={`wd-quiz-edit ${itemClass}`}
            onClick={() => choose(() => router.push(`/courses/${cid}/quizzes/${quiz._id}`))}>
            Edit
          </button>
          <button type="button" className={`wd-quiz-delete ${itemClass} text-red-600`}
            onClick={() => choose(() => onDelete(quiz._id))}>
            Delete
          </button>
          {/* RUBRIC: Quiz List — context menu Publish publishes, then reads Unpublish */}
          <button type="button" className={`wd-quiz-publish ${itemClass}`}
            onClick={() => choose(() => onTogglePublish(quiz._id))}>
            {quiz.published ? "Unpublish" : "Publish"}
          </button>
          <hr />
          <button type="button" className={`wd-quiz-sort-name ${itemClass}`}
            onClick={() => choose(() => onSort("title"))}>
            Sort by name
          </button>
          <button type="button" className={`wd-quiz-sort-due ${itemClass}`}
            onClick={() => choose(() => onSort("dueDate"))}>
            Sort by due date
          </button>
          <button type="button" className={`wd-quiz-sort-available ${itemClass}`}
            onClick={() => choose(() => onSort("availableDate"))}>
            Sort by available date
          </button>
        </div>
      )}
    </div>
  );
}
