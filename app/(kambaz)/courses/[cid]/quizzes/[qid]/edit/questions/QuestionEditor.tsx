"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/edit/questions/QuestionEditor.tsx
// PURPOSE: The edit form for ONE question: type, title, points, question text (WYSIWYG) and
//          the answers for its type, with Cancel and Update Question buttons.
// WHO USES IT: edit/questions/QuestionCard.tsx.
// DATA FLOW: typing -> `draft` (a copy); Update Question -> onSave(draft); Cancel -> onCancel()
import { useState } from "react";
import HtmlEditor from "../../../HtmlEditor";
import ChoicesEditor from "./ChoicesEditor";
import PossibleAnswersEditor from "./PossibleAnswersEditor";
import { type Question, type QuestionType, QUESTION_TYPE_LABELS } from "../../../quizHelpers";

const inputClass = "rounded border border-neutral-300 px-3 py-2";

// Props: the question to edit and what to do on Update Question / Cancel.
export default function QuestionEditor({
  question,
  onSave,
  onCancel,
}: {
  question: Question;
  onSave: (question: Question) => void;
  onCancel: () => void;
}) {
  // A private copy: Cancel simply drops it, so the original question is untouched.
  const [draft, setDraft] = useState<Question>(question);

  return (
    <div className="wd-question-editor mb-4 rounded border-2 border-blue-400 p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {/* RUBRIC: Questions Editor — title, points, and a type dropdown (T/F, MC, Fill in the blank) */}
        <input className={`wd-question-title ${inputClass} flex-1`} placeholder="Question title" value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        <select className={`wd-question-type ${inputClass} bg-white`} value={draft.type}
          onChange={(e) => setDraft({ ...draft, type: e.target.value as QuestionType })}>
          {Object.keys(QUESTION_TYPE_LABELS).map((value) => (
            <option key={value} value={value}>{QUESTION_TYPE_LABELS[value]}</option>
          ))}
        </select>
        <label className="flex items-center gap-1">
          pts:
          <input className={`wd-question-points ${inputClass} w-20`} type="number" min={0} value={draft.points}
            onChange={(e) => setDraft({ ...draft, points: Number(e.target.value) })} />
        </label>
      </div>
      <p className="mb-1 text-sm text-neutral-600">Enter your question text, then the answers below.</p>
      <HtmlEditor id={`wd-question-text-${draft._id}`} value={draft.question}
        onChange={(html) => setDraft({ ...draft, question: html })} />
      <h4 className="mt-4 mb-2 font-semibold">Answers:</h4>
      {draft.type === "MULTIPLE_CHOICE" && (
        <ChoicesEditor questionId={draft._id} choices={draft.choices}
          onChange={(choices) => setDraft({ ...draft, choices })} />
      )}
      {/* RUBRIC: Questions Editor — True/false: choose the correct answer */}
      {draft.type === "TRUE_FALSE" && (
        <div className="space-y-1">
          <label className="flex items-center gap-2">
            <input type="radio" name={`tf-${draft._id}`} checked={draft.correctAnswer === true}
              onChange={() => setDraft({ ...draft, correctAnswer: true })} />
            True
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name={`tf-${draft._id}`} checked={draft.correctAnswer === false}
              onChange={() => setDraft({ ...draft, correctAnswer: false })} />
            False
          </label>
        </div>
      )}
      {draft.type === "FILL_IN_BLANK" && (
        <PossibleAnswersEditor answers={draft.possibleAnswers ?? []}
          onChange={(possibleAnswers) => setDraft({ ...draft, possibleAnswers })} />
      )}
      {/* RUBRIC: Questions Editor — Cancel discards the question's edits; Update Question keeps them */}
      <div className="mt-4 flex gap-2">
        <button type="button" className="wd-question-cancel rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm"
          onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="wd-question-update rounded bg-red-600 px-3 py-1.5 text-sm text-white"
          onClick={() => onSave(draft)}>
          Update Question
        </button>
      </div>
    </div>
  );
}
