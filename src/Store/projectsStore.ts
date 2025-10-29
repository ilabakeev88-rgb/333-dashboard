// src/Store/projectsStore.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Project } from "@/types/models";
import { STORAGE_KEYS } from "@/lib/storage";
import { useTasksStore } from "@/Store/tasksStore";

interface ProjectsState {
    projects: Project[];
    filters: { clientId: string; status: string };
    addProject: (p: Omit<Project, "id" | "createdAt">) => void;
    editProject: (p: Project) => void;
    deleteProject: (id: string) => void;
    setFilter: (key: string, value: string) => void;
    syncProjectStatuses: () => void;
}

export const useProjectsStore = create<ProjectsState>()(
    persist(
        (set, get) => ({
            projects: [],
            filters: { clientId: "", status: "" },

            addProject: (p) => {
                const newProject: Project = {
                    ...p,
                    id: crypto.randomUUID(),
                    createdAt: new Date().toISOString(),
                    // гарантируем валидный union:
                    status: p.status ?? "planning",
                };
                set({ projects: [...get().projects, newProject] });
                get().syncProjectStatuses();
            },

            editProject: (p) => {
                set({
                    projects: get().projects.map((proj) =>
                        proj.id === p.id ? { ...proj, ...p } : proj
                    ),
                });
                get().syncProjectStatuses();
            },

            deleteProject: (id) => {
                set({ projects: get().projects.filter((p) => p.id !== id) });
                get().syncProjectStatuses();
            },

            setFilter: (key, value) => {
                set({ filters: { ...get().filters, [key]: value } });
            },

            // ⛓️ Автосинхронизация статуса проекта по задачам
            syncProjectStatuses: () => {
                    const { tasks } = useTasksStore.getState();

                    set((state) => {
                        const updated: Project[] = state.projects.map((p) => {
                            const related = tasks.filter((t) => t.projectId === p.id);
                            if (related.length === 0) return { ...p, status: "planning" };

                            const allDone = related.every((t) => t.status === "done");
                            const anyInProgress = related.some((t) => t.status === "in-progress");

                            let newStatus: Project["status"] = "planning";
                            if (allDone) newStatus = "completed";
                            else if (anyInProgress) newStatus = "in-progress";

                            return { ...p, status: newStatus };
                        });

                        return { projects: updated };
                    });
                },
        }),
        {
            name: STORAGE_KEYS.PROJECTS, // "crm_projects"
            storage:
                typeof window !== "undefined"
                    ? createJSONStorage(() => window.localStorage)
                    : undefined,
        }
    )
);