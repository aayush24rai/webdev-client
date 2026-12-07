# Kambaz Quizzes: code walk

Where every rubric feature lives, in plain English, plus the live changes the grader is most
likely to ask for. Client paths are relative to `webdev-client/`, server paths to `webdev-server/`.
Every feature is tagged in the code with `// RUBRIC: <section> — <requirement>`, so you can also
search for `RUBRIC: Quiz List` (Cmd+Shift+F) to jump straight to it. Line numbers are from the
submitted `project` branch.

Short names used below:
- `Q/` = `app/(kambaz)/courses/[cid]/quizzes/` (client)
- `QA/` = `Kambaz/QuizAttempts/` (server)

## How one request travels (say this once at the start)

```
Screen (page.tsx)  ->  courses/client.ts (axios, sends the session cookie)
   ->  Express route (Kambaz/Quizzes/routes.ts)  ->  role check (Kambaz/auth.ts)
   ->  DAO (Kambaz/Quizzes/dao.ts)  ->  Mongoose model  ->  MongoDB "kambaz-project"
```

It's the same pattern as Modules and Assignments in A6: **schema → model → DAO → routes →
client.ts → page**. The quiz code has two collections:
- `quizzes`: each quiz embeds its questions.
- `quizAttempts`: one document per student submission.

## The four "only one place" rules

| Rule | Where | Why it matters |
|---|---|---|
| Who is signed in / may they do this | server `Kambaz/auth.ts` (`getCurrentUser`, `requireFaculty`, `isFaculty`, `isAdmin`) | Every role check goes through it, so rules can't drift apart. |
| Grading | server `QA/grading.ts` → `gradeQuiz` | Real attempts and faculty Preview use the same function, so they can't disagree. Tested by `npm test` (9 tests). |
| Availability | client `Q/quizHelpers.ts:132` → `getAvailability` | The list, the details page and the Take page all ask the same helper. |
| Points total | client `Q/quizHelpers.ts:98` → `getQuizPoints` | Sum of question points, used by the list, details, editor and results. |

---

## 1. Authentication and Authorization (5)

- **Role at sign up:**
  - Client `app/(kambaz)/account/signup/page.tsx:68`: the Student/Faculty dropdown (`#wd-role`).
  - Server `Kambaz/Users/routes.ts:26`: rejects any role except FACULTY or STUDENT (400).
    The allowed list is `SIGNUP_ROLES` at the top of that file.
- **Faculty-only actions are enforced on the server.** `Kambaz/auth.ts:22` defines `requireFaculty`.
  It answers 401 if nobody is signed in and 403 if a student tries. Create, update and delete
  call it for courses, modules, assignments and quizzes, and so does Preview.
- **Client hides faculty controls.**
  - `isFaculty(user)` in `app/(kambaz)/account/AccountContext.tsx` decides what to show.
  - The editor and preview pages also refuse students: `Q/[qid]/edit/page.tsx:53`,
    `Q/[qid]/edit/questions/page.tsx:86`, `Q/[qid]/preview/page.tsx:54`.
- **Only an ADMIN can change roles.**
  - `removeRoleUnlessAdmin` in `Kambaz/auth.ts`.
  - The Profile role dropdown is disabled for everyone else.
- **Accounts:** you can edit only your own account; only an ADMIN can delete users
  (`updateUser` / `deleteUser` in `Kambaz/Users/routes.ts`).
- **Students never receive the answer key.** `hideAnswers` in `Kambaz/Quizzes/routes.ts` strips
  `correct`, `correctAnswer`, `possibleAnswers` and the access code before sending a quiz to a student.

## 2. Courses per User (5)

- **Dashboard shows only my courses:**
  - `app/(kambaz)/dashboard/page.tsx:47` calls `findMyCourses()`, i.e. `GET /api/users/current/courses`.
  - Faculty are enrolled in the courses they create: the server enrolls the creator in
    `Kambaz/Courses/routes.ts`.
- **Only faculty see the course form:** `dashboard/page.tsx:102` (`canEdit`).
- **Enroll page:** `app/(kambaz)/dashboard/enroll/page.tsx:40` lists every course with Enroll/Unenroll.
  The Dashboard links to it at `dashboard/page.tsx:111`.
- **Card opens Home:** `app/(kambaz)/dashboard/CourseCard.tsx` links to `/courses/<id>/home`.
- **Students can't edit course content:**
  - Client: `courses/[cid]/modules/page.tsx:27` and `courses/[cid]/assignments/page.tsx:24` (`canEdit`).
  - Server: `Kambaz/Courses/routes.ts:46` and `requireFaculty` in the Modules and Assignments routes.

## 3. Quiz List (16): `Q/page.tsx`, `Q/QuizListItem.tsx`, `Q/QuizContextMenu.tsx`

