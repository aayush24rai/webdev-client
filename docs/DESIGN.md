# Kambaz Quizzes: design

Aayush Rai, CS5610 section 09. Branch `project` of `webdev-client` and `webdev-server`.

## Goals

- Faculty can create, edit, preview, publish and delete quizzes in their courses, with three question
  types: multiple choice, true/false and fill in the blank.
- Students can take published quizzes within an attempt limit, and see their last attempt graded.
- Keep the code simple enough to explain line by line: reuse the existing Kambaz patterns and add no new
  libraries except one small WYSIWYG editor.

## Architecture

```
Browser (Next.js on Vercel)                     Express server (Render)                  MongoDB Atlas
--------------------------------                ---------------------------------        -------------------
Quiz screens (courses/[cid]/quizzes/*)          Kambaz/Quizzes/routes.ts                 database
   |  useState + useEffect                         |  checks the role (Kambaz/auth.ts)      "kambaz-project"
   v                                               v                                       collections:
courses/client.ts  --- axios + cookie --->      QuizzesDao / QuizAttemptsDao  --->       quizzes
   (one function per API call)                     |                                       quizAttempts
                                                   v                                       users, courses,
                                                QuizModel / QuizAttemptModel               enrollments, ...
                                                (Mongoose schema -> model)
```

Every feature follows the same chain as the rest of Kambaz:
**screen → client.ts → route → DAO → model → MongoDB**, and the JSON comes back the same way.

## Data model

**Quiz** (`quizzes` collection), one document per quiz:

| Field | Type | Default |
|---|---|---|
| `_id`, `course` | string (uuid / course id) | |
| `title`, `description` (HTML) | string | "New Quiz", "" |
| `published` | boolean | false |
| `quizType` | GRADED_QUIZ / PRACTICE_QUIZ / GRADED_SURVEY / UNGRADED_SURVEY | GRADED_QUIZ |
| `assignmentGroup` | QUIZZES / EXAMS / ASSIGNMENTS / PROJECT | QUIZZES |
| `shuffleAnswers`, `oneQuestionAtATime` | boolean | true |
| `multipleAttempts`, `webcamRequired`, `lockQuestionsAfterAnswering` | boolean | false |
| `timeLimit` (minutes), `howManyAttempts` | number | 20, 1 |
| `showCorrectAnswers` | AFTER_SUBMISSION / AFTER_DUE_DATE / NEVER | AFTER_SUBMISSION |
| `accessCode` | string | "" |
| `dueDate`, `availableDate`, `untilDate` | "YYYY-MM-DD" string | |
| `questions` | embedded array of Question | [] |

**Question** (embedded in its quiz): `_id`, `type` (MULTIPLE_CHOICE / TRUE_FALSE / FILL_IN_BLANK), `title`,
`points`, `question` (HTML), `choices: [{ _id, text, correct }]`, `correctAnswer` (true/false questions),
`possibleAnswers: [string]` (fill in the blank).

**QuizAttempt** (`quizAttempts` collection), one document per student submission: `_id`, `quiz`, `user`,
`attemptNumber`, `answers` ({ questionId: answer }), `score`, `results` ({ questionId: true/false }),
`submittedAt`.

A quiz's points are never stored. `getQuizPoints(quiz)` adds up the question points.

## Key decisions and why

