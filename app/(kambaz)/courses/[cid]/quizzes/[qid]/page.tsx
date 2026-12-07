"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/page.tsx
// PURPOSE: Quiz Details screen. Faculty see a summary of every quiz setting with Preview and
//          Edit buttons; students see the description, their attempts and a Start Quiz button.
// DATA FLOW: Quiz Details -> courses/client.ts findQuizById -> GET /api/quizzes/:qid
//            -> QuizzesDao -> QuizModel -> MongoDB "quizzes"
//
// HOW THIS SCREEN WORKS
// - State: `quiz` = the quiz from the server; `error` = message if it can't be loaded.
// - On load: loadQuiz() fetches the quiz (students get 404 for an unpublished quiz).
// - Faculty: QuizSummary shows the settings; Preview opens Quiz Preview, Edit opens the editor.
// - Students: StudentQuizStart shows attempts left and the Start Quiz button.
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import QuizSummary from "./QuizSummary";
import StudentQuizStart from "./StudentQuizStart";
import { type Quiz } from "../quizHelpers";
import { useAccount, isFaculty } from "../../../../account/AccountContext";
import * as client from "../../../client";

export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccount();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState("");

  // Loads the quiz. A failed request (404 / 401) shows a message instead of a blank page.
  useEffect(() => {
    const loadQuiz = async () => {
      try {
        setQuiz(await client.findQuizById(qid));
      } catch {
        setError("This quiz could not be found.");
      }
    };
    loadQuiz();
  }, [qid]);

  if (error) return <p id="wd-quiz-details" className="text-red-600">{error}</p>;
  if (!quiz) return <p id="wd-quiz-details">Loading...</p>;
  return (
    <div id="wd-quiz-details" className="max-w-3xl">
      <h1 id="wd-quiz-title" className="mb-3 text-2xl font-semibold">{quiz.title}</h1>
      {isFaculty(currentUser) && <QuizSummary cid={cid} quiz={quiz} />}
      {!isFaculty(currentUser) && <StudentQuizStart cid={cid} quiz={quiz} />}
    </div>
  );
}
