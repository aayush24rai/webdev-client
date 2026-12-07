# webdev-client

React (Next.js) client for **Kambaz** (CS5610), by Aayush Rai (CS5610 section 09).

- Branch **`project`** is the final project: **Kambaz Quizzes**. Faculty create, edit, preview and publish
  quizzes with multiple choice, true/false and fill in the blank questions. Students take them, within an
  attempt limit, and see their last attempt graded with ✓ / ✗.
- Branches `ch6` (Assignment 6) and `a5` are the earlier assignments.

The Express server is https://github.com/aayush24rai/webdev-server (same `project` branch).

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000 (start the server first: npm run dev in webdev-server)
npm run build    # production build; run before every push
```

### Environment variables (names only; values are not in this README)

| Name | Where | What it is |
|---|---|---|
| `NEXT_PUBLIC_HTTP_SERVER` | `.env.development` (local), `.env.production` (Vercel) | URL of the Express server, e.g. `http://localhost:4000` |

## Demo accounts (created by `npm run seed` in the server)

| Username | Password | Role |
|---|---|---|
| iron_man | stark123 | FACULTY |
| dark_knight | wayne123 | STUDENT |
| thor | thor123 | STUDENT |

All three are in course **RS101 (Rocket Propulsion)**. It has one published quiz with all three question
types (2 attempts allowed) and one unpublished quiz.

## Where things are

- `app/(kambaz)/courses/[cid]/quizzes/`: every quiz screen (list, details, editor, questions, preview,
  take, results) plus `quizHelpers.ts` (types, `getQuizPoints`, `getAvailability`).
- `app/(kambaz)/courses/client.ts`: every HTTP call about courses, modules, assignments and quizzes.
- `app/(kambaz)/dashboard/`: my courses, plus `enroll/` for enrolling in other courses.
- `docs/DESIGN.md`: goals, architecture, data model, design decisions, user guide.
- `docs/DEMO-SCRIPT.md`, `docs/CODEWALK-PROJECT.md`, `docs/GLOSSARY.md`: demo preparation.

Search the code for `RUBRIC:` to find the code behind each rubric line, and `DEMO NOTE:` for easy live changes.