| Decision | Why |
|---|---|
| Questions are **embedded** in the quiz | They're only ever read and saved with their quiz, so one document means one read and one save. |
| Attempts get their **own collection**, one document per submission | Each student's answers stay separate. Counting documents gives the attempts used, and the newest one is "the last attempt". |
| **One `gradeQuiz` function** on the server (`QuizAttempts/grading.ts`) | Student submissions and faculty previews are graded the same way, and it's unit tested (`npm test`). |
| Grading happens on the **server**, and students never receive the answer key (`hideAnswers`) | A student can't read the correct answers in the browser's developer tools. |
| **Role checks on the server** (`Kambaz/auth.ts`), not only hidden buttons | Hiding a button doesn't stop someone from sending the request with curl. Wrong role gets 403 and no session gets 401. |
| Each attempt saves its `results` | The ✓ / ✗ shown later always match the grade, even if faculty edit the quiz afterwards. |
| **One `getAvailability` helper** (client, `quizHelpers.ts`) | One place decides "Closed / Available / Not available until". Dates are "YYYY-MM-DD" strings, so plain `<` and `>` compare them. |
| Details and Questions tabs are **two pages** (`edit`, `edit/questions`) | Preview's "Edit Quiz" can link straight to the Questions tab. Each tab has its own Save / Cancel. |
| Local `useState` on each quiz screen, no shared store | Every screen loads the one quiz it needs. There's nothing to keep in sync. |
| `react-simple-wysiwyg` for HTML | One small package (~4 kB) with no dependencies that works with React 19. |
| Users edit only themselves | `PUT /api/users/:id` needs that user or an ADMIN, and `DELETE` needs an ADMIN. Before this, anyone could change the admin's password. The People panel shows edit/delete to admins only, and Lab 6's edit/delete work only when signed in as an ADMIN. |
| `dompurify` before showing HTML | Anyone can sign up as faculty, so quiz HTML is untrusted. DOMPurify removes scripts and keeps formatting. The owner approved this second library after the security review. |
| Separate database `kambaz-project` | The Assignment 6 data in `kambaz` is never touched. |

### Known limitations (on purpose, to keep the project simple)

- Time limit, shuffle, one question at a time, webcam, lock questions and access code are saved and shown,
  but not enforced while a student takes the quiz. The rubric only requires editing them.
- "Show correct answers" is saved but not used: Results always show ✓/✗ per question and never the
  answer key. (With NEVER, a ✗ on a true/false question still tells the student the other answer.)
- Availability dates are checked in the browser (Quiz Details hides Start, and the Take page sends
  a student back if the quiz is closed). The server checks only "published" and the attempt limit.
- Roles are checked, but not course membership: any FACULTY account can edit any course's quizzes,
  and a signed-in student can open a published quiz of a course they are not enrolled in.
- Anyone can sign up as FACULTY (the assignment asks for a role dropdown at sign up), so "faculty"
  is not a real trust boundary on a public deployment.
- Quiz HTML is cleaned with DOMPurify when it is shown, not when it is saved, so the database can
  still hold harmful HTML (it just never runs in Kambaz).

## User guide

### Faculty (e.g. `iron_man` / `stark123`)

1. **Dashboard** shows your courses. Use the form to add a course, or a card's Edit / Delete.
2. Open a course → **Quizzes**. Click **+ Quiz**. A "New Quiz" opens in the Details editor.
3. **Details tab**: set the title, the description (WYSIWYG) and the options and dates. **Save** opens
   Quiz Details, **Save & Publish** publishes and returns to the list, and **Cancel** discards your changes.
4. **Questions tab**: **New Question** adds a multiple choice question. Pick the type, then fill in the title,
   points, question text and answers. **Update Question** keeps it and **Cancel** undoes it. Then click the
   page's **Save** (this doesn't publish).
5. **Quiz Details** → **Preview** to take the quiz yourself. You'll see your score and ✓ / ✗. Nothing is saved.
6. On the Quiz List, click 🚫 to publish (it becomes ✅). The ⋮ menu has Edit, Delete,
   Publish/Unpublish, and Sort by name / due date / available date.

### Students (e.g. `dark_knight` / `wayne123`)

1. **Dashboard** shows the courses you're enrolled in. **Enroll in courses** lists every course with
   Enroll / Unenroll.
2. Open a course → **Quizzes**. You see the published quizzes, with your last score once you've taken one.
3. Open a quiz → **Start Quiz**, answer, then **Submit Quiz** (you can't change your answers after this).
4. **Results** show your last attempt: score, time, and each answer marked ✓ (green) or ✗ (red).
   **Retake Quiz** appears only while you have attempts left.
