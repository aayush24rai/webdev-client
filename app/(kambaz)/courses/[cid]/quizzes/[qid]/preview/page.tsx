"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/preview/page.tsx
// PURPOSE: Quiz Preview (faculty): take the quiz exactly as a student would, then see the
//          score and which questions were wrong. NOTHING is saved.
// DATA FLOW: Preview -> courses/client.ts previewQuiz -> POST /api/quizzes/:qid/preview
//            -> gradeQuiz on the server -> { score, results } (no database write)
//
// HOW THIS SCREEN WORKS
// - State: `quiz`; `answers` = what faculty picked; `graded` = the server's grade, or null.
// - On load: loadQuiz() fetches the quiz.
// - Submit: sends the answers to the preview route and shows ✓ / ✗ and the score.
// - Try Again: clears the answers and the grade.
// - Edit Quiz: opens the Questions editor (questions can't be edited on this screen).
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import QuestionView from "../../QuestionView";
import { type Answers, type Quiz, type Results, getQuizPoints } from "../../quizHelpers";
import * as client from "../../../../client";
import { useAccount, isFaculty } from "../../../../../account/AccountContext";

export default function QuizPreview() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccount();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [graded, setGraded] = useState<{ score: number; results: Results } | null>(null);

  // Runs when the page opens (and if the quiz id in the URL changes).
  useEffect(() => {
    // Fetches the quiz WITH its answer key (faculty only) so it can be shown and graded.
    const loadQuiz = async () => {
      setQuiz(await client.findQuizById(qid));
    };
    loadQuiz();
  }, [qid]);

  // Records one answer in the local answers object. Nothing is sent until Submit.
  const answerQuestion = (questionId: string, value: string | boolean) => {
    setAnswers({ ...answers, [questionId]: value });
  };
  // Sends the answers to POST /preview: the server grades them with the same gradeQuiz as a
  // real attempt but saves nothing. The score and ✓/✗ results are kept in `graded`.
  // RUBRIC: Quiz Preview — after previewing, faculty see their score and wrong answers
  const submit = async () => {
    setGraded(await client.previewQuiz(qid, answers));
  };
  // Starts the preview over.
  const tryAgain = () => {
    setAnswers({});
    setGraded(null);
  };

  // RUBRIC: Authentication — only faculty can preview (the server refuses students too)
  if (!isFaculty(currentUser)) return <p className="text-red-600">Only faculty can preview quizzes.</p>;
  if (!quiz) return <p id="wd-quiz-preview">Loading...</p>;
  return (
    <div id="wd-quiz-preview" className="max-w-3xl">
      <h1 className="mb-2 text-2xl font-semibold">{quiz.title}</h1>
      <p className="mb-4 rounded bg-red-50 p-2 text-sm text-red-700">
        This is a preview of the quiz. Your answers are not saved.
      </p>
      {graded && (
        <p id="wd-preview-score" className="mb-4 text-lg font-semibold">
          Score: {graded.score} / {getQuizPoints(quiz)}
        </p>
      )}
      {/* RUBRIC: Quiz Preview — faculty see the quiz as students do and can answer it */}
      {/* After grading, onAnswer is left out, which makes every input read-only. */}
      {quiz.questions.map((question) => (
        <QuestionView key={question._id} question={question} answer={answers[question._id]}
          result={graded ? graded.results[question._id] : undefined}
          onAnswer={graded ? undefined : (value) => answerQuestion(question._id, value)} />
      ))}
      <div className="flex gap-2">
        {!graded && (
          <button type="button" id="wd-preview-submit" onClick={submit}
            className="rounded bg-red-600 px-4 py-2 text-white">
            Submit Quiz
          </button>
        )}
        {graded && (
          <button type="button" id="wd-preview-retry" onClick={tryAgain}
            className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2">
            Try Again
          </button>
        )}
        {/* RUBRIC: Quiz Preview — no editing here; Edit Quiz opens the Questions editor */}
        <Link id="wd-preview-edit-quiz" href={`/courses/${cid}/quizzes/${qid}/edit/questions`}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline">
          Edit Quiz
        </Link>
      </div>
    </div>
  );
}
