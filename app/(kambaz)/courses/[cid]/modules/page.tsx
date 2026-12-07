"use client";
// FILE: app/(kambaz)/courses/[cid]/modules/page.tsx
// PURPOSE: The Modules screen for one course: list, add, rename, and delete modules.
// DATA FLOW: Modules page -> courses/client.ts -> /api/courses/:cid/modules and /api/modules/:id
//            -> Modules DAO -> MongoDB "modules", then the Zustand store caches the result.
//
// HOW THIS SCREEN WORKS
// - State: `modules` live in the Zustand store; `moduleName` = the new module's name being
//   typed; `canEdit` = is the user faculty.
// - On load: fetches this course's modules from the server.
// - "+ Module" (faculty only): creates a module on the server.
// - Pencil / trash (faculty only): rename (saved on Enter or click away) or delete a module.
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Module from "./Module";
import Lesson from "./Lesson";
import { useModulesStore, type Module as ModuleType } from "../../../store/modulesStore";
import * as client from "../../client";
import { useAccount, isFaculty } from "../../../account/AccountContext";

export default function Modules() {
  const { cid } = useParams<{ cid: string }>();
  const [moduleName, setModuleName] = useState("");
  const { modules, setModules, addModule, deleteModule, editModule, updateModule } =
    useModulesStore();
  const { currentUser } = useAccount();
  // RUBRIC: Courses per User — faculty can edit course content; students cannot
  const canEdit = isFaculty(currentUser);

  // Load this course's modules from the server whenever the course changes.
  useEffect(() => {
    const fetchModules = async () => {
      setModules(await client.findModulesForCourse(cid));
    };
    fetchModules();
  }, [cid, setModules]);

  // Creates the module on the server, then appends the server's copy (with its real _id).
  // DEMO NOTE: to change the default name of a new module, edit "New Module" below.
  const createModule = async () => {
    const created = await client.createModuleForCourse(cid, {
      name: moduleName.trim() || "New Module",
    });
    addModule(created);
    setModuleName("");
  };
  // Deletes on the server first, then removes it from the cache.
  const removeModule = async (moduleId: string) => {
    await client.deleteModule(moduleId);
    deleteModule(moduleId);
  };
  // Called when the name input is closed (Enter or click away): save to the server,
  // then store the server's copy. `editing` is UI-only so we don't send it.
  const saveModule = async (module: ModuleType) => {
    const { editing, ...toSave } = module;
    void editing;
    const saved = await client.updateModule(toSave);
    updateModule(saved);
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
        >
          Collapse All
        </button>
        <button
          type="button"
          className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
        >
          View Progress
        </button>
        <select
          defaultValue="publish-all"
          className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
        >
          <option value="publish-all">Publish All</option>
          <option value="unpublish-all">Unpublish All</option>
        </select>
        {canEdit && (
          <input
            id="wd-new-module-name"
            aria-label="New module name"
            placeholder="New module name"
            value={moduleName}
            onChange={(e) => setModuleName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") createModule();
            }}
            className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
          />
        )}
        {canEdit && (
          <button
            type="button"
            id="wd-add-module-btn"
            onClick={createModule}
            className="rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            + Module
          </button>
        )}
      </div>
      <ul id="wd-modules" className="m-0 list-none p-0">
        {modules.map((module) => (
          <Module
            key={module._id}
            module={module}
            canEdit={canEdit}
            deleteModule={removeModule}
            editModule={editModule}
            updateModule={updateModule}
            saveModule={saveModule}
          >
            {module.lessons?.map((lesson) => (
              <Lesson key={lesson._id} title={lesson.name} />
            ))}
          </Module>
        ))}
      </ul>
    </div>
  );
}
