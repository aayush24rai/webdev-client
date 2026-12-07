# Kambaz Quizzes: live demo script

Click by click, in rubric order. Each step says **which account** to use. Points per section are
from the rubric (100 total). If something is asked that isn't here, see `CODEWALK-PROJECT.md`.

## Before the demo (5 minutes early)

1. Open the live server first: https://webdev-server-project-q69b.onrender.com/api/courses.
   Render's free tier sleeps after ~15 idle minutes, and the first request can take ~50 seconds.
   Wait until you see JSON.
2. Open the live client: https://webdev-client-git-project-my-vercel10.vercel.app.
   If Vercel shows a "Security Checkpoint" page, wait a second; it lets a real browser through.
3. Use **one browser window**. To switch accounts: Account → Profile → **Sign out**, then sign in.

| Account | Password | Role | Enrolled in |
|---|---|---|---|
| `iron_man` | `stark123` | FACULTY | RS101–RS105 (all five) |
| `dark_knight` | `wayne123` | STUDENT | RS101 Rocket Propulsion, RS102 Aerodynamics |
| `thor` | `thor123` | STUDENT | RS101, RS103 Spacecraft Design, RS105 Inorganic Chemistry |
| `nick_fury` | `fury123` | ADMIN | (none) |

Seeded quizzes, both in **RS101**:

- **QZ101 "Rocket Basics Quiz"**: published, Multiple Attempts on with 2 attempts. Open from
  Dec 1, 2026 to Jan 31, 2027. 20 points in total:
  - Multiple choice (5 pts): the correct choice is **Newton's third law**.
  - True/false "Rockets in space" (5 pts): **False**.
  - Fill in the blank (10 pts): **oxygen** or **LOX**.
- **QZ102 "Orbits Quiz (draft)"**: unpublished, opens Jan 5, 2027, one true/false question (4 pts).

> Current live data: `dark_knight` already has one 20/20 attempt on QZ101 (1 attempt left) from
> the deployment check. `thor` has used none. Section 8 uses `thor` for the two attempts.

---

## 1. Authentication and Authorization (5)

