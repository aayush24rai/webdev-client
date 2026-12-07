# Task: Kambaz Quizzes final project (both repos, branch `project`)

**Date:** 2026-12-06
**Status:** approved (2026-12-06)
**Risk:** high. It adds server-side role checks (auth), stores per-student answers and scores (user data), uses a new database, and deploys a new Render service.

## Goal
Add a Canvas-style Quizzes section to Kambaz. Faculty create, edit, preview, publish and
delete quizzes with three question types. Students take published quizzes within an
attempt limit and see their last attempt graded with ✓/✗. "Done" means every one of the 54
rubric lines (100 pts) passes in a browser on the live URLs, the code follows the
project CLAUDE.md in both repos, and the demo docs exist.

Sources: requirements https://kambaz.dev/2026/fall/webdev/project/quizzes and rubric
https://kambaz.dev/2026/fall/webdev/project/quizzes/checklist (both fetched 2026-12-06).
Instructions: ~/Downloads/project-claude-code.md (PART 2).

## Context
Server (`~/classes/CS5610/webdev-server`, Express 5 + Mongoose 9, run with tsx):
- `index.ts`: registers every `XRoutes(app)`. Add `QuizRoutes` and `QuizAttemptRoutes` here.
- `Kambaz/Assignments/{schema,model,dao,routes}.ts`: the pattern to copy for quizzes.
- `Kambaz/Users/routes.ts`: signup already passes `role` through (`dao.createUser(body)`) but
  doesn't restrict it. `updateUser` lets anyone change their own role, so a student could
  make themselves FACULTY from the Profile page.
- `Kambaz/Courses/routes.ts`, `Kambaz/Modules/routes.ts`, `Kambaz/Assignments/routes.ts`: no role
  checks today. Creating a course enrolls its creator, so "faculty see the courses they
  created" = their enrollments.
- `Kambaz/Enrollments/*`: enroll/unenroll already exists (used by the Dashboard toggle).
- `seed.ts` + `Kambaz/Database/*.json`: wipes and reloads collections. iron_man/stark123
  (FACULTY), dark_knight/wayne123 and thor/thor123 (STUDENT) already exist and are all
  enrolled in RS101, so RS101 is the shared demo course.
- `README.md`, `docs/CODEWALK-A6.md`: docs to extend.

Client (`~/classes/CS5610/webdev-client`, Next 16.3.6, React 19.2, Tailwind 4, zustand, axios):
- `AGENTS.md`: this Next version has breaking changes; read `node_modules/next/dist/docs/` before
  writing Next-specific code.
- `app/(kambaz)/courses/client.ts`: all course/module/assignment HTTP calls. Module and assignment
  calls use plain `axios`, which sends no cookie. They must switch to `axiosWithCredentials`
  once the server checks roles.
- `app/(kambaz)/account/AccountContext.tsx`: `useAccount()` gives `currentUser` (with `.role`).
- `app/(kambaz)/account/signup/page.tsx`: add the FACULTY / STUDENT dropdown.
- `app/(kambaz)/account/profile/page.tsx`: role dropdown, which becomes read-only for non-admins.
- `app/(kambaz)/dashboard/page.tsx` (199 lines) and `CourseCard.tsx`: course form, Edit/Delete,
  Enroll toggle. These get an `isFaculty` gate.
- `app/(kambaz)/courses/[cid]/modules/*`, `.../assignments/*`: hide edit controls from students.
- `app/(kambaz)/courses/[cid]/Navigation.tsx`: already has the Quizzes link (`wd-course-quizzes-link`).
- `app/(kambaz)/courses/[cid]/quizzes/page.tsx`: a 3-line placeholder, replaced by the Quiz List.
- `app/labs/page.tsx`: landing page. It already has the name and section; it still needs both repo
  links and both live URLs.

Constraints: the project `CLAUDE.md` in both repos (simplicity, comments, RUBRIC/DEMO NOTE tags, no
new libraries except one WYSIWYG, no attribution in commits, never touch `a5`/`ch6`, never touch `.env`).

## Plan

### 0. Setup (the owner does this step)
The owner edits `webdev-server/.env` so DATABASE_CONNECTION_STRING ends in `/kambaz-project`.
Then run `npm run seed` and confirm it prints `Seeding database "kambaz-project"`.

### 1. Server (one commit per bullet)
1. **`Kambaz/auth.ts`**: two helpers, the ONLY place role logic lives.
   `getCurrentUser(req, res)` returns the user, or sends 401 and returns null.
   `requireFaculty(req, res)` sends 401 or 403 and returns false.
   They're used by Courses (create/update/delete), Modules and Assignments (create/update/delete)
   and Quizzes. Signup only accepts FACULTY or STUDENT (anything else gets a 400). `updateUser`
   ignores `role` unless the session user is ADMIN.
