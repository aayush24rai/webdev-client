# Glossary

Plain-English meanings of the words used in this project's code and docs, with where each one
shows up. Client paths are relative to `webdev-client/`, server paths to `webdev-server/`.

## The big picture

| Term | Meaning | In this project |
|---|---|---|
| **Client** | The part that runs in the browser: screens and buttons. | `webdev-client`, a Next.js (React) app, deployed on **Vercel**. |
| **Server** | The part that runs on a computer in the cloud. It checks who you are, applies the rules and talks to the database. | `webdev-server`, an Express app, deployed on **Render**. |
| **API** | The list of URLs the client can call on the server, like `GET /api/quizzes/QZ101`. | Tables in the server's `README.md`. |
| **Route** | One server URL plus the function that answers it. | `Kambaz/Quizzes/routes.ts`, `Kambaz/QuizAttempts/routes.ts`. |
| **HTTP method** | What a request wants to do: **GET** reads, **POST** creates, **PUT** updates, **DELETE** removes. | `app.get(...)`, `app.post(...)` at the bottom of each `routes.ts`. |
| **Status code** | The number the server answers with: **200** OK, **400** bad request (e.g. no attempts left), **401** not signed in, **403** signed in but not allowed, **404** not found. | `res.status(403).json({ message })` in the routes. |
| **JSON** | The text format client and server use to send data, e.g. `{ "title": "Rocket Basics Quiz" }`. | Every request and response. |
| **Environment variable** | A setting given to the app from outside the code, so secrets aren't in Git. | Server: `DATABASE_CONNECTION_STRING`, `SESSION_SECRET`, `CLIENT_URL`. Client: `NEXT_PUBLIC_HTTP_SERVER` (the server's URL). |

## Database (MongoDB + Mongoose)

| Term | Meaning | In this project |
|---|---|---|
| **MongoDB** | A database that stores **documents** (JSON-like objects) in **collections** (like tables). | Database `kambaz-project` on Atlas. Collections include `quizzes` and `quizAttempts`. |
| **Document** | One record, e.g. one quiz or one attempt. | A quiz document holds its questions inside it. |
| **Schema** | The shape of a document: field names, types and defaults. | `Kambaz/Quizzes/schema.ts` (every quiz default lives here), `Kambaz/QuizAttempts/schema.ts`. |
| **Model** | The schema turned into an object we can query (`find`, `create`, ...). | `Kambaz/Quizzes/model.ts`. |
| **DAO** (Data Access Object) | The only file that talks to the model, so routes never write database code. | `Kambaz/Quizzes/dao.ts`, `Kambaz/QuizAttempts/dao.ts`. |
| **Default** | The value a field gets when nothing is sent. | "+ Quiz" sends nothing, so the quiz gets `title: "New Quiz"`, `timeLimit: 20`, `published: false`, ... |
| **Enum** | A field that only accepts listed values. | `quizType`: GRADED_QUIZ, PRACTICE_QUIZ, GRADED_SURVEY, UNGRADED_SURVEY. |
| **`$set`** | MongoDB's "change only these fields" update. | `updateQuiz` in `Kambaz/Quizzes/dao.ts`. |
| **Unique index** | A database rule that two documents can't share the same value(s). | Quiz + user + attempt number in `QuizAttempts/schema.ts`, which stops a double submit. |
| **Seed** | A script that empties the collections and reloads the demo data from JSON files. | `npm run seed` (server `seed.ts`, data in `Kambaz/Database/*.json`). |
| **`_id`** | Every document's unique id. Ours are strings (uuid), e.g. `QZ101`. | Created with `uuidv4()` in the DAOs. |
| **Foreign key / `ref`** | A field holding another document's `_id`. | An attempt's `quiz` and `user` fields. |

## Server (Express)

