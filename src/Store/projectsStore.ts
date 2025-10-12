// import { create } from "zustand";
// import { persist, createJSONStorage } from "zustand/middleware"; // 👈 обязательно обе функции
// import { Project, Task } from "@/types/models";
//
//
// interface ProjectsState {
//   projects: Project[];
//   loading: boolean;
//   filters: { clientId: string; status: string };
//   addProject: (p: Omit<Project, "id" | "createdAt">) => void;
//   updateProject: (p: Project) => void;
//   deleteProject: (id: string) => void;
//   setStatus: (id: string, status: Project["status"]) => void;
//   setFilter: (key: string, value: string) => void;
// }
//
// export const useProjectsStore = create<ProjectsState>()(
//     persist(
//         (set, get) => ({
//             projects: [],
//             loading: false,
//             filters: { clientId: "", status: "" },
//
//             addProject: (p) => {
//                 if (!p.clientId) {
//                     console.error("❌ Ошибка: проект должен быть привязан к клиенту");
//                     return;
//                 }
//
//                 const newProj = {
//                     ...p,
//                     id: crypto.randomUUID(),
//                     createdAt: new Date().toISOString(),
//                 };
//
//                 const updated = [...get().projects, newProj];
//                 set({ projects: updated });
//
//                 console.log("✅ Проект сохранён:", newProj); // ← проверка
//             },
//
//             updateProject: (p) =>
//                 set({
//                     projects: get().projects.map((x) => (x.id === p.id ? p : x)),
//                 }),
//
//             deleteProject: (id) =>
//                 set({ projects: get().projects.filter((x) => x.id !== id) }),
//
//             setStatus: (id, status) =>
//                 set({
//                     projects: get().projects.map((x) =>
//                         x.id === id ? { ...x, status } : x
//                     ),
//                 }),
//
//             setFilter: (key, value) =>
//                 set({ filters: { ...get().filters, [key]: value } }),
//         }),
//         {
//             name: "crm_projects", // 👈 ключ совпадает с STORAGE_KEYS.PROJECTS
//             storage:
//                 typeof window !== "undefined"
//                     ? createJSONStorage(() => window.localStorage)
//                     : undefined,
//         }
//     )
// )
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { STORAGE_KEYS } from "@/lib/storage";
import type { Project } from "@/types/models";

interface ProjectsState {
  projects: Project[];
  loading: boolean;
  filters: { clientId: string; status: string };
  addProject: (p: Omit<Project, "id" | "createdAt">) => void;
  updateProject: (p: Project) => void;
  editProject: (p: Project) => void;
  deleteProject: (id: string) => void;
  setStatus: (id: string, status: Project["status"]) => void;
  setFilter: (key: keyof ProjectsState["filters"], value: string) => void;
  syncFromStorage: () => void;
  syncProjectStatuses: () => void;
}

export const useProjectsStore = create<ProjectsState>()(
  persist(
    (set, get) => ({
      projects: [],
      loading: false,
      filters: { clientId: "", status: "" },

      // ✅ Добавление проекта
      addProject: (p) => {
        const validStatuses: Project["status"][] = [
          "planning",
          "in-progress",
          "completed",
        ];
        const normalizedStatus = validStatuses.includes(
          p.status as Project["status"],
        )
          ? (p.status as Project["status"])
          : "planning";

        const newProj: Project = {
          ...p,
          id: crypto.randomUUID(),
          status: normalizedStatus,
          createdAt: new Date().toISOString(),
        };

        set({ projects: [...get().projects, newProj] });
      },

      // ✅ Обновление проекта
      updateProject: (p) => {
        const validStatuses: Project["status"][] = [
          "planning",
          "in-progress",
          "completed",
        ];
        const normalizedStatus = validStatuses.includes(
          p.status as Project["status"],
        )
          ? (p.status as Project["status"])
          : "planning";

        set({
          projects: get().projects.map((x) =>
            x.id === p.id ? { ...x, status: normalizedStatus } : x,
          ),
        });
      },

      // ✅ Новый метод — редактирование проекта (аналог update)
      editProject: (p) => {
        const validStatuses: Project["status"][] = [
          "planning",
          "in-progress",
          "completed",
        ];
        const normalizedStatus = validStatuses.includes(
          p.status as Project["status"],
        )
          ? (p.status as Project["status"])
          : "planning";

        const updatedProjects = get().projects.map((proj) =>
          proj.id === p.id ? { ...proj, ...p, status: normalizedStatus } : proj,
        );

        set({ projects: updatedProjects });
      },

      // ✅ Удаление проекта
      deleteProject: (id) => {
        set({
          projects: get().projects.filter((x) => x.id !== id),
        });
      },

      // ✅ Изменение статуса (ручное)
      setStatus: (id, status) => {
        const validStatuses: Project["status"][] = [
          "planning",
          "in-progress",
          "completed",
        ];
        const normalizedStatus = validStatuses.includes(status as any)
          ? (status as Project["status"])
          : "planning";

        set({
          projects: get().projects.map((x) =>
            x.id === id ? { ...x, status: normalizedStatus } : x,
          ),
        });
      },

      // ✅ Установка фильтров
      setFilter: (key, value) => {
        set({ filters: { ...get().filters, [key]: value } });
      },

      // ✅ Автоматическое обновление статуса проекта по задачам
      syncProjectStatuses: () => {
        try {
          const projects = get().projects;
          const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
          if (!raw) return;

          const parsed = JSON.parse(raw);
          const tasks = parsed?.state?.tasks || parsed || [];

          const updatedProjects = projects.map((project) => {
            const projectTasks = tasks.filter(
              (t: any) => t.projectId === project.id,
            );

            if (projectTasks.length === 0) return project;

            const total = projectTasks.length;
            const completed = projectTasks.filter(
              (t: any) => t.status === "done",
            ).length;
            const inProgress = projectTasks.some(
              (t: any) => t.status === "in-progress",
            );

            let newStatus: Project["status"] = "planning";

            if (completed === total) newStatus = "completed";
            else if (inProgress) newStatus = "in-progress";
            else newStatus = "planning";

            return { ...project, status: newStatus };
          });

          set({ projects: updatedProjects });
        } catch (err) {
          console.error("❌ Ошибка при syncProjectStatuses:", err);
        }
      },

      // ✅ Принудительная синхронизация с localStorage (если нужно)
      syncFromStorage: () => {
        if (typeof window === "undefined") return;
        const raw = localStorage.getItem(STORAGE_KEYS.PROJECTS);
        if (!raw) return;
        try {
          const parsed = JSON.parse(raw);
          if (parsed?.state?.projects) {
            set({ projects: parsed.state.projects });
          }
        } catch {
          console.warn("⚠️ Не удалось синхронизировать проекты");
        }
      },
    }),
    {
      name: STORAGE_KEYS.PROJECTS, // ✅ "crm_projects"
      storage:
        typeof window !== "undefined"
          ? createJSONStorage(() => window.localStorage)
          : undefined,
    },
  ),
);
