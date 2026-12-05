"use client";
// FILE: app/labs/TOC.tsx
// PURPOSE: Labs table of contents (left column on every Labs page): links to each lab,
//          Kambaz, and the Node server (ServerLinks).
import Link from "next/link";
import { usePathname } from "next/navigation";
import ServerLinks from "./ServerLinks";
const LINKS = [
  { href: "/labs", id: "wd-home-link", label: "Home", match: (p: string) => p === "/labs" },
  { href: "/labs/lab1", id: "wd-lab1-link", label: "Lab 1", match: (p: string) => p.endsWith("/lab1") || p.includes("/lab1/") },
  { href: "/labs/lab2", id: "wd-lab2-link", label: "Lab 2", match: (p: string) => p.includes("/lab2") },
  { href: "/labs/lab3", id: "wd-lab3-link", label: "Lab 3", match: (p: string) => p.includes("/lab3") },
  { href: "/labs/lab4", id: "wd-lab4-link", label: "Lab 4", match: (p: string) => p.includes("/lab4") },
  { href: "/labs/lab5", id: "wd-lab5-link", label: "Lab 5", match: (p: string) => p.includes("/lab5") },
  // DEMO NOTE: a new lab gets one more line like this one.
  { href: "/labs/lab6", id: "wd-lab6-link", label: "Lab 6", match: (p: string) => p.includes("/lab6") },
  { href: "/", id: "wd-kambaz-link", label: "Kambaz", match: () => false },
  { href: "https://kambaz.dev/book/ch3", id: "wd-book-ch3-link", label: "Book Ch3", match: () => false },
] as const;
const activeStyle = {
  backgroundColor: "#2563eb",
  color: "white",
  borderRadius: "4px",
  padding: "2px 8px",
  textDecoration: "none",
};
export default function TOC() {
  const pathname = usePathname() ?? "";
  return (
    <ul id="wd-toc">
      {LINKS.map((link) => {
        const active = link.match(pathname);
        return (
          <li key={link.id}>
            <Link
              href={link.href}
              id={link.id}
              style={active ? activeStyle : undefined}
              aria-current={active ? "page" : undefined}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
      <li id="wd-toc-your-note">Aayush Rai — building this one lab at a time.</li>
      <li>
        <a
          href="https://kambaz.dev/book/ch1"
          id="wd-toc-book-link"
          target="_blank"
          rel="noreferrer"
        >
          Chapter 1
        </a>
      </li>
      <li>
        <ServerLinks />
      </li>
    </ul>
  );
}