2. **`Kambaz/Quizzes/{schema,model,dao,routes}.ts`**: the quiz with an embedded `questions` array,
   using exactly the fields and defaults in the instructions. Dates are strings, like assignments.
   Routes: list (students get published only), create ("New Quiz"), get/put/delete, and
   `PUT /api/quizzes/:qid/publish` (toggle). Students get a 404 for an unpublished quiz.
   For students, a `hideAnswers(quiz)` helper strips `choices[].correct`, `correctAnswer` and
   `possibleAnswers` from every quiz GET response. Grading still uses the full quiz on the server.
   Deleting a quiz also deletes its attempts.
3. **`Kambaz/QuizAttempts/{schema,model,dao,routes}.ts` + `grading.ts`**: `gradeQuiz(quiz, answers)`
   returns `{ score, results }`. Fill-in-the-blank answers are trimmed and lowercased before
   comparing. Routes: `POST /api/quizzes/:qid/attempts` (students only, published quiz, attempt
   count < limit, then grade and save) and `GET .../attempts/latest`. `POST .../preview` is
   faculty only and doesn't save.
4. **Test**: `grading.test.ts` uses Node's built-in `node:test` through `tsx --test`, so there's no
   new dependency. Add `"test": "tsx --test"` to the scripts.
5. **Seed**: `Kambaz/Database/quizzes.json` has one published RS101 quiz (MC + T/F + FIB) and one
   unpublished quiz. Add `quizAttempts` (empty) to the wiped collections.
6. **README + `.env` var names**: add the routes and the `kambaz-project` database.

### 2. Client (one commit per bullet)
1. Signup gets a FACULTY / STUDENT dropdown (`wd-role`). On Profile, only an ADMIN can change roles.
2. Hide course-editing controls from students (Dashboard form, card Edit/Delete, module and
   assignment edit buttons). Module and assignment calls switch to `axiosWithCredentials`.
   Signed in, the Dashboard shows ONLY my courses (faculty: created/enrolled; students: enrolled).
   The A6 "Enrollments" toggle is removed. The full course list with Enroll/Unenroll moves to a
   new page `/dashboard/enroll` ("Enroll in courses"), linked from the Dashboard. Clicking a
   Dashboard course opens its Home page.
3. `courses/client.ts` gets the quiz and attempt calls. `quizzes/quizHelpers.ts` holds
   `getQuizPoints`, `getAvailability` (the ONE availability helper, client-side only),
   `formatDate` and the `Quiz`/`Question` types. Quizzes use local `useState` only, with no
   zustand store, because each screen loads its own quiz.
4. **Quiz List** (`quizzes/page.tsx`, `QuizListItem.tsx`, `QuizContextMenu.tsx`): empty message,
   "+ Quiz", 🚫/✅ toggle, ⋮ menu (Edit / Delete / Publish-Unpublish), a Sort dropdown (name /
   due / available), and availability, due, points, # questions and (for students) last score
   under each title.
5. **Quiz Details** (`[qid]/page.tsx`): faculty see the property summary with Preview and Edit.
   Students see Start Quiz, their last score and attempts left.
6. **WYSIWYG**: add `react-simple-wysiwyg` (one package, no deps, peer react >=16.8, last published
   Sep 2025), wrapped once in `quizzes/HtmlEditor.tsx`. Students see HTML through
   `HtmlView.tsx` (read-only). If `npm run build` fails with it, fall back to Tiptap and ask first.
7. **Details Editor** (`[qid]/edit/page.tsx` + `QuizEditorTabs.tsx`): Details and Questions are two
   routes (`edit` and `edit/questions`) so Preview's "Edit Quiz" can link straight to the Questions
   tab. This avoids `useSearchParams` and the Suspense it needs at build time. Save goes to Details,
   Save and Publish goes to the List, Cancel goes to the List.
8. **Questions Editor** (`[qid]/edit/questions/page.tsx`, `QuestionCard.tsx`, `QuestionEditor.tsx`,
   `ChoicesEditor.tsx`, `PossibleAnswersEditor.tsx`): question-level Cancel and Update edit a local
   copy. The page-level Save writes to the server (without publishing). A points total is shown.
9. **Preview + Take + Results** (`[qid]/preview/page.tsx`, `[qid]/take/page.tsx`): one shared
   `QuestionView.tsx` renders a question as answerable or as graded (✓ green / ✗ red). Take shows
   all questions on one page. After submitting, or when no attempts are left, the student sees
   their last attempt read-only.
10. Landing page: add both repo links and the live URLs (filled in after deploy). Add READMEs,
    `docs/DESIGN.md`, `docs/DEMO-SCRIPT.md`, `docs/CODEWALK-PROJECT.md` and `docs/GLOSSARY.md`.

