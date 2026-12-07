// FILE: app/(kambaz)/courses/[cid]/modules/ModuleControlButtons.tsx
// PURPOSE: The icons on the right of a module row. Edit and delete appear for faculty only.
// WHO USES IT: modules/Module.tsx.
// DATA FLOW: no server calls; the buttons call deleteModule / editModule passed down from
//            modules/page.tsx, which talks to the server.
import { FaPencil, FaTrash } from "react-icons/fa6";
import { IoEllipsisVertical } from "react-icons/io5";
import { BsPlus } from "react-icons/bs";
import GreenCheckmark from "./GreenCheckmark";

// Props: canEdit (true for faculty), the module's id, and the delete / edit handlers.
// Students only see the checkmark and the menu icons; faculty also see pencil and trash.
export default function ModuleControlButtons({
  canEdit,
  moduleId,
  deleteModule,
  editModule,
}: {
  canEdit: boolean;
  moduleId: string;
  deleteModule: (moduleId: string) => void;
  editModule: (moduleId: string) => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-2 text-base">
      {canEdit && (
        <button
          type="button"
          aria-label="Edit module"
          id="wd-edit-module-click"
          onClick={() => editModule(moduleId)}
          className="text-blue-600"
        >
          <FaPencil />
        </button>
      )}
      {canEdit && (
        <button
          type="button"
          aria-label="Delete module"
          id="wd-delete-module-click"
          onClick={() => deleteModule(moduleId)}
          className="text-red-600"
        >
          <FaTrash />
        </button>
      )}
      <GreenCheckmark />
      <BsPlus className="text-2xl" />
      <IoEllipsisVertical className="text-xl" />
    </div>
  );
}
