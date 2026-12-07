"use client";
// FILE: app/(kambaz)/courses/[cid]/quizzes/HtmlEditor.tsx
// PURPOSE: The ONE WYSIWYG editor (bold, italic, lists, links...) used for the quiz
//          description and every question. It wraps the react-simple-wysiwyg library so
//          the rest of the app only knows "value in, HTML out".
// WHO USES IT: edit/DetailsForm.tsx (description) and edit/questions/QuestionEditor.tsx (question text).
// DATA FLOW: typing -> the library makes HTML -> onChange(html) -> the editor screen's state
import Editor from "react-simple-wysiwyg";

// Props: an id for tests and the demo, the current HTML, and what to do with new HTML.
// RUBRIC: Quiz Details Editor / Questions Editor — description and question use a WYSIWYG editor
export default function HtmlEditor({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (html: string) => void;
}) {
  return (
    <Editor
      id={id}
      value={value}
      // The library sends an event; we pass on just the HTML text inside it.
      onChange={(event) => onChange(event.target.value)}
      containerProps={{ className: "wd-html-editor bg-white", style: { minHeight: 120 } }}
    />
  );
}