### 3. Verify, review, deploy
Run the browser walkthrough below locally (faculty in a normal window, a student in a private
window). Then run the simplicity review (a reviewer subagent against CLAUDE.md, then fix),
the `reviewer` and `security-reviewer` subagents, and then the deploy steps from the
instructions, one at a time, waiting for the owner at each browser step. Finally, re-run the
walkthrough on the live URLs.

## Out of scope
- Branches `a5`, `ch6`, `main` and their Render/Vercel services. The `/kambaz` database.
- Copy-quiz-to-another-course (optional in the requirements).
- Actually enforcing time limit, shuffle, one-question-at-a-time, webcam, lock-after-answering or
  access code. The rubric only requires editing and showing these fields.
- ~~Sanitizing faculty-written HTML~~: moved into scope after the security review (decision 6).

## Verification
Evidence screenshots go in `~/classes/CS5610/evidence/project/<section>-<n>.png` (outside both
repos). F = iron_man (faculty), S1 = dark_knight, S2 = thor. Course RS101 unless noted.

Commands
- [ ] `npm run seed` (server) prints `Seeding database "kambaz-project"` and `quizzes: 2 documents`
- [ ] `npm test` (server): `gradeQuiz` tests pass. They cover all-correct MC, wrong MC, T/F, FIB
      with `"  PARIS "` vs `"paris"`, an unanswered question scoring 0, and a quiz with no questions
- [ ] `npm run dev` (server) starts with no errors. `npm run build` (client) passes
- [ ] curl, no cookie: `POST /api/courses/RS101/quizzes` returns 401 JSON and the server keeps running
- [ ] curl as S1: `POST /api/courses/RS101/quizzes`, `PUT /api/quizzes/:qid`, `DELETE /api/courses/RS101`
      and `POST /api/courses/RS101/modules` each return 403
- [ ] curl as S1: `GET /api/courses/RS101/quizzes` lists only published quizzes, and
      `GET /api/quizzes/<unpublished id>` returns 404
- [ ] curl as S1: `GET /api/quizzes/<published id>` has no `correct`, `correctAnswer` or `possibleAnswers`.
      As F, the same request includes them
- [ ] curl as S1: signup with `role: "ADMIN"` returns 400. `PUT /api/users/234 {role:"FACULTY"}` leaves the role STUDENT

1. Authentication and Authorization (5)
- [ ] 1.1 Sign up two new users and sign in. Each sees their own profile
- [ ] 1.2 The signup dropdown offers Faculty / Student, and the role is saved
- [ ] 1.3 S1 sees no + Quiz, Edit, Preview, Delete or ⋮. F sees all of them

2. Courses per User (5)
- [ ] 2.1 F's Dashboard shows F's courses. S2's shows only RS101, RS103 and RS105
- [ ] 2.2 S1 opens "Enroll in courses" from the Dashboard and enrolls in RS103. RS103 now appears on
      S1's Dashboard, and Unenroll removes it. Signed in, the Dashboard never lists a course S1
      isn't in. Clicking a Dashboard course opens `/courses/<id>/home`
- [ ] 2.3 S1 sees no course form or Edit/Delete on the Dashboard and no module/assignment edit
      controls (the server returns 403, per the curl checks)

