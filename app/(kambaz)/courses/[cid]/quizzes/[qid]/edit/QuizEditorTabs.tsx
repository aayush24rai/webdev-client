"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/[qid]/edit/QuizEditorTabs.tsx
// PURPOSE: The two tabs at the top of the quiz editor: Details and Questions. Each tab is
//          its own page (edit and edit/questions), so a link can open either one directly.
// WHO USES IT: edit/page.tsx (Details tab) and edit/questions/page.tsx (Questions tab).
// DATA FLOW: no server calls; clicking a tab is a link to the other page.
import Link from "next/link";

// Props: the course and quiz ids (for the links), which tab is showing, and the points total.
// RUBRIC: Quiz Details Editor — two tabs, Details (default) and Questions
export default function QuizEditorTabs({
  cid,
  qid,
  activeTab,
  points,
}: {
  cid: string;
  qid: string;
  activeTab: "details" | "questions";
  points: number;
}) {
  const tabs = [
    { key: "details", label: "Details", href: `/courses/${cid}/quizzes/${qid}/edit`, id: "wd-quiz-details-tab" },
    { key: "questions", label: "Questions", href: `/courses/${cid}/quizzes/${qid}/edit/questions`, id: "wd-quiz-questions-tab" },
  ];
  return (
    <div className="mb-4">
      <div id="wd-quiz-points" className="mb-2 text-right text-sm">Points {points}</div>
      <div className="flex border-b">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            id={tab.id}
            href={tab.href}
            className={
              tab.key === activeTab
                ? "-mb-px rounded-t border border-b-white px-4 py-2 text-neutral-900 no-underline"
                : "px-4 py-2 text-red-600 no-underline"
            }
          >
            {tab.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
