// FILE: app/(kambaz)/courses/[cid]/quizzes/HtmlView.tsx
// PURPOSE: Shows HTML written in the WYSIWYG editor as formatted, READ-ONLY text
//          (students see descriptions and questions this way).
// WHO USES IT: Quiz Details (description) and QuestionView (question text).
// DATA FLOW: quiz HTML from the server -> DOMPurify.sanitize (removes scripts) -> the page
// WHY SANITIZE: anyone can sign up as FACULTY and save quiz HTML, so the HTML could contain
//               a script. DOMPurify keeps formatting (bold, lists, links) and removes
//               anything that could run code, like <script> or onerror="...".
import DOMPurify from "dompurify";

// Props: the HTML to show and an optional CSS class.
export default function HtmlView({ html, className }: { html: string; className?: string }) {
  // DOMPurify needs a browser. Quiz HTML is only shown after the quiz loads in the browser,
  // so the empty string is just a safety net for Next.js rendering on the server.
  const safeHtml = DOMPurify.isSupported ? DOMPurify.sanitize(html) : "";
  return <div className={`wd-html-view ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: safeHtml }} />;
}
