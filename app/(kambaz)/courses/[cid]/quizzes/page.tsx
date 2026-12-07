"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/page.tsx
// PURPOSE: Quiz List screen: every quiz of the current course (students: published only).
// DATA FLOW: Quiz List page -> courses/client.ts -> GET /api/courses/:cid/quizzes
//            -> QuizzesDao -> QuizModel -> MongoDB "quizzes"
//
// HOW THIS SCREEN WORKS
// - State: `quizzes` = this course's quizzes from the server (in the order shown).
// - On load (and when the course id changes): loadQuizzes() fetches the list.
// - "+ Quiz" (faculty): creates a "New Quiz" on the server and opens its Details editor.
// - 🚫 / ✅ (faculty, on a row): publishes or unpublishes that quiz.
// - ⋮ menu (faculty, on a row): Edit, Delete, Publish/Unpublish, and Sort the list.
// - Clicking a quiz title opens Quiz Details.
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaPlus } from "react-icons/fa";
import QuizListItem from "./QuizListItem";
import { type Quiz, type SortField } from "./quizHelpers";
import { useAccount, isFaculty } from "../../../account/AccountContext";
import * as client from "../../client";

// Returns a NEW array sorted A→Z by one field (empty values first). The original is not changed.
// RUBRIC: Quiz List — Sort by name, due date, or available date
// DEMO NOTE: to sort Z→A (newest first), change the return line to
//            `return second.localeCompare(first);`
function sortQuizzes(quizzes: Quiz[], field: SortField) {
  const sorted = [...quizzes];
  sorted.sort((a, b) => {
    const first = a[field] ?? ""; // a missing date counts as "" so it sorts first
    const second = b[field] ?? "";
    return first.localeCompare(second);
  });
  return sorted;
}

export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const { currentUser } = useAccount();
  const canEdit = isFaculty(currentUser);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);

  // Loads this course's quizzes. The server decides what each role may see.
  // RUBRIC: Quiz List — lists the quizzes of the current course; another course shows another list
  useEffect(() => {
    const loadQuizzes = async () => {
      setQuizzes(await client.findQuizzesForCourse(cid));
    };
    loadQuizzes();
  }, [cid]);

  // Creates a quiz with the default name, then opens it in the Details editor.
  // RUBRIC: Quiz List — "+ Quiz" creates a default quiz and opens the Quiz Details Editor
  const addQuiz = async () => {
    const created = await client.createQuizForCourse(cid);
    router.push(`/courses/${cid}/quizzes/${created._id}/edit`);
  };
  // Asks first, deletes on the server, then removes it from the list. We stay on this screen.
  // RUBRIC: Quiz List — context menu Delete removes the quiz and stays on the list
  const removeQuiz = async (quizId: string) => {
    if (!window.confirm("Delete this quiz?")) return;
    await client.deleteQuiz(quizId);
    setQuizzes(quizzes.filter((quiz) => quiz._id !== quizId));
  };
  // Flips published on the server and swaps in the server's updated quiz.
  const togglePublish = async (quizId: string) => {
    const updated = await client.togglePublishQuiz(quizId);
    setQuizzes(quizzes.map((quiz) => (quiz._id === quizId ? updated : quiz)));
  };

  return (
    <div id="wd-quizzes">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-2xl font-semibold">Quizzes</h2>
        {canEdit && (
          <button
            type="button"
            id="wd-add-quiz"
            onClick={addQuiz}
            className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <FaPlus /> Quiz
          </button>
        )}
      </div>
      {/* RUBRIC: Quiz List — empty by default, with a message to click + Quiz */}
      {quizzes.length === 0 && canEdit && (
        <p id="wd-quiz-list-empty" className="rounded border bg-neutral-50 p-4">
          No quizzes yet. Click the <b>+ Quiz</b> button to add your first quiz.
        </p>
      )}
      {quizzes.length === 0 && !canEdit && (
        <p id="wd-quiz-list-empty" className="rounded border bg-neutral-50 p-4">
          There are no quizzes available yet.
        </p>
      )}
      <ul id="wd-quiz-list" className="m-0 list-none p-0">
        {quizzes.map((quiz) => (
          <QuizListItem
            key={quiz._id}
            cid={cid}
            quiz={quiz}
            canEdit={canEdit}
            onDelete={removeQuiz}
            onTogglePublish={togglePublish}
            onSort={(field) => setQuizzes(sortQuizzes(quizzes, field))}
          />
        ))}
      </ul>
    </div>
  );
}
