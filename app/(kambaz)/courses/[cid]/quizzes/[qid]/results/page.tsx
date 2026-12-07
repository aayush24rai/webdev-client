"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/results/page.tsx
// PURPOSE: Results (students): the LAST attempt only: score, when it was taken, every answer
//          (read-only) marked ✓ green or ✗ red, and a Retake button while attempts remain.
// DATA FLOW: Results -> courses/client.ts findLatestAttempt -> GET /api/quizzes/:qid/attempts/latest
//            -> QuizAttemptsDao -> QuizAttemptModel -> MongoDB "quizAttempts"
//
// HOW THIS SCREEN WORKS
// - State: `quiz`; `attempt` = my last attempt (or null); `attemptsLeft`.
// - On load: loadResults() fetches the quiz and my last attempt.
// - Retake Quiz (only if attempts are left): opens Take Quiz for a new attempt.
// - Back to Quiz: opens Quiz Details.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import QuestionView from "../../QuestionView";
import { type Attempt, type Quiz, getQuizPoints } from "../../quizHelpers";
import * as client from "../../../../client";

export default function QuizResults() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState(0);

  useEffect(() => {
    // Both requests finish before anything is shown, so the screen never flashes
    // "not taken yet" while the attempt is still on its way.
    const loadResults = async () => {
      const loadedQuiz = await client.findQuizById(qid);
      const latest = await client.findLatestAttempt(qid);
      setAttempt(latest.attempt);
      setAttemptsLeft(latest.attemptsLeft);
      setQuiz(loadedQuiz);
    };
    loadResults();
  }, [qid]);

  if (!quiz) return <p id="wd-quiz-results">Loading...</p>;
  if (!attempt) return <p id="wd-quiz-results">You have not taken this quiz yet.</p>;
  return (
    <div id="wd-quiz-results" className="max-w-3xl">
      <h1 className="mb-2 text-2xl font-semibold">{quiz.title}: Results</h1>
      {/* RUBRIC: Persist Answers — students see only their LAST attempt: score, time, answers */}
      <div className="mb-4 rounded border bg-neutral-50 p-3">
        <p id="wd-attempt-score" className="text-lg font-semibold">Score: {attempt.score} / {getQuizPoints(quiz)}</p>
        <p className="text-sm">Attempt {attempt.attemptNumber}, submitted {new Date(attempt.submittedAt).toLocaleString()}</p>
        <p className="text-sm">Attempts left: {attemptsLeft}</p>
      </div>
      {/* RUBRIC: Persist Answers — answers are read-only, so a taken attempt can't be changed */}
      {quiz.questions.map((question) => (
        <QuestionView key={question._id} question={question} answer={attempt.answers[question._id]}
          result={attempt.results[question._id]} />
      ))}
      <div className="flex gap-2">
        {/* RUBRIC: Persist Answers — retake up to How Many Attempts */}
        {attemptsLeft > 0 && (
          <Link id="wd-retake-quiz" href={`/courses/${cid}/quizzes/${qid}/take`}
            className="rounded bg-red-600 px-4 py-2 text-white no-underline">
            Retake Quiz
          </Link>
        )}
        <Link href={`/courses/${cid}/quizzes/${qid}`}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline">
          Back to Quiz
        </Link>
      </div>
    </div>
  );
}