| Requirement | Where |
|---|---|
| Lists this course's quizzes | client `Q/page.tsx:44`; server `Kambaz/Quizzes/routes.ts:32` (students: published only) |
| Empty list message | `Q/page.tsx:86` |
| "+ Quiz" creates "New Quiz", opens the editor | `Q/page.tsx:53`; server `Kambaz/Quizzes/routes.ts:64` (schema defaults) |
| ⋮ Edit / Delete / Publish | `Q/QuizContextMenu.tsx:49`, `Q/page.tsx:59` (delete), `QuizContextMenu.tsx:58` |
| Delete also removes the quiz's attempts | server `Kambaz/Quizzes/routes.ts:89` |
| Sort by name / due / available | `sortQuizzes` at `Q/page.tsx:23` (in the ⋮ menu) |
| 🚫 / ✅ toggle | `Q/QuizListItem.tsx:69`; server `PUT /api/quizzes/:id/publish` at `Kambaz/Quizzes/routes.ts:99` |
| New quizzes are unpublished | server `Kambaz/Quizzes/schema.ts` (`published` default false), `Kambaz/Quizzes/dao.ts:13` |
| Title opens Quiz Details | `Q/QuizListItem.tsx:50` |
| Closed / Available / Not available until | `getAvailability`, `Q/quizHelpers.ts:132` |
| Due, points, # questions | `Q/QuizListItem.tsx:57` |
| Student's last score | `Q/QuizListItem.tsx:35` (calls `GET /api/quizzes/:id/attempts/latest`) |

## 4. Quiz Details (8): `Q/[qid]/page.tsx`

- The page picks one of two views:
  - Faculty → `Q/[qid]/QuizSummary.tsx`.
  - Student → `Q/[qid]/StudentQuizStart.tsx`.
- **Every property:** `summaryRows` at `QuizSummary.tsx:24`, one `[label, value]` row per property.
- **Points:** `QuizSummary.tsx:29` uses `getQuizPoints`.
- **Preview / Edit buttons:** `QuizSummary.tsx:57` and `:65`.
- **Student Start button:** `StudentQuizStart.tsx:51`.
  - It shows only when the quiz is Available, attempts are left, and the quiz has questions (`:33`).

## 5. Quiz Details Editor (14): `Q/[qid]/edit/`

- **Tabs** (Details default, Questions): `edit/QuizEditorTabs.tsx:10`.
- **Title + WYSIWYG description:** `edit/DetailsForm.tsx:19`.
  - The editor is `Q/HtmlEditor.tsx:11`, which wraps the `react-simple-wysiwyg` library.
- **Fields:**
  - Quiz Type and Assignment Group: `DetailsForm.tsx:30`.
  - Dates: `DetailsForm.tsx:52`.
- **Options:** `edit/QuizOptionsForm.tsx`:
  - Shuffle and Time Limit: `:16`.
  - Multiple attempts (+ How Many, shown only when ticked), Show Correct Answers, Access Code: `:28`.
  - One at a time, Webcam, Lock: `:56`.
- **Buttons:** `edit/page.tsx`:
  - **Save** → Details: `:39`.
  - **Save and Publish** → List: `:46`.
  - **Cancel** → List, nothing sent: `:62`.
- **How it works:** the page edits a local copy (`quiz` state). Nothing reaches the server until
  Save, which sends `PUT /api/quizzes/:id`.

## 6. Quiz Questions Editor (24): `Q/[qid]/edit/questions/`

- **page.tsx:** keeps a LOCAL copy of the questions, plus `editingIds` (which questions are open).
  - **New Question** adds MC at the bottom, already open: `:46`.
  - **Points total:** `:91`.
  - **Empty message:** `:93`.
  - **Save / Cancel:** `:71` and `:106`. Save sends the questions without changing `published`.
  - If a question is still open, Save asks first.
- **QuestionCard.tsx:24:** shows one question, either as a preview (with Edit/Delete) or as its editor.
- **QuestionEditor.tsx:** works on a `draft` copy, so Cancel just throws it away.
  - Title, points and type dropdown: `:32`.
  - Cancel / Update Question: `:63`.
- **Answer editors**, one per type:
  - Multiple choice: `ChoicesEditor.tsx:11`. A radio marks the one correct choice. Removing the
    correct one makes the first choice correct.
  - True/false: `TrueFalseEditor.tsx:8`.
  - Fill in the blank: `PossibleAnswersEditor.tsx:10`.
- **Default new question** (MC, 1 point, 2 choices): `newQuestion()` in `Q/quizHelpers.ts:151`.

## 7. Quiz Preview (10): `Q/[qid]/preview/page.tsx`

- **Answering:** `:68`, the same `QuestionView` component students use.
- **Submit:**
  - `:44` calls `POST /api/quizzes/:id/preview` (server `QA/routes.ts:103`).
  - The server grades with the same `gradeQuiz` and **saves nothing**.
- **After grading:** inputs become read-only, and ✓/✗ show per question.
- **Edit Quiz** opens the Questions tab: `:88`.

## 8. Persist Student Answers (18)

- **Take:** `Q/[qid]/take/page.tsx`. Submit sends `POST /api/quizzes/:id/attempts` (`:53`).
  - With no attempts left it sends you to Results (`:32`).
  - If the quiz is closed or not open yet, it sends you back to Details.