**1.1 / 1.2: sign up with a role** (signed out)
1. Account → **Signup**. Username `demo_faculty`, password `pw`, verify `pw`.
2. **Role** dropdown → **Faculty** → Sign up. The Profile opens and the role shows **FACULTY**.
3. Sign out. Sign up `demo_student` / `pw` with role **Student**. The Profile shows **STUDENT**.
4. Point out: the Profile's role dropdown is greyed out. Only an ADMIN can change roles,
   and the server enforces this too (`removeRoleUnlessAdmin` in the server's `Kambaz/auth.ts`).
5. Sign out.

**1.3: what each role sees**
1. Sign in as **`dark_knight`** → Courses → Rocket Propulsion → **Quizzes**.
   There is no **+ Quiz**, no 🚫/✅ and no ⋮ menu. Only the published quiz is listed.
2. Sign out. Sign in as **`iron_man`** → same page: **+ Quiz**, 🚫/✅ and ⋮ on every row.
3. Talking point: even if a student calls the API directly, the server answers **403**
   (`requireFaculty` in `Kambaz/auth.ts`).

## 2. Courses per User (5)

1. **`iron_man`** → **Dashboard** shows "My Courses (5)" and the course form (New Course / Add / Update).
2. Sign out → **`thor`** → Dashboard shows only Rocket Propulsion, Spacecraft Design and Inorganic
   Chemistry. No course form, and no Edit or Delete on the cards.
3. Sign out → **`dark_knight`** → Dashboard (2 courses) → **Enroll in courses**.
   Click **Enroll** on Spacecraft Design (RS103), then **Back to Dashboard**. RS103 now appears.
4. Enroll in courses → **Unenroll** RS103 → back. It's gone again.
5. Click a course card → it opens that course's **Home** page.
6. In the course: **Modules** and **Assignments** show no add, edit or delete controls for a student.

## 3. Quiz List (16), as **`iron_man`**, course Rocket Propulsion → Quizzes

1. **3.1** Show RS101's list (2 quizzes). Open Aerodynamics (RS102) → Quizzes: a different list.
2. **3.2** RS102 is empty: "No quizzes yet. Click the **+ Quiz** button…".
3. **3.3** Still in RS101, click **+ Quiz**. A quiz called **New Quiz** is created and the **Details
   Editor** opens. Click **Cancel**: the list now shows New Quiz with 🚫.
   (Keep this quiz. Sections 5 and 6 use it.)
4. **3.4** On New Quiz click **⋮ → Edit**: Quiz Details opens. Go back to Quizzes.
5. **3.6** **⋮ → Publish** on New Quiz: the icon turns ✅. Open ⋮ again: it now says **Unpublish**.
   Click Unpublish (back to 🚫).
6. **3.7** **⋮ → Sort by name**: the order is A→Z (New Quiz, Orbits…, Rocket…).
   **Sort by due date** and **Sort by available date** reorder it. A quiz with no date sorts first.
7. **3.8** Sign out → **`dark_knight`** → Quizzes: New Quiz is **not** listed (unpublished).
8. **3.9** Sign out → **`iron_man`** → click **🚫** on New Quiz → ✅.
   Sign out → **`dark_knight`** → New Quiz is listed now. Sign back in as **`iron_man`**.
9. **3.10** Click a quiz **title** → Quiz Details opens.
10. **3.11** Point at the availability text:
    - Rocket Basics Quiz: **Available**.
    - Orbits Quiz (draft): **Not available until Jan 5, 2027**.
    - For **Closed**: New Quiz → ⋮ Edit → Edit → set **Until** to a date before today → Save.
      The list shows **Closed**.
11. **3.12** Under each title: availability | **Due** date | **pts** | **Questions**.
12. **3.5** ⋮ → **Delete** a quiz (confirm). It disappears and you stay on the list. Refresh (F5)
    and it's still gone. *Tip: create a throwaway quiz with + Quiz → Cancel and delete that one.*
13. **3.13** Shown in section 8: after a student takes a quiz, their score appears in the list row.

## 4. Quiz Details (8)

1. **`iron_man`** → open **Rocket Basics Quiz**. The summary table lists every property:
   Quiz Type, Points, Assignment Group, Shuffle Answers, Time Limit, Multiple Attempts,
   How Many Attempts, Show Correct Answers, Access Code, One Question at a Time,
   Webcam Required, Lock Questions After Answering, Due, Available, Until.
2. **4.1** Open **New Quiz** to show the defaults: Graded Quiz, Quizzes, Shuffle Yes, 20 minutes,
   Multiple Attempts No, One Question at a Time Yes, Webcam No, Lock No.
3. **4.2** **Points** = the sum of the question points (Rocket Basics: 5 + 5 + 10 = 20).
   You'll see it change in 6.5.
4. **4.3** Click **Preview** → Quiz Preview. Go back.
5. **4.4** Click **Edit** → Details Editor. Go back.
6. **4.5** Sign out → **`thor`** → Rocket Basics Quiz: the description, due date, points, time
   limit, attempts left, and a **Start Quiz** button. No property table. Sign back in as **`iron_man`**.

## 5. Quiz Details Editor (14), as **`iron_man`** on **New Quiz** → Edit

1. **5.1** The **Details** tab is selected. Click **Questions** (it switches), then back to **Details**.
2. **5.2** Title → `Demo Quiz`. In **Description** type something, select a word and click **B**
   (bold).
3. **5.3** Quiz Type → *Practice Quiz*, Assignment Group → *Exams*, untick **Shuffle Answers**,
   Time Limit → `30`.
4. **5.4** Tick **Allow Multiple Attempts**: **How Many Attempts** appears → `3`.
   Show Correct Answers → *Never*. Access Code → `1234`.
5. **5.5** Untick **One Question at a Time**, tick **Webcam Required** and **Lock Questions After Answering**.
6. **5.6** Set **Due**, **Available from** and **Until** dates.
7. **5.7** Click **Save** → Quiz Details shows every new value and the **bold** description
   survives (refresh to prove it).
   - Click Edit, change the title to `Throwaway`, then **Cancel**: the List opens, and the title
     is still `Demo Quiz`.
   - Edit again → **Save and Publish**: the List opens and shows ✅.

## 6. Quiz Questions Editor (24), as **`iron_man`** → Demo Quiz → Edit → **Questions** tab

1. **6.1** The list is empty: "This quiz has no questions yet."
2. **6.2 / 6.3** **+ New Question** adds one at the bottom, already open for editing, as
   **Multiple Choice** with 1 point.
3. **6.7 / 6.8 Multiple choice:**
   - Title `Thrust`, pts `5`, question text in the WYSIWYG.
   - Fill the two choices, then **+ Add Another Answer** twice (4 choices), and remove one with the trash icon.
   - Pick the correct one with the radio. Only one can be selected.
   - Removing the correct choice makes the first choice correct, and the last choice can't be removed.
4. **6.9** Change the title, click the question's **Cancel**: the old title is back.
   Click **Edit**, change something, click **Update Question**: the card preview shows it.
5. **6.4 / 6.10 True/false:** New Question → type dropdown → **True/False**. Title, pts `2`,
   question, choose **False** → Update Question.
6. **6.11 / 6.12 / 6.13 Fill in the blank:** New Question → **Fill in the Blank**. Title, pts `3`,
   question.
   - Possible answers: `Paris`, `paree`, `PARIS FRANCE`. Remove the last one → Update Question.
   - Show Cancel/Update once more, as in 6.9.
7. **6.5** The **Points** total at the top updated (5 + 2 + 3 = 10).
8. **6.6** Page **Cancel** → the List opens. Re-open Questions: the edits since the last Save
   are gone. Add them again and click page **Save** → Quiz Details shows 10 points.
   - On the List the quiz keeps its publish state: saving questions never publishes.
   - *If a question is still open when you click page Save, you're asked first: "You have
     unsaved question edits…".*

## 7. Quiz Preview (10), as **`iron_man`** → Rocket Basics Quiz → **Preview**

1. **7.1** A red note says the preview is not saved. Answer:
   - MC: **Newton's first law** (wrong on purpose).
   - T/F: **False**.
   - Blank: type `OXYGEN` (upper case).
2. **7.2** **Submit Quiz** → **Score: 15 / 20**. The MC question is red ✗; the other two are green ✓.
   Nothing is saved: `iron_man` has no attempt, and students' attempts are unchanged.
3. **7.3** The answers are now read-only. **Try Again** resets. **Edit Quiz** opens the **Questions** tab.

## 8. Persist Student Answers (18)

1. **8.1** Sign in as **`thor`** → Rocket Propulsion → Quizzes → **Rocket Basics Quiz**.
   "Attempts left: 2" → **Start Quiz**. Answer MC **Newton's first law** (wrong), T/F **False**,
   Blank `lox` → **Submit Quiz** → confirm.
2. **8.2 / 8.3** Results: **Score 10 / 20**, "Attempt 1, submitted <time>", "Attempts left: 1".
   The MC question is red ✗, the others green ✓. Refresh (F5): the same answers, score and time
   are still there.
3. **8.4** Every input on Results is disabled. There is no route to edit an attempt.
4. **3.13** Go to the Quizzes list: the row shows thor's **last score**.
5. **8.6** Open the quiz → **Retake Quiz** (or Start Quiz). Answer everything correctly
   (Newton's **third** law, False, `oxygen`) → Submit. Results now show **only** the second
   attempt: **20 / 20**, "Attempt 2".
6. **8.5** Attempts left: **0**. Quiz Details has **no Start Quiz** button. Typing
   `…/quizzes/QZ101/take` in the address bar sends you straight to Results. The server would
   answer **400 "No attempts left for this quiz"**.
7. **8.7** Sign out → **`dark_knight`** → the same quiz shows **their own** score (20/20 from
   before), not thor's.
8. With Multiple Attempts **off** the limit is 1 (`getMaxAttempts` in the server's
   `Kambaz/QuizAttempts/routes.ts`).
9. **8.1** Throughout: the student never sees an edit control.

---

## If something goes wrong

| Symptom | Fix |
|---|---|
| Everything says "Loading…" or sign in fails | Render was asleep. Open the server URL, wait ~50 s, refresh. |
| Signed out unexpectedly | Render restarted and the sessions were lost. Sign in again. |
| A student has no attempts left | Use another student, or reseed: `npm run seed` in webdev-server (resets `kambaz-project` only). |
| "Security Checkpoint" page | Vercel's bot check. Wait a moment or refresh. |
