"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/edit/DetailsForm.tsx
// PURPOSE: The inputs of the Details tab: title, description (WYSIWYG), quiz type,
//          assignment group, the options (QuizOptionsForm) and the three dates.
// WHO USES IT: edit/page.tsx, which owns the `quiz` state and the Save / Cancel buttons.
// DATA FLOW: typing -> setQuiz({ ...quiz, field: value }) -> the editor page's state
//            (nothing reaches the server until the page's Save).
import HtmlEditor from "../../HtmlEditor";
import QuizOptionsForm from "./QuizOptionsForm";
import { type Quiz, ASSIGNMENT_GROUP_LABELS, QUIZ_TYPE_LABELS } from "../../quizHelpers";

const inputClass = "w-full rounded border border-neutral-300 px-3 py-2";
const labelClass = "mb-1 block font-semibold";

// Props: the quiz being edited and the setter for it.
export default function DetailsForm({ quiz, setQuiz }: { quiz: Quiz; setQuiz: (quiz: Quiz) => void }) {
  return (
    <div className="space-y-4">
      {/* RUBRIC: Quiz Details Editor — edit Title (text input) and Description (WYSIWYG) */}
      <div>
        <label htmlFor="wd-quiz-title-input" className={labelClass}>Title</label>
        <input id="wd-quiz-title-input" value={quiz.title} className={inputClass}
          onChange={(e) => setQuiz({ ...quiz, title: e.target.value })} />
      </div>
      <div>
        <span className={labelClass}>Description</span>
        <HtmlEditor id="wd-quiz-description" value={quiz.description}
          onChange={(html) => setQuiz({ ...quiz, description: html })} />
      </div>
      {/* RUBRIC: Quiz Details Editor — edit Quiz Type and Assignment Group */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="wd-quiz-type" className={labelClass}>Quiz Type</label>
          <select id="wd-quiz-type" value={quiz.quizType} className={`${inputClass} bg-white`}
            onChange={(e) => setQuiz({ ...quiz, quizType: e.target.value })}>
            {Object.keys(QUIZ_TYPE_LABELS).map((value) => (
              <option key={value} value={value}>{QUIZ_TYPE_LABELS[value]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="wd-assignment-group" className={labelClass}>Assignment Group</label>
          <select id="wd-assignment-group" value={quiz.assignmentGroup} className={`${inputClass} bg-white`}
            onChange={(e) => setQuiz({ ...quiz, assignmentGroup: e.target.value })}>
            {Object.keys(ASSIGNMENT_GROUP_LABELS).map((value) => (
              <option key={value} value={value}>{ASSIGNMENT_GROUP_LABELS[value]}</option>
            ))}
          </select>
        </div>
      </div>
      <QuizOptionsForm quiz={quiz} setQuiz={setQuiz} />
      {/* RUBRIC: Quiz Details Editor — edit Due, Available and Until dates */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label htmlFor="wd-quiz-due-date" className={labelClass}>Due</label>
          <input id="wd-quiz-due-date" type="date" value={quiz.dueDate ?? ""} className={inputClass}
            onChange={(e) => setQuiz({ ...quiz, dueDate: e.target.value })} />
        </div>
        <div>
          <label htmlFor="wd-quiz-available-date" className={labelClass}>Available from</label>
          <input id="wd-quiz-available-date" type="date" value={quiz.availableDate ?? ""} className={inputClass}
            onChange={(e) => setQuiz({ ...quiz, availableDate: e.target.value })} />
        </div>
        <div>
          <label htmlFor="wd-quiz-until-date" className={labelClass}>Until</label>
          <input id="wd-quiz-until-date" type="date" value={quiz.untilDate ?? ""} className={inputClass}
            onChange={(e) => setQuiz({ ...quiz, untilDate: e.target.value })} />
        </div>
      </div>
    </div>
  );
}
