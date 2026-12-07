"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/QuizSummary.tsx
// PURPOSE: Faculty part of Quiz Details: Preview and Edit buttons, then a two-column table of
//          every quiz setting (Quiz Type through the Until date).
// WHO USES IT: [qid]/page.tsx (Quiz Details) when the user is faculty.
// DATA FLOW: no server calls; it shows the quiz Quiz Details already loaded.
import Link from "next/link";
import {
  type Quiz,
  ASSIGNMENT_GROUP_LABELS,
  QUIZ_TYPE_LABELS,
  SHOW_CORRECT_ANSWERS_LABELS,
  formatDate,
  getQuizPoints,
} from "../quizHelpers";

// true/false -> "Yes"/"No" for the table.
function yesNo(value: boolean) {
  if (value) return "Yes";
  return "No";
}

// Builds the [label, value] rows of the settings table, in the order the requirements list them.
// RUBRIC: Quiz Details — faculty see a summary of every quiz property
// DEMO NOTE: to show a new quiz field, add one more [label, value] row here.
function summaryRows(quiz: Quiz) {
  const rows = [
    ["Quiz Type", QUIZ_TYPE_LABELS[quiz.quizType]],
    // RUBRIC: Quiz Details — Points is the sum of all question points
    ["Points", String(getQuizPoints(quiz))],
    ["Assignment Group", ASSIGNMENT_GROUP_LABELS[quiz.assignmentGroup]],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
    ["Time Limit", `${quiz.timeLimit} Minutes`],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
  ];
  if (quiz.multipleAttempts) {
    rows.push(["How Many Attempts", String(quiz.howManyAttempts)]);
  }
  rows.push(
    ["Show Correct Answers", SHOW_CORRECT_ANSWERS_LABELS[quiz.showCorrectAnswers]],
    ["Access Code", quiz.accessCode || "(none)"],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
    ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
    ["Due", formatDate(quiz.dueDate)],
    ["Available", formatDate(quiz.availableDate)],
    ["Until", formatDate(quiz.untilDate)],
  );
  return rows;
}

// Props: the course id (for links) and the quiz to summarize.
export default function QuizSummary({ cid, quiz }: { cid: string; quiz: Quiz }) {
  return (
    <div>
      <div className="mb-4 flex gap-2">
        {/* RUBRIC: Quiz Details — Preview opens Quiz Preview */}
        <Link
          id="wd-quiz-preview-btn"
          href={`/courses/${cid}/quizzes/${quiz._id}/preview`}
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm text-neutral-900 no-underline"
        >
          Preview
        </Link>
        {/* RUBRIC: Quiz Details — Edit opens the Quiz Editor */}
        <Link
          id="wd-quiz-edit-btn"
          href={`/courses/${cid}/quizzes/${quiz._id}/edit`}
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm text-neutral-900 no-underline"
        >
          Edit
        </Link>
      </div>
      <table id="wd-quiz-summary" className="text-sm">
        <tbody>
          {summaryRows(quiz).map(([label, value]) => (
            <tr key={label}>
              <th className="py-1 pr-6 text-right font-semibold">{label}</th>
              <td className="py-1">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
