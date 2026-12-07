// FILE: app/labs/page.tsx
// PURPOSE: Landing page: name, section, links to both GitHub repositories and both live
//          sites of the final project, and links to every lab.
// WHO USES IT: the Next.js router at the URL /labs (also the "Help" link in the sidebar).
// DATA FLOW: static page, no server calls.
//
// HOW THIS SCREEN WORKS
// - No state and nothing loads: it only shows links.
// - The project links open the two GitHub branches and the two live sites in a new tab.
import Link from "next/link";

// Live URLs of the final project (branch `project`).
// DEMO NOTE: if a deployment URL changes, update it here.
const PROJECT_FRONTEND_URL = "https://webdev-client-git-project-my-vercel10.vercel.app";
const PROJECT_BACKEND_URL = "https://webdev-server-project-q69b.onrender.com";

// The landing page itself: a list of links, nothing interactive.
export default function Labs() {
  return (
    <div id="wd-labs">
      <h1>Labs</h1>
      <h2 id="wd-student-name">Aayush Rai</h2>
      <p id="wd-student-section">CS5610 Section 09</p>
      <a
        href="https://github.com/aayush24rai/webdev-client"
        id="wd-github"
        target="_blank"
        rel="noreferrer"
      >
        GitHub repository
      </a>
      <h2 className="mt-4 text-xl font-semibold">Final Project: Kambaz Quizzes</h2>
      <ul id="wd-project-links">
        <li>
          Client repository (React / Next.js):{" "}
          <a href="https://github.com/aayush24rai/webdev-client/tree/project" id="wd-client-repo" target="_blank" rel="noreferrer">
            github.com/aayush24rai/webdev-client
          </a>
        </li>
        <li>
          Server repository (Node / Express):{" "}
          <a href="https://github.com/aayush24rai/webdev-server/tree/project" id="wd-server-repo" target="_blank" rel="noreferrer">
            github.com/aayush24rai/webdev-server
          </a>
        </li>
        <li>
          Live site (frontend):{" "}
          <a href={PROJECT_FRONTEND_URL} id="wd-frontend-url" target="_blank" rel="noreferrer">{PROJECT_FRONTEND_URL}</a>
        </li>
        <li>
          Live server (backend):{" "}
          <a href={PROJECT_BACKEND_URL} id="wd-backend-url" target="_blank" rel="noreferrer">{PROJECT_BACKEND_URL}</a>
        </li>
      </ul>
      <ul>
        <li>
          <Link href="/labs/lab1" id="wd-lab1-link">Lab 1: HTML Examples</Link>
        </li>
        <li>
          <Link href="/labs/lab2" id="wd-lab2-link">Lab 2: CSS Basics</Link>
        </li>
        <li>
          <Link href="/labs/lab3" id="wd-lab3-link">Lab 3: JavaScript Fundamentals</Link>
        </li>
        <li>
          <Link href="/labs/lab4" id="wd-lab4-link">Lab 4: Managing Client State</Link>
        </li>
        <li>
          <Link href="/labs/lab5" id="wd-lab5-link">Lab 5</Link>
        </li>
        <li>
          <Link href="/labs/lab6" id="wd-lab6-link">Lab 6: MongoDB and Mongoose</Link>
        </li>
        <li>
          <Link href="/" id="wd-kambaz-link">
            Kambaz
          </Link>
        </li>
      </ul>
    </div>
  );
}
