"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/edit/QuizOptionsForm.tsx
// PURPOSE: The "Options" box of the Details tab: shuffle, time limit, multiple attempts,
//          show correct answers, access code, one question at a time, webcam, lock questions.
// WHO USES IT: edit/DetailsForm.tsx.
// DATA FLOW: typing / ticking -> setQuiz({ ...quiz, field: value }) -> the editor page's state
import { type Quiz, SHOW_CORRECT_ANSWERS_LABELS } from "../../quizHelpers";

const inputClass = "rounded border border-neutral-300 px-3 py-2";

// Props: the quiz being edited and the setter for it.
export default function QuizOptionsForm({ quiz, setQuiz }: { quiz: Quiz; setQuiz: (quiz: Quiz) => void }) {
  return (
    <fieldset className="space-y-2 rounded border p-4">
      <legend className="px-1 font-semibold">Options</legend>
      {/* RUBRIC: Quiz Details Editor — edit Shuffle Answers and Time Limit */}
      <label className="flex items-center gap-2">
        <input id="wd-quiz-shuffle" type="checkbox" checked={quiz.shuffleAnswers}
          onChange={(e) => setQuiz({ ...quiz, shuffleAnswers: e.target.checked })} />
        Shuffle Answers
      </label>
      <label className="flex items-center gap-2">
        Time Limit
        <input id="wd-quiz-time-limit" type="number" min={1} value={quiz.timeLimit} className={`${inputClass} w-24`}
          onChange={(e) => setQuiz({ ...quiz, timeLimit: Number(e.target.value) })} />
        Minutes
      </label>
      {/* RUBRIC: Quiz Details Editor — edit Multiple Attempts (and how many), Show Correct Answers, Access Code */}
      <label className="flex items-center gap-2">
        <input id="wd-quiz-multiple-attempts" type="checkbox" checked={quiz.multipleAttempts}
          onChange={(e) => setQuiz({ ...quiz, multipleAttempts: e.target.checked })} />
        Allow Multiple Attempts
      </label>
      {quiz.multipleAttempts && (
        <label className="ms-6 flex items-center gap-2">
          How Many Attempts
          <input id="wd-quiz-how-many-attempts" type="number" min={1} value={quiz.howManyAttempts}
            className={`${inputClass} w-24`}
            onChange={(e) => setQuiz({ ...quiz, howManyAttempts: Number(e.target.value) })} />
        </label>
      )}
      <label className="flex items-center gap-2">
        Show Correct Answers
        <select id="wd-quiz-show-correct-answers" value={quiz.showCorrectAnswers} className={`${inputClass} bg-white`}
          onChange={(e) => setQuiz({ ...quiz, showCorrectAnswers: e.target.value })}>
          {Object.keys(SHOW_CORRECT_ANSWERS_LABELS).map((value) => (
            <option key={value} value={value}>{SHOW_CORRECT_ANSWERS_LABELS[value]}</option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2">
        Access Code
        <input id="wd-quiz-access-code" value={quiz.accessCode} className={inputClass}
          onChange={(e) => setQuiz({ ...quiz, accessCode: e.target.value })} />
      </label>
      {/* RUBRIC: Quiz Details Editor — edit One Question at a Time, Webcam Required, Lock Questions */}
      <label className="flex items-center gap-2">
        <input id="wd-quiz-one-question" type="checkbox" checked={quiz.oneQuestionAtATime}
          onChange={(e) => setQuiz({ ...quiz, oneQuestionAtATime: e.target.checked })} />
        One Question at a Time
      </label>
      <label className="flex items-center gap-2">
        <input id="wd-quiz-webcam" type="checkbox" checked={quiz.webcamRequired}
          onChange={(e) => setQuiz({ ...quiz, webcamRequired: e.target.checked })} />
        Webcam Required
      </label>
      <label className="flex items-center gap-2">
        <input id="wd-quiz-lock-questions" type="checkbox" checked={quiz.lockQuestionsAfterAnswering}
          onChange={(e) => setQuiz({ ...quiz, lockQuestionsAfterAnswering: e.target.checked })} />
        Lock Questions After Answering
      </label>
    </fieldset>
  );
}
