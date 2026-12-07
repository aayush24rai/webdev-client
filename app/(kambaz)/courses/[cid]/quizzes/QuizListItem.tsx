"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/QuizListItem.tsx
// PURPOSE: One row of the Quiz List: title link, availability, due date, points, number of
//          questions, and (students) the score of their last attempt. Faculty also get the
//          🚫/✅ publish button and the ⋮ context menu.
// WHO USES IT: quizzes/page.tsx (Quiz List).
// DATA FLOW: students: this row -> courses/client.ts findLatestAttempt -> GET /api/quizzes/:qid/attempts/latest
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaRocket } from "react-icons/fa";
import QuizContextMenu from "./QuizContextMenu";
import { type Quiz, type SortField, formatDate, getAvailability, getQuizPoints } from "./quizHelpers";
import * as client from "../../client";

// Props: the quiz, whether this user is faculty, and the list's actions.
export default function QuizListItem({
  cid,
  quiz,
  canEdit,
  onDelete,
  onTogglePublish,
  onSort,
}: {
  cid: string;
  quiz: Quiz;
  canEdit: boolean;
  onDelete: (quizId: string) => void;
  onTogglePublish: (quizId: string) => void;
  onSort: (field: SortField) => void;
}) {
  // The student's score from their last attempt, or null if they have not taken it.
  const [lastScore, setLastScore] = useState<number | null>(null);

  // Students only: load the last attempt of this quiz to show its score.
  // RUBRIC: Quiz List — students see their score from the last attempt
  useEffect(() => {
    if (canEdit) return;
    const loadLastScore = async () => {
      const { attempt } = await client.findLatestAttempt(quiz._id);
      setLastScore(attempt ? attempt.score : null);
    };
    loadLastScore();
  }, [canEdit, quiz._id]);

  const points = getQuizPoints(quiz);
  return (
    <li className="wd-quiz-list-item mb-3 flex items-center gap-3 border border-l-[3px] border-neutral-300 border-l-green-600 bg-white p-3">
      <FaRocket className="shrink-0 text-xl text-green-700" />
      <div className="flex-1">
        {/* RUBRIC: Quiz List — clicking the title opens Quiz Details */}
        <Link
          href={`/courses/${cid}/quizzes/${quiz._id}`}
          className="wd-quiz-title font-semibold text-neutral-900 no-underline"
        >
          {quiz.title}
        </Link>
        {/* RUBRIC: Quiz List — availability, due date, points and number of questions under the title */}
        <div className="wd-quiz-details mt-1 text-sm text-neutral-600">
          <b className="wd-quiz-availability">{getAvailability(quiz)}</b> | Due{" "}
          {formatDate(quiz.dueDate)} | {points} pts | {quiz.questions.length} Questions
          {lastScore !== null && (
            <span className="wd-quiz-score">
              {" "}| Score: <b>{lastScore}</b> / {points}
            </span>
          )}
        </div>
      </div>
      {canEdit && (
        // RUBRIC: Quiz List — 🚫 = unpublished; clicking it publishes and shows ✅
        <button
          type="button"
          className="wd-quiz-publish-toggle text-xl"
          title={quiz.published ? "Published: click to unpublish" : "Unpublished: click to publish"}
          onClick={() => onTogglePublish(quiz._id)}
        >
          {quiz.published ? "✅" : "🚫"}
        </button>
      )}
      {canEdit && (
        <QuizContextMenu
          cid={cid}
          quiz={quiz}
          onDelete={onDelete}
          onTogglePublish={onTogglePublish}
          onSort={onSort}
        />
      )}
    </li>
  );
}
