// FILE: app/(kambaz)/courses/[cid]/quizzes/quizHelpers.ts
// PURPOSE: Shared quiz pieces with no screen of their own: the Quiz / Question / Attempt
//          types, the ONE points helper, the ONE availability helper, date formatting,
//          the labels shown for each dropdown value, and makers for new questions and choices.
// WHO USES IT: every quiz screen and courses/client.ts (types only).
// DATA FLOW: no server calls here; screens pass in a quiz they already loaded.

// ---------- types (field names match the server's quiz schema) ----------
export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";

export type Choice = {
  _id: string;
  text: string;
  correct?: boolean; // students never receive this field
};

export type Question = {
  _id: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string; // HTML
  choices: Choice[]; // multiple choice
  correctAnswer?: boolean; // true/false (hidden from students)
  possibleAnswers?: string[]; // fill in the blank (hidden from students)
};

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string; // HTML
  published: boolean;
  quizType: string;
  assignmentGroup: string;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: string;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate?: string; // "YYYY-MM-DD"
  availableDate?: string;
  untilDate?: string;
  questions: Question[];
};

// The fields the Quiz List can be sorted by.
export type SortField = "title" | "dueDate" | "availableDate";

// The student's answers: { [questionId]: choice id | true/false | typed text }.
export type Answers = { [questionId: string]: string | boolean };

// What gradeQuiz on the server returns: right (true) or wrong (false) per question.
export type Results = { [questionId: string]: boolean };

export type Attempt = {
  _id: string;
  attemptNumber: number;
  answers: Answers;
  score: number;
  results: Results;
  submittedAt: string;
};

// ---------- labels shown for each stored value ----------
// DEMO NOTE: to add a quiz type, add it here AND to the enum in the server's Quizzes/schema.ts.
export const QUIZ_TYPE_LABELS: { [value: string]: string } = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
};
export const ASSIGNMENT_GROUP_LABELS: { [value: string]: string } = {
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
};
export const SHOW_CORRECT_ANSWERS_LABELS: { [value: string]: string } = {
  AFTER_SUBMISSION: "Immediately after submission",
  AFTER_DUE_DATE: "After the due date",
  NEVER: "Never",
};
export const QUESTION_TYPE_LABELS: { [value: string]: string } = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True/False",
  FILL_IN_BLANK: "Fill in the Blank",
};

// ---------- helpers ----------

// Total points of a quiz = the sum of its questions' points. Points are never typed in.
// Input: anything with a questions array. Output: a number.
// RUBRIC: Quiz Details — Points is the sum of all question points
export function getQuizPoints(quiz: { questions: Question[] }) {
  let total = 0;
  for (const question of quiz.questions) {
    total = total + Number(question.points || 0);
  }
  return total;
}

// Today's date as "YYYY-MM-DD" in the browser's time zone, the same format the quiz dates use.
export function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0"); // getMonth() counts from 0
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// Turns "2026-12-20" into "Dec 20, 2026". Empty dates show as "-".
export function formatDate(date?: string) {
  if (!date) return "-";
  // "T00:00" makes JavaScript read the date in local time (otherwise it is UTC and may show a day early).
  return new Date(`${date}T00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// The label getAvailability returns for an open quiz. Other screens compare against this
// constant (not the words), so changing the wording here can't break the Start Quiz button.
export const AVAILABLE = "Available";

// The ONE place availability is decided. "YYYY-MM-DD" strings compare correctly as text,
// so plain < and > work. Input: the quiz and (optionally) today's date. Output: the label.
// RUBRIC: Quiz List — Closed / Available / Not available until <AVAILABLE DATE>
// DEMO NOTE: to change the wording, edit the "Closed" and "Not available until" lines below,
//            or the AVAILABLE constant above.
export function getAvailability(quiz: Quiz, today: string = todayString()) {
  if (quiz.untilDate && today > quiz.untilDate) {
    return "Closed";
  }
  if (quiz.availableDate && today < quiz.availableDate) {
    return `Not available until ${formatDate(quiz.availableDate)}`;
  }
  return AVAILABLE;
}

// A new, empty answer choice. crypto.randomUUID() makes a unique id in the browser.
export function newChoice(correct: boolean): Choice {
  return { _id: crypto.randomUUID(), text: "", correct };
}

// A new question: multiple choice by default, 1 point, one choice already marked correct.
// RUBRIC: Questions Editor — New Question is multiple choice by default
// DEMO NOTE: to change what a new question starts with (e.g. 5 points), edit this object.
export function newQuestion(): Question {
  return {
    _id: crypto.randomUUID(),
    type: "MULTIPLE_CHOICE",
    title: "New Question",
    points: 1,
    question: "",
    choices: [newChoice(true), newChoice(false)],
    correctAnswer: true,
    possibleAnswers: [],
  };
}
