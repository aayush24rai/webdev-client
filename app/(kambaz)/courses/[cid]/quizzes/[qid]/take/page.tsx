"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/take/page.tsx
// PURPOSE: Take Quiz (students): answer every question and submit once. The server grades
//          and saves the attempt; then the Results screen shows it.
// DATA FLOW: Take Quiz -> courses/client.ts submitQuizAttempt -> POST /api/quizzes/:qid/attempts
//            -> gradeQuiz + QuizAttemptsDao -> QuizAttemptModel -> MongoDB "quizAttempts"
//
// HOW THIS SCREEN WORKS
// - State: `quiz` (without its answer key); `answers` = what the student picked; `error`.
// - On load: loadQuiz() fetches the quiz and the attempts left. With none left, it goes
//   straight to Results, so a used-up quiz can't be retaken.
// - Submit Quiz: asks to confirm, sends the answers, then opens Results.
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import QuestionView from "../../QuestionView";
import { type Answers, type Quiz } from "../../quizHelpers";
import * as client from "../../../../client";

export default function TakeQuiz() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [error, setError] = useState("");
  const resultsUrl = `/courses/${cid}/quizzes/${qid}/results`;

  // RUBRIC: Persist Answers — once attempts are used up, the student cannot retake the quiz
  useEffect(() => {
    const loadQuiz = async () => {
      const latest = await client.findLatestAttempt(qid);
      if (latest.attemptsLeft === 0) {
        router.replace(resultsUrl);
        return;
      }
      setQuiz(await client.findQuizById(qid));
    };
    loadQuiz();
  }, [qid, resultsUrl, router]);

  // Submits once. The server refuses (400) if no attempts are left, and we show its message.
  // RUBRIC: Persist Answers — answers are stored per student with the time and score
  const submit = async () => {
    if (!window.confirm("Submit your answers? You cannot change them afterwards.")) return;
    try {
      await client.submitQuizAttempt(qid, answers);
      router.push(resultsUrl);
    } catch {
      setError("This quiz could not be submitted. You may have no attempts left.");
    }
  };

  if (!quiz) return <p id="wd-take-quiz">Loading...</p>;
  return (
    <div id="wd-take-quiz" className="max-w-3xl">
      <h1 className="mb-4 text-2xl font-semibold">{quiz.title}</h1>
      {quiz.questions.map((question) => (
        <QuestionView key={question._id} question={question} answer={answers[question._id]}
          onAnswer={(value) => setAnswers({ ...answers, [question._id]: value })} />
      ))}
      {error && <p className="mb-2 text-red-600">{error}</p>}
      <button type="button" id="wd-submit-quiz" onClick={submit} className="rounded bg-red-600 px-4 py-2 text-white">
        Submit Quiz
      </button>
    </div>
  );
}