| Term | Meaning | In this project |
|---|---|---|
| **Express** | The Node.js library that turns URLs into function calls. | `index.ts` creates the app and registers every route group. |
| **`req` / `res`** | The incoming request (params, body, session) and the response we send back. | `req.params.quizId`, `req.body.answers`, `res.json(attempt)`. |
| **Session** | Server-side memory for one browser, found through a cookie. It holds who is signed in. | `req.session["currentUser"]`, set at sign in, cleared at sign out. |
| **Cookie** | A small value the browser sends with every request to that server. | The session id. axios sends it because of `withCredentials: true`. |
| **CORS** | The browser rule that blocks calls to another site unless that site allows it. | The server allows only `CLIENT_URL` (the Vercel site). |
| **Authentication** | Proving who you are (sign in). | `POST /api/users/signin`. |
| **Authorization** | Deciding what you may do once known. | `requireFaculty`, `isFaculty`, `isAdmin` in `Kambaz/auth.ts`. |
| **Role** | A user's type: FACULTY, STUDENT, TA, ADMIN (USER for old data). | Chosen at sign up (Faculty or Student). Only an ADMIN can change it. |
| **`hideAnswers`** | Copies a quiz without the answer key before sending it to a student. | `Kambaz/Quizzes/routes.ts`. |
| **`gradeQuiz`** | The one function that scores answers and marks each question right or wrong. | `Kambaz/QuizAttempts/grading.ts`, tested in `grading.test.ts`. |
| **Attempt** | One saved quiz submission: the answers, score, per-question ✓/✗ and time. | Collection `quizAttempts`. |

## Client (React / Next.js)

| Term | Meaning | In this project |
|---|---|---|
| **React component** | A function that returns what to draw (JSX). | `QuizListItem`, `QuestionView`, `ChoicesEditor`, ... |
| **JSX** | HTML-like syntax inside JavaScript. | `<button onClick={save}>Save</button>`. |
| **Props** | Inputs passed from a parent component to a child. | `<QuestionCard question={question} editing={...} />`. |
| **State (`useState`)** | Data a component remembers between redraws. Changing it redraws the screen. | `quiz`, `questions`, `answers`, `editingIds`. |
| **`useEffect`** | Code that runs after drawing, usually to load data when a page opens. | Every page's `loadQuiz()`. |
| **Local copy** | Editing state that isn't sent until Save, so Cancel just throws it away. | The Details and Questions editors; `draft` in `QuestionEditor`. |
| **`async` / `await`** | Wait for a server reply without freezing the page. | `const quiz = await client.findQuizById(qid);` |
| **axios** | The library the client uses to call the server. | `app/(kambaz)/courses/client.ts`. |
| **Next.js app router** | Folders under `app/` become URLs; `[cid]` and `[qid]` are URL parameters. | `app/(kambaz)/courses/[cid]/quizzes/[qid]/take/page.tsx` → `/courses/RS101/quizzes/QZ101/take`. |
| **`useParams` / `useRouter`** | Read the URL parameters / move to another page from code. | `const { cid, qid } = useParams()`, `router.push(listUrl)`. |
| **`"use client"`** | Marks a file as running in the browser (it uses state or clicks). | The top of every interactive screen. |
| **Zustand store** | Shared state many screens can read (from A6). | Courses, modules and assignments caches in `app/(kambaz)/store/`. |
| **Tailwind** | CSS written as class names. | `className="rounded bg-red-600 px-4 py-2 text-white"`. |

## Quiz words

| Term | Meaning |
|---|---|
| **Published / unpublished (✅ / 🚫)** | Only published quizzes are visible to students. New quizzes start unpublished. |
| **Availability** | "Not available until <date>" before the Available date, "Available" in the window, "Closed" after the Until date. Decided by `getAvailability` in `quizHelpers.ts`. |
| **Due date** | When the quiz is due. It's only shown, never enforced. |
| **Multiple Attempts / How Many Attempts** | When on, a student can take the quiz up to *How Many* times. When off, once. |
| **Preview** | Faculty take their own quiz to check it. It's graded but **never saved**. |
| **Multiple choice / True-False / Fill in the blank** | The three question types. A blank accepts any of its possible answers, ignoring case and spaces. |
| **WYSIWYG** | "What you see is what you get": a text box with Bold/Italic/lists that saves HTML. We use `react-simple-wysiwyg` (`HtmlEditor.tsx`). |
| **Sanitize (DOMPurify)** | Removing anything that could run code from HTML before showing it. Done in `HtmlView.tsx`. |
| **XSS** | Cross-site scripting: someone saving a script that runs in other people's browsers. DOMPurify prevents it here. |

## Tools and deployment

| Term | Meaning |
|---|---|
| **Git branch `project`** | The branch holding this final project in both repos. `ch6` and `a5` are earlier work and stay untouched. |
| **Render** | Hosts the server (`webdev-server-project`). The free tier sleeps when idle, so the first request takes ~50 s. |
| **Vercel** | Hosts the client. Each pushed branch gets its own preview URL. |
| **Atlas** | MongoDB's cloud database service. |
| **`npm test`** | Runs the server's grading tests (Node's built-in test runner, through `tsx`). |
| **`npm run build`** | Builds the client the same way Vercel does. If it passes, the deploy will compile. |
