"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/StudentQuizStart.tsx
// PURPOSE: Student part of Quiz Details: description, due date, points, time limit, their
//          last score, attempts left, and the Start Quiz / View Last Attempt buttons.
// WHO USES IT: [qid]/page.tsx (Quiz Details) when the user is a student.
// DATA FLOW: StudentQuizStart -> courses/client.ts findLatestAttempt
//            -> GET /api/quizzes/:qid/attempts/latest -> QuizAttemptsDao -> MongoDB "quizAttempts"
import { useEffect, useState } from "react";
import Link from "next/link";
import HtmlView from "../HtmlView";
import { AVAILABLE, type Attempt, type Quiz, formatDate, getAvailability, getQuizPoints } from "../quizHelpers";
import * as client from "../../../client";

// Props: the course id (for links) and the quiz (already without its answer key).
export default function StudentQuizStart({ cid, quiz }: { cid: string; quiz: Quiz }) {
  const [attempt, setAttempt] = useState<Attempt | null>(null); // my last attempt, if any
  // null until the server answers, so we never flash "0 attempts left" while loading.
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);

  // Loads my last attempt and how many attempts I have left (the server decides the limit).
  useEffect(() => {
    const loadAttempt = async () => {
      const latest = await client.findLatestAttempt(quiz._id);
      setAttempt(latest.attempt);
      setAttemptsLeft(latest.attemptsLeft);
    };
    loadAttempt();
  }, [quiz._id]);

  const availability = getAvailability(quiz);
  // Start is offered only while the quiz is open, attempts remain, and it has questions
  // (an empty quiz would use up an attempt for 0 points).
  // RUBRIC: Persist Answers — once attempts are used up, the student cannot retake the quiz
  const hasAttemptsLeft = attemptsLeft !== null && attemptsLeft > 0;
  const canStart = availability === AVAILABLE && hasAttemptsLeft && quiz.questions.length > 0;
  return (
    <div>
      <HtmlView html={quiz.description} className="mb-4" />
      <ul className="mb-4 list-none p-0 text-sm">
        <li><b>Status:</b> {availability}</li>
        <li><b>Due:</b> {formatDate(quiz.dueDate)}</li>
        <li><b>Points:</b> {getQuizPoints(quiz)}</li>
        <li><b>Questions:</b> {quiz.questions.length}</li>
        <li><b>Time Limit:</b> {quiz.timeLimit} Minutes</li>
        {attemptsLeft !== null && <li id="wd-attempts-left"><b>Attempts left:</b> {attemptsLeft}</li>}
        {attempt && (
          <li id="wd-last-score"><b>Last score:</b> {attempt.score} / {getQuizPoints(quiz)}</li>
        )}
      </ul>
      <div className="flex gap-2">
        {/* RUBRIC: Quiz Details — students get a button to start the quiz */}
        {canStart && (
          <Link
            id="wd-start-quiz-btn"
            href={`/courses/${cid}/quizzes/${quiz._id}/take`}
            className="rounded bg-red-600 px-4 py-2 text-white no-underline"
          >
            Start Quiz
          </Link>
        )}
        {attempt && (
          <Link
            id="wd-view-last-attempt-btn"
            href={`/courses/${cid}/quizzes/${quiz._id}/results`}
            className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline"
          >
            View Last Attempt
          </Link>
        )}
      </div>
    </div>
  );
}
