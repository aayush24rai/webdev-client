"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/edit/questions/PossibleAnswersEditor.tsx
// PURPOSE: The accepted answers of a fill in the blank question: add or remove any number.
//          Grading ignores upper/lower case and extra spaces (see the server's grading.ts).
// WHO USES IT: edit/questions/QuestionEditor.tsx.
// DATA FLOW: every change builds a new array of strings -> onChange(answers) -> the question draft
import { FaTrash } from "react-icons/fa";

// Props: the accepted answers and the change handler.
// RUBRIC: Questions Editor — fill in the blank: add/remove any number of correct answers
export default function PossibleAnswersEditor({
  answers,
  onChange,
}: {
  answers: string[];
  onChange: (answers: string[]) => void;
}) {
  // Changes the answer at one position. We use the position because two answers may be equal.
  const setAnswer = (index: number, text: string) => {
    onChange(answers.map((answer, i) => (i === index ? text : answer)));
  };
  // Removes the answer at one position.
  const removeAnswer = (index: number) => {
    onChange(answers.filter((answer, i) => i !== index));
  };
  // Adds an empty answer box at the bottom for faculty to fill in.
  const addAnswer = () => {
    onChange([...answers, ""]);
  };

  return (
    <div className="wd-possible-answers space-y-2">
      <p className="text-sm text-neutral-600">Any of these answers is correct (upper/lower case does not matter).</p>
      {/* Answers are plain strings with no id, so the position is the key. */}
      {answers.map((answer, index) => (
        <div key={index} className="flex items-center gap-2">
          <span className="w-28 text-sm text-green-700">Possible Answer</span>
          <input className="wd-possible-answer flex-1 rounded border border-neutral-300 px-2 py-1" value={answer}
            onChange={(e) => setAnswer(index, e.target.value)} />
          <button type="button" aria-label="Remove answer" className="wd-remove-answer text-red-600"
            onClick={() => removeAnswer(index)}>
            <FaTrash />
          </button>
        </div>
      ))}
      <button type="button" className="wd-add-answer text-sm text-red-600" onClick={addAnswer}>
        + Add Another Answer
      </button>
    </div>
  );
}
