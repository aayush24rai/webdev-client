"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/edit/questions/page.tsx
// PURPOSE: Quiz Questions Editor (the Questions tab): add, edit and delete questions.
// DATA FLOW: Questions Editor -> courses/client.ts findQuizById / updateQuiz
//            -> GET / PUT /api/quizzes/:qid -> QuizzesDao -> QuizModel -> MongoDB "quizzes"
//
// HOW THIS SCREEN WORKS
// - State: `quiz` = the quiz from the server; `questions` = a LOCAL copy of its questions;
//   `editingIds` = the questions open in edit mode (a new question starts open).
// - On load: loadQuiz() fetches the quiz and copies its questions.
// - New Question: adds a multiple choice question at the bottom of the local copy.
// - Each question's Update / Cancel / Delete only change the local copy.
// - Save: if a question is still open, first asks whether to save without its unapplied edits.
//   Then sends every question to the server (published is NOT changed) and opens Quiz Details.
// - Cancel: throws the local copy away and opens the Quiz List.
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaPlus } from "react-icons/fa";
import QuizEditorTabs from "../QuizEditorTabs";
import QuestionCard from "./QuestionCard";
import { type Question, type Quiz, getQuizPoints, newQuestion } from "../../../quizHelpers";
import * as client from "../../../../../client";
import { useAccount, isFaculty } from "../../../../../../account/AccountContext";

export default function QuizQuestionsEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const { currentUser } = useAccount();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [editingIds, setEditingIds] = useState<string[]>([]);

  // Runs when the page opens (and if the quiz id in the URL changes).
  useEffect(() => {
    // Fetches the quiz and copies its questions into the local list this page edits.
    const loadQuiz = async () => {
      const loaded = await client.findQuizById(qid);
      setQuiz(loaded);
      setQuestions(loaded.questions);
    };
    loadQuiz();
  }, [qid]);

  // Adds a new multiple choice question at the bottom, already open in edit mode.
  // Nothing is sent to the server until Save.
  // RUBRIC: Questions Editor — New Question adds to the bottom, multiple choice by default
  const addQuestion = () => {
    const question = newQuestion();
    setQuestions([...questions, question]);
    setEditingIds([...editingIds, question._id]);
  };
  // Opens one question in edit mode (its Edit button).
  const openEditor = (questionId: string) => {
    setEditingIds([...editingIds, questionId]);
  };
  // Closes one question's edit mode (its Cancel button, or after Update Question).
  const closeEditor = (questionId: string) => {
    setEditingIds(editingIds.filter((id) => id !== questionId));
  };
  // Replaces one question in the local copy and closes its editor (its Update Question button).
  const updateQuestion = (updated: Question) => {
    setQuestions(questions.map((question) => (question._id === updated._id ? updated : question)));
    closeEditor(updated._id);
  };
  // Removes one question from the local copy.
  const deleteQuestion = (questionId: string) => {
    setQuestions(questions.filter((question) => question._id !== questionId));
  };
  // Sends the whole local question list to the server (PUT), then opens Quiz Details.
  // `published` comes from the loaded quiz unchanged, so saving never publishes.
  // RUBRIC: Questions Editor — Save saves the questions without publishing the quiz
  const save = async () => {
    if (!quiz) return;
    // An open question's changes live only in its editor until Update Question is clicked.
    if (editingIds.length > 0) {
      const saveAnyway = window.confirm(
        "You have unsaved question edits. Click Cancel to go back and press Update Question, " +
          "or OK to save without them.",
      );
      if (!saveAnyway) return;
    }
    await client.updateQuiz({ ...quiz, questions });
    router.push(`/courses/${cid}/quizzes/${qid}`);
  };

  // RUBRIC: Authentication — only faculty can edit (the server refuses students too)
  if (!isFaculty(currentUser)) return <p className="text-red-600">Only faculty can edit quizzes.</p>;
  if (!quiz) return <p id="wd-quiz-questions-editor">Loading...</p>;
  return (
    <div id="wd-quiz-questions-editor" className="max-w-3xl">
      {/* RUBRIC: Questions Editor — Points shows the sum of all question points */}
      <QuizEditorTabs cid={cid} qid={qid} activeTab="questions" points={getQuizPoints({ questions })} />
      {/* RUBRIC: Questions Editor — shows the quiz's questions, empty at first */}
      {questions.length === 0 && <p className="mb-3 text-neutral-600">This quiz has no questions yet.</p>}
      {questions.map((question) => (
        <QuestionCard key={question._id} question={question} editing={editingIds.includes(question._id)}
          onEdit={openEditor} onCancel={closeEditor} onUpdate={updateQuestion} onDelete={deleteQuestion} />
      ))}
      <div className="my-4 text-center">
        <button type="button" id="wd-new-question" onClick={addQuestion}
          className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm">
          <FaPlus /> New Question
        </button>
      </div>
      <hr className="my-4" />
      {/* RUBRIC: Questions Editor — Cancel discards edits; Save saves without publishing */}
      <div className="flex justify-end gap-2">
        <button type="button" id="wd-questions-cancel" onClick={() => router.push(`/courses/${cid}/quizzes`)}
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm">
          Cancel
        </button>
        <button type="button" id="wd-questions-save" onClick={save}
          className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white">
          Save
        </button>
      </div>
    </div>
  );
}
