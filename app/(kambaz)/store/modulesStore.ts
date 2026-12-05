// FILE: app/(kambaz)/store/modulesStore.ts
// PURPOSE: Zustand store that CACHES the current course's modules from the server.
// WHO USES IT: courses/[cid]/modules/page.tsx.
// DATA FLOW: Modules page -> courses/client.ts -> server -> MongoDB, then setModules / addModule / updateModule.
import { create } from "zustand";

type Lesson = { _id: string; name: string; description?: string; module?: string };
export type Module = {
  _id: string;
  name: string;
  description?: string;
  course: string;
  lessons?: Lesson[];
  editing?: boolean; // UI-only flag: true while the name input is shown. Never saved.
};

type ModulesState = {
  modules: Module[];
  setModules: (modules: Module[]) => void;
  addModule: (module: Module) => void;
  deleteModule: (moduleId: string) => void;
  updateModule: (module: Module) => void;
  editModule: (moduleId: string) => void;
};

export const useModulesStore = create<ModulesState>((set) => ({
  modules: [],
  // Replace the cache with the list the server returned for this course.
  setModules: (modules) => set({ modules }),
  // Append the module the SERVER created (it already has its _id and course).
  addModule: (module) => set((state) => ({ modules: [...state.modules, module] })),
  deleteModule: (moduleId) =>
    set((state) => ({ modules: state.modules.filter((m) => m._id !== moduleId) })),
  // Replace one module (used both while typing and with the server's saved copy).
  updateModule: (module) =>
    set((state) => ({
      modules: state.modules.map((m) => (m._id === module._id ? module : m)),
    })),
  // Show the name input for one module (UI only, nothing is sent to the server).
  editModule: (moduleId) =>
    set((state) => ({
      modules: state.modules.map((m) => (m._id === moduleId ? { ...m, editing: true } : m)),
    })),
}));
