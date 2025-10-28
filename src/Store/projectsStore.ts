import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Project } from "@/types/models";
import { STORAGE_KEYS } from "@/lib/storage";

interface ProjectsState {
    projects: Project[];
    loading: boolean;
    filters: { clientId: string; status: string };
    addProject: (p: Omit<Project, "id" | "createdAt">) => void;
    updateProject: (p: Project) => void;
    deleteProject: (id: string) => void;
    setStatus: (id: string, status: Project["status"]) => void;
    setFilter: (key: string, value: string) => void;
    editProject: (p: Project) => void;
}

export const useProjectsStore = create<ProjectsState>()(
    persist(
        (set, get) => ({
            projects: [],
            loading: false,
            filters: { clientId: "", status: "" },

            addProject: (p) => {
                if (!p.clientId) {
                    console.error("❌ Ошибка: проект должен быть привязан к клиенту");
                    return;
                }

                const newProj: Project = {
                    ...p,
                    id: crypto.randomUUID(),
                    createdAt: new Date().toISOString(),
                };

                set({ projects: [...get().projects, newProj] });
            },

            updateProject: (p) => {
                set({
                    projects: get().projects.map((x) => (x.id === p.id ? p : x)),
                });
            },

            editProject: (p) => {
                const existing = get().projects.find((x) => x.id === p.id);
                if (!existing) return;
                set({
                    projects: get().projects.map((x) => (x.id === p.id ? { ...x, ...p } : x)),
                });
            },

            deleteProject: (id) => {
                set({ projects: get().projects.filter((x) => x.id !== id) });
            },

            setStatus: (id, status) => {
                set({
                    projects: get().projects.map((x) =>
                        x.id === id ? { ...x, status } : x,
                    ),
                });
            },

            setFilter: (key, value) => {
                set({ filters: { ...get().filters, [key]: value } });
            },
        }),
        {
            name: STORAGE_KEYS.PROJECTS,
            storage:
                typeof window !== "undefined"
                    ? createJSONStorage(() => window.localStorage)
                    : undefined,
        },
    ),
);