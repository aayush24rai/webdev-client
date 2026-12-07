"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/edit/questions/ChoicesEditor.tsx
// PURPOSE: The answer list of a multiple choice question: add or remove any number of
//          choices, and a radio button marks the ONE correct choice.
// WHO USES IT: edit/questions/QuestionEditor.tsx.
// DATA FLOW: every change builds a new choices array -> onChange(choices) -> the question draft
import { FaTrash } from "react-icons/fa";
import { type Choice, newChoice } from "../../../quizHelpers";

// Props: the question id (to group the radio buttons), its choices, and the change handler.
// RUBRIC: Questions Editor — multiple choice: add/remove choices, one radio marks the correct one
export default function ChoicesEditor({
  questionId,
  choices,
  onChange,
}: {
  questionId: string;
  choices: Choice[];
  onChange: (choices: Choice[]) => void;
}) {
  // Marks one choice correct and every other choice not correct.
  const markCorrect = (choiceId: string) => {
    onChange(choices.map((choice) => ({ ...choice, correct: choice._id === choiceId })));
  };
  // Changes the text of one choice.
  const setText = (choiceId: string, text: string) => {
    onChange(choices.map((choice) => (choice._id === choiceId ? { ...choice, text } : choice)));
  };
  // Removes one choice. If it was the correct one, the first choice left becomes correct,
  // so the question is never saved without a right answer (nobody could score on it).
  const removeChoice = (choiceId: string) => {
    const remaining = choices.filter((choice) => choice._id !== choiceId);
    const hasCorrect = remaining.some((choice) => choice.correct);
    if (!hasCorrect && remaining.length > 0) {
      remaining[0] = { ...remaining[0], correct: true };
    }
    onChange(remaining);
  };
  // Adds an empty choice at the bottom. The first choice ever added starts as the correct one.
  const addChoice = () => {
    onChange([...choices, newChoice(choices.length === 0)]);
  };

  return (
    <div className="wd-choices space-y-2">
      {choices.map((choice) => (
        <div key={choice._id} className="flex items-center gap-2">
          <input type="radio" name={`correct-${questionId}`} checked={Boolean(choice.correct)}
            aria-label="Correct answer" onChange={() => markCorrect(choice._id)} />
          <span className={`w-28 text-sm ${choice.correct ? "font-semibold text-green-700" : "text-neutral-600"}`}>
            {choice.correct ? "Correct Answer" : "Possible Answer"}
          </span>
          <textarea className="wd-choice-text flex-1 rounded border border-neutral-300 px-2 py-1" rows={1}
            value={choice.text} onChange={(e) => setText(choice._id, e.target.value)} />
          {/* The last choice can't be removed: a question needs at least one answer. */}
          {choices.length > 1 && (
            <button type="button" aria-label="Remove choice" className="wd-remove-choice text-red-600"
              onClick={() => removeChoice(choice._id)}>
              <FaTrash />
            </button>
          )}
        </div>
      ))}
      <button type="button" className="wd-add-choice text-sm text-red-600" onClick={addChoice}>
        + Add Another Answer
      </button>
    </div>
  );
}