3. Quiz List (16)
- [ ] 3.1 RS101 and RS102 show different lists
- [ ] 3.2 A course with no quizzes shows the "click + Quiz" message
- [ ] 3.3 "+ Quiz" creates "New Quiz" and opens the Details Editor
- [ ] 3.4 ⋮ Edit opens Quiz Details
- [ ] 3.5 ⋮ Delete removes the quiz and stays on the list (and it's gone after a refresh)
- [ ] 3.6 ⋮ Publish publishes, and the menu then says Unpublish
- [ ] 3.7 Sort by name, due date and available date reorders the list
- [ ] 3.8 A new quiz shows 🚫 and S1 can't see it
- [ ] 3.9 Clicking 🚫 shows ✅, and S1 now sees the quiz
- [ ] 3.10 Clicking the title opens Quiz Details
- [ ] 3.11 Availability text is right for all three cases: past until date → "Closed", in the
      window → "Available", future available date → "Not available until <date>"
- [ ] 3.12 Due date, points and # questions show under the title
- [ ] 3.13 S1 sees the score from their last attempt

4. Quiz Details (8)
- [ ] 4.1 F sees every property from Quiz Type to Until, with the right defaults on a new quiz
- [ ] 4.2 Points = the sum of question points (change one question's points and the total follows)
- [ ] 4.3 Preview opens Quiz Preview
- [ ] 4.4 Edit opens the Details Editor
- [ ] 4.5 S1 sees a Start Quiz button and no property summary

5. Quiz Details Editor (14)
- [ ] 5.1 Details is the default tab, and both tabs navigate
- [ ] 5.2 Title is a text input. Description is a WYSIWYG (bold text survives a save and reload)
- [ ] 5.3 Quiz Type, Assignment Group, Shuffle and Time Limit can be edited and saved
- [ ] 5.4 Multiple Attempts (How Many shows only when on), Show Correct Answers and Access Code save
- [ ] 5.5 One Question at a Time, Webcam and Lock Questions save
- [ ] 5.6 Due, Available and Until dates save
- [ ] 5.7 Save goes to Details. Save and Publish goes to the List showing ✅. Cancel goes to the
      List and the change is discarded

6. Quiz Questions Editor (24)
- [ ] 6.1 A new quiz shows an empty list
- [ ] 6.2 New Question adds at the bottom, as Multiple Choice
- [ ] 6.3 A new question opens in edit mode. Update shows its preview, and Edit reopens it
- [ ] 6.4 The type dropdown switches between T/F, MC and FIB editors
- [ ] 6.5 The points total updates
- [ ] 6.6 Page Cancel discards edits after a reload. Page Save persists them and doesn't publish (still 🚫)
- [ ] 6.7 MC: Title, Points, Question WYSIWYG
- [ ] 6.8 MC: add 4 choices, remove 1, exactly one radio marks the correct choice
- [ ] 6.9 MC: question Cancel discards and Update keeps
- [ ] 6.10 T/F: Title, Points, Question, True/False radio, Cancel, Update
- [ ] 6.11 FIB: Title, Points, Question WYSIWYG
- [ ] 6.12 FIB: add 3 answers, remove 1. A student answering in different case is marked correct
- [ ] 6.13 FIB: Cancel discards and Update keeps

7. Quiz Preview (10)
- [ ] 7.1 F answers every question type in Preview
- [ ] 7.2 After submitting, F sees ✓/✗ per question and the score, and no attempt is saved
      (S1's attempts are unchanged and `quizAttempts` has no F documents)
- [ ] 7.3 Nothing is editable in Preview. Edit Quiz opens the Questions tab

8. Persist Student Answers (18)
- [ ] 8.1 With Multiple Attempts on and How Many = 2, S1 takes the quiz twice. S1 never sees an edit control
- [ ] 8.2 After a refresh, S1 sees their last answers, score and submitted time
- [ ] 8.3 Correct answers are green ✓, wrong ones red ✗
- [ ] 8.4 Results inputs are disabled, and POSTing the same attempt again doesn't change the saved one
- [ ] 8.5 Edge case: after 2 attempts the Start button is gone and curl POST returns 400 JSON. With
      Multiple Attempts off, the limit is 1
- [ ] 8.6 After 2 attempts with different scores, only the second shows
- [ ] 8.7 S2 takes the same quiz and sees only their own result. S1's result doesn't change

Must not change
- [ ] A6 database `/kambaz` isn't touched: the server log on `project` names `kambaz-project`
- [ ] Branches `ch6` and `a5` have the same commit hash before and after (`git rev-parse ch6 a5` in both repos)
- [ ] Existing screens still work for F: create, edit and delete a course, a module and an assignment
- [ ] Sign in, sign out and Profile work for every seeded user

Review and deploy
- [ ] Simplicity review: every changed file has a header comment, every screen has HOW THIS SCREEN
      WORKS, every function has a comment, every rubric line has a `// RUBRIC:` tag (grep count ≥ 54),
      no function is over ~30 lines, no file is over ~200 lines, and no `.then(`, `useReducer`,
      nested ternary or custom hook
- [ ] The `git log` on `project` in both repos has no Co-Authored-By or "Generated with" lines
- [ ] Render `webdev-server-project` log shows `Connected to MongoDB database "kambaz-project"`
- [ ] All verification sections above pass again on the live Vercel and Render URLs
- [ ] The 4 submission URLs are printed

## Decisions (owner, 2026-12-06)
1. WYSIWYG: `react-simple-wysiwyg`.
2. Hide correct answers from students: yes (`hideAnswers` in the quiz GET routes).
3. Server tests: yes, `npm test` with `grading.test.ts` (built-in `node:test`).
4. Keep the `@AGENTS.md` line in the client CLAUDE.md.
5. Dashboard shows only my courses. Enroll/Unenroll moves to a separate "Enroll in courses" page.

After the security review (2026-12-06):
6. Add `dompurify` (an exception to the one-library rule) and sanitize quiz HTML in HtmlView.tsx.
7. Fix the A6 user routes: a signed-in user may update only themselves unless they are ADMIN;
   only an ADMIN may delete users.
8. A student must be enrolled in the quiz's course to submit an attempt.
9. Course-level faculty checks (faculty of course A editing course B): documented, not built.

## Open questions
None.
