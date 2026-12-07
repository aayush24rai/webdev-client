"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/edit/questions/TrueFalseEditor.tsx
// PURPOSE: The answer of a true/false question: two radio buttons, True and False.
// WHO USES IT: edit/questions/QuestionEditor.tsx.
// DATA FLOW: clicking a radio -> onChange(true or false) -> the question draft

// Props: the question id (to group the two radios), the correct answer, and the change handler.
// RUBRIC: Questions Editor — True/false: choose the correct answer
export default function TrueFalseEditor({
  questionId,
  correctAnswer,
  onChange,
}: {
  questionId: string;
  correctAnswer: boolean | undefined;
  onChange: (correctAnswer: boolean) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="flex items-center gap-2">
        <input type="radio" name={`tf-${questionId}`} checked={correctAnswer === true}
          onChange={() => onChange(true)} />
        True
      </label>
      <label className="flex items-center gap-2">
        <input type="radio" name={`tf-${questionId}`} checked={correctAnswer === false}
          onChange={() => onChange(false)} />
        False
      </label>
    </div>
  );
}