- **Server submit:** `QA/routes.ts:54`.
  - `checkCanSubmit` checks, in order: published, the student is enrolled in the course, attempts left.
  - Then it runs `gradeQuiz` and saves an attempt with the answers, score, ✓/✗ results and time.
  - There is no route to edit an attempt.
- **Attempt limit:** `getMaxAttempts` at `QA/routes.ts:15`. It is `howManyAttempts` when Multiple
  Attempts is on, otherwise 1, and never less than 1.
- **Each student separate:** the attempt's `user` field, `QA/schema.ts:8`.
  - A unique index (quiz + user + attempt number) stops a double-click from saving two attempts.
- **Only the last attempt:** `findLatestAttempt` in `QA/dao.ts:14` sorts by attempt number, newest first.
- **Results page:** `Q/[qid]/results/page.tsx`:
  - Last attempt with score and time: `:44`.
  - Read-only answers: `:50`.
  - Retake button only while attempts remain: `:56`.
- **Green ✓ / red ✗:** `Q/QuestionView.tsx:63`.
- **Fill in the blank ignores case and spaces:** `QA/grading.ts:18`.

## Security extras (added after the review)

- **Quiz HTML is cleaned:** `Q/HtmlView.tsx` runs DOMPurify before showing quiz HTML. This removes
  scripts and keeps formatting.
- **Students only take quizzes in their own courses:** the enrollment check in `checkCanSubmit`.
- **Known limitations:** listed in `docs/DESIGN.md`. For example:
  - Any faculty member can edit any course's quizzes.
  - Time limit, shuffle and access code are saved but not enforced.

---

## 15 likely live-change requests

Locally, `npm run dev` reloads both apps on save (the server uses nodemon). Nothing needs a restart.

| # | Request | File | Change |
|---|---|---|---|
| 1 | "New quizzes should be called *Untitled Quiz*" | server `Kambaz/Quizzes/schema.ts:40` | `title: { type: String, default: "Untitled Quiz" }` |
| 2 | "Default time limit 30 minutes" | server `Kambaz/Quizzes/schema.ts:54` | `default: 20` → `default: 30` |
| 3 | "New quizzes allow multiple attempts (3)" | server `Kambaz/Quizzes/schema.ts:55-56` | `multipleAttempts` default `true`; `howManyAttempts` default `3` |
| 4 | "New questions start at 5 points" | client `Q/quizHelpers.ts:158` (`newQuestion`) | `points: 1` → `points: 5` (and the server default `points` in `Kambaz/Quizzes/schema.ts:26`) |
| 5 | "New questions should be True/False" | client `Q/quizHelpers.ts` `newQuestion()` | `type: "TRUE_FALSE"` and `correctAnswer: true` |
| 6 | "Make fill in the blank case-sensitive" | server `QA/grading.ts:20-23` | remove both `.toLowerCase()` calls |
| 7 | "Say *Opens on …* instead of *Not available until …*" | client `Q/quizHelpers.ts` `getAvailability` | change the template string in the second `return` |
| 8 | "Sort Z→A / newest first" | client `Q/page.tsx:24-32` `sortQuizzes` | `return second.localeCompare(first);` |
| 9 | "Change the empty-list message" | client `Q/page.tsx:89` (faculty) / `:94` (students) | edit the text |
| 10 | "Use ✔/✖ (or text) instead of ✅/🚫" | client `Q/QuizListItem.tsx:76` | `{quiz.published ? "Published" : "Unpublished"}` |
| 11 | "Show one more property on Quiz Details" | client `Q/[qid]/QuizSummary.tsx:26` `summaryRows` | add `["Published", yesNo(quiz.published)]` as a new row (any field works the same way) |
| 12 | "Let TAs sign up too" | server `Kambaz/Users/routes.ts:12` + client `account/signup/page.tsx:75` | add `"TA"` to `SIGNUP_ROLES`; add `<option value="TA">TA</option>` |
| 13 | "Let ADMIN act as faculty" | server `Kambaz/auth.ts` `isFaculty` + client `account/AccountContext.tsx:37` `isFaculty` | `return user?.role === "FACULTY" \|\| user?.role === "ADMIN";` in **both** |
| 14 | "Change the submit confirmation" | client `Q/[qid]/take/page.tsx:55` | edit the `window.confirm("…")` text (or delete the line to skip confirming) |
| 15 | "Show correct answers in blue instead of green" | client `Q/QuestionView.tsx:71,77` | `border-green-600 bg-green-50` → `border-blue-600 bg-blue-50`; `text-green-700` → `text-blue-700` |
| 16 | "Add a new quiz type, *Pop Quiz*" | client `Q/quizHelpers.ts:70` + server `Kambaz/Quizzes/schema.ts` `quizType` enum | add `POP_QUIZ: "Pop Quiz"` to `QUIZ_TYPE_LABELS` and `"POP_QUIZ"` to the enum |

After a change, re-run the screen that shows it. For server changes, also run `npm test` if you
touched `grading.ts`.
