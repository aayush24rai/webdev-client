"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/edit/questions/QuestionCard.tsx
// PURPOSE: One question in the Questions editor. In preview mode it shows the question as a
//          student would (with the right answer filled in) plus Edit and Delete buttons;
//          in edit mode it shows QuestionEditor.
// WHO USES IT: edit/questions/page.tsx.
// DATA FLOW: Edit -> onEdit -> the page marks it open; QuestionEditor's Update -> onUpdate(question)
//            -> the page's local copy. The PAGE remembers which questions are open, so its Save
//            button can warn about edits that were not applied with Update Question yet.
import QuestionEditor from "./QuestionEditor";
import QuestionView from "../../../QuestionView";
import { type Question } from "../../../quizHelpers";

// The right answer of a question, in the same shape a student's answer has, so the preview
// can show it selected: the correct choice's id, true/false, or the first accepted blank.
function correctAnswerOf(question: Question) {
  if (question.type === "TRUE_FALSE") return question.correctAnswer;
  if (question.type === "FILL_IN_BLANK") return question.possibleAnswers?.[0] ?? "";
  const correctChoice = question.choices.find((choice) => choice.correct);
  return correctChoice?._id;
}

// Props: the question, whether it is open in edit mode, and the page's actions.
// RUBRIC: Questions Editor — new questions open in edit mode; Edit switches a question to edit mode
export default function QuestionCard({
  question,
  editing,
  onEdit,
  onCancel,
  onUpdate,
  onDelete,
}: {
  question: Question;
  editing: boolean;
  onEdit: (questionId: string) => void;
  onCancel: (questionId: string) => void;
  onUpdate: (question: Question) => void;
  onDelete: (questionId: string) => void;
}) {
  if (editing) {
    return <QuestionEditor question={question} onCancel={() => onCancel(question._id)} onSave={onUpdate} />;
  }
  return (
    <div className="wd-question-card">
      <QuestionView question={question} answer={correctAnswerOf(question)} />
      <div className="-mt-2 mb-4 flex justify-end gap-2">
        <button type="button" className="wd-edit-question rounded border border-neutral-300 bg-neutral-100 px-3 py-1 text-sm"
          onClick={() => onEdit(question._id)}>
          Edit
        </button>
        <button type="button" className="wd-delete-question rounded bg-red-600 px-3 py-1 text-sm text-white"
          onClick={() => onDelete(question._id)}>
          Delete
        </button>
      </div>
    </div>
  );
}
