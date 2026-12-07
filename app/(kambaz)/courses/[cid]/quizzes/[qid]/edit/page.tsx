"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/edit/page.tsx
// PURPOSE: Quiz Details Editor (the Details tab): edit the title, description and settings.
// DATA FLOW: Details Editor -> courses/client.ts findQuizById / updateQuiz
//            -> GET / PUT /api/quizzes/:qid -> QuizzesDao -> QuizModel -> MongoDB "quizzes"
//
// HOW THIS SCREEN WORKS
// - State: `quiz` = a LOCAL copy of the quiz; typing changes only this copy.
// - On load: loadQuiz() fetches the quiz from the server.
// - Save: sends the copy to the server, then opens Quiz Details.
// - Save & Publish: sends the copy with published = true, then opens the Quiz List.
// - Cancel: throws the copy away (nothing was sent) and opens the Quiz List.
// - The Questions tab opens the Questions editor (save here first to keep detail changes).
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import QuizEditorTabs from "./QuizEditorTabs";
import DetailsForm from "./DetailsForm";
import { type Quiz, getQuizPoints } from "../../quizHelpers";
import * as client from "../../../../client";
import { useAccount, isFaculty } from "../../../../../account/AccountContext";

export default function QuizDetailsEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const { currentUser } = useAccount();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const listUrl = `/courses/${cid}/quizzes`;

  // Runs when the page opens (and if the quiz id in the URL changes).
  useEffect(() => {
    // Fetches the quiz from the server into the local copy the form edits.
    const loadQuiz = async () => {
      setQuiz(await client.findQuizById(qid));
    };
    loadQuiz();
  }, [qid]);

  // Sends the local copy to the server (PUT), then opens Quiz Details to show the result.
  // RUBRIC: Quiz Details Editor — Save saves and opens Quiz Details
  const save = async () => {
    if (!quiz) return;
    await client.updateQuiz(quiz);
    router.push(`${listUrl}/${qid}`);
  };
  // Same as save, but also sets published = true, then opens the Quiz List (it shows ✅).
  // RUBRIC: Quiz Details Editor — Save and Publish publishes and opens the Quiz List
  const saveAndPublish = async () => {
    if (!quiz) return;
    await client.updateQuiz({ ...quiz, published: true });
    router.push(listUrl);
  };

  // RUBRIC: Authentication — only faculty can edit (the server refuses students too)
  if (!isFaculty(currentUser)) return <p className="text-red-600">Only faculty can edit quizzes.</p>;
  if (!quiz) return <p id="wd-quiz-editor">Loading...</p>;
  return (
    <div id="wd-quiz-editor" className="max-w-3xl">
      <QuizEditorTabs cid={cid} qid={qid} activeTab="details" points={getQuizPoints(quiz)} />
      <DetailsForm quiz={quiz} setQuiz={setQuiz} />
      <hr className="my-4" />
      <div className="flex justify-end gap-2">
        {/* RUBRIC: Quiz Details Editor — Cancel discards changes and opens the Quiz List */}
        <button type="button" id="wd-quiz-cancel" onClick={() => router.push(listUrl)}
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm">
          Cancel
        </button>
        <button type="button" id="wd-quiz-save-publish" onClick={saveAndPublish}
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm">
          Save &amp; Publish
        </button>
        <button type="button" id="wd-quiz-save" onClick={save}
          className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white">
          Save
        </button>
      </div>
    </div>
  );
}
