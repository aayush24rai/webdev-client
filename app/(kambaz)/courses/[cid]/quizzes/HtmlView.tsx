// FILE: app/(kambaz)/courses/[cid]/quizzes/HtmlView.tsx
// PURPOSE: Shows HTML written in the WYSIWYG editor as formatted, READ-ONLY text
//          (students see descriptions and questions this way).
// WHO USES IT: Quiz Details (description) and QuestionView (question text).
// DATA FLOW: quiz HTML from the server -> this component -> the page
// NOTE: dangerouslySetInnerHTML puts the HTML into the page as-is, with no cleaning. Only
//       FACULTY accounts can save quiz HTML, but anyone can sign up as FACULTY, so a bad actor
//       could save a <script>-like payload. This is a known limitation (see docs/DESIGN.md).

// Props: the HTML to show and an optional CSS class.
export default function HtmlView({ html, className }: { html: string; className?: string }) {
  return <div className={`wd-html-view ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
