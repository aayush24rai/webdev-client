"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/QuestionView.tsx
// PURPOSE: Shows ONE question the way a student sees it: title, points, question text, and the
//          answer inputs for its type. With `result` it also shows ✓ (green) or ✗ (red).
//          Without `onAnswer` every input is read-only.
// WHO USES IT: Questions editor (preview mode), Quiz Preview, Take Quiz, and Results.
// DATA FLOW: no server calls; the screen passes the answer in and gets changes via onAnswer.
import HtmlView from "./HtmlView";
import { type Question } from "./quizHelpers";

type AnswerValue = string | boolean | undefined;

// Props shared by the three answer inputs below.
type InputProps = {
  question: Question;
  answer: AnswerValue;
  onAnswer?: (value: string | boolean) => void; // missing = read-only
};

// Multiple choice: one radio button per choice; the answer is the chosen choice's _id.
function MultipleChoiceInput({ question, answer, onAnswer }: InputProps) {
  return (
    <div className="space-y-1">
      {question.choices.map((choice) => (
        <label key={choice._id} className="flex items-center gap-2">
          <input type="radio" name={question._id} checked={answer === choice._id}
            disabled={!onAnswer} onChange={() => onAnswer?.(choice._id)} />
          {choice.text}
        </label>
      ))}
    </div>
  );
}

// True/false: two radio buttons; the answer is the boolean true or false.
function TrueFalseInput({ question, answer, onAnswer }: InputProps) {
  return (
    <div className="space-y-1">
      <label className="flex items-center gap-2">
        <input type="radio" name={question._id} checked={answer === true}
          disabled={!onAnswer} onChange={() => onAnswer?.(true)} />
        True
      </label>
      <label className="flex items-center gap-2">
        <input type="radio" name={question._id} checked={answer === false}
          disabled={!onAnswer} onChange={() => onAnswer?.(false)} />
        False
      </label>
    </div>
  );
}

// Fill in the blank: a text box; the answer is whatever was typed.
function BlankInput({ answer, onAnswer }: InputProps) {
  return (
    <input className="wd-blank-answer rounded border border-neutral-300 px-3 py-2" placeholder="Your answer"
      value={typeof answer === "string" ? answer : ""} disabled={!onAnswer}
      onChange={(e) => onAnswer?.(e.target.value)} />
  );
}

// Props: the question, the current answer, an optional change handler, and an optional grade.
// RUBRIC: Persist Answers — correct answers shown green with ✓, incorrect red with ✗
export default function QuestionView({
  question,
  answer,
  onAnswer,
  result,
}: InputProps & { result?: boolean }) {
  let borderClass = "border-neutral-300";
  if (result === true) borderClass = "border-green-600 bg-green-50";
  if (result === false) borderClass = "border-red-600 bg-red-50";
  return (
    <div className={`wd-question mb-4 rounded border-2 p-4 ${borderClass}`}>
      <div className="mb-2 flex justify-between font-semibold">
        <span>
          {result === true && <span className="wd-correct me-2 text-green-700">✓</span>}
          {result === false && <span className="wd-incorrect me-2 text-red-700">✗</span>}
          {question.title}
        </span>
        <span>{question.points} pts</span>
      </div>
      <HtmlView html={question.question} className="mb-3" />
      {question.type === "MULTIPLE_CHOICE" && (
        <MultipleChoiceInput question={question} answer={answer} onAnswer={onAnswer} />
      )}
      {question.type === "TRUE_FALSE" && (
        <TrueFalseInput question={question} answer={answer} onAnswer={onAnswer} />
      )}
      {question.type === "FILL_IN_BLANK" && (
        <BlankInput question={question} answer={answer} onAnswer={onAnswer} />
      )}
    </div>
  );
}
