# Project rules (Kambaz Quizzes): read before every change

The owner is a beginner who will demo this live and must explain every line.

## Keep it simple
- Copy the patterns already used in this repo (Modules/Assignments: schema -> model ->
  DAO -> routes -> client.ts -> page). Don't invent new architecture.
- No new libraries, except ONE small WYSIWYG editor on the client.
- Plain async/await only. No .then() chains, no useReducer, no custom hooks, no
  higher-order components, no generics, no nested ternaries, no clever one-liners.
- Small pieces: a function should fit on one screen (~30 lines). A file over ~200 lines
  should be split into smaller components.
- Obvious names: `saveQuiz`, `quizzes`, `isFaculty`, not `handle`, `data2`, `x`.
- Don't put the same logic in two places. Grading lives in ONE server function,
  availability in ONE helper.

## Comment everything (written for a beginner)
- Every file starts with a header comment: what it is, who uses it, and the data flow
  (e.g. "Quiz List page -> courses/client.ts -> GET /api/courses/:cid/quizzes ->
  QuizzesDao -> QuizModel -> MongoDB").
- Every screen component starts with a "HOW THIS SCREEN WORKS" block: its state
  variables, what loads on mount, and what each button does.
- Every function has a comment: what it does, inputs, outputs, WHY.
- Non-obvious lines get an inline comment.
- Tag rubric features: `// RUBRIC: <section> — <requirement>` on the code that satisfies
  each rubric line, so it can be found during the demo.
- Mark easy live-change spots: `// DEMO NOTE: <how to change this>`.

## Safety and git
- Never read, print, or write .env files or secrets. Ask the owner to do it.
- Commits: plain `git commit -m` with the owner's identity. No Co-Authored-By, no
  "Generated with Claude Code", no attribution anywhere. Never force-push.
- Never touch branches a5 or ch6, or their Render services.
- Verify before every push: server starts, client `npm run build` passes.

@AGENTS.md
