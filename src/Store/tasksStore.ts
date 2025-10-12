import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { STORAGE_KEYS } from "@/lib/storage";
import type { Task } from "@/types/models";

interface TasksState {
    tasks: Task[];
    addTask: (title: string, projectId?: string, clientId?: string) => void;
    updateTask: (t: Task) => void;
    deleteTask: (id: string) => void;
    getByProject: (projectId?: string) => Task[];
    getAllTasks: () => Task[]; // ✅ ДОБАВЬ ЭТО
    moveTask: (taskId: string, newStatus: Task["status"]) => void;
    assignTasksToProject: (projectId: string, taskIds: string[]) => void;
}

export const useTasksStore = create<TasksState>()(
    persist(
        (set, get) => ({
            tasks: [],

            addTask: (title, projectId, clientId) => {
                const newTask: Task = {
                    id: crypto.randomUUID(),
                    title: String(title).trim(),
                    projectId,
                    clientId,
                    status: "todo",
                    createdAt: new Date().toISOString(),
                };
                set({ tasks: [...get().tasks, newTask] });
            },

            updateTask: (t) => {
                set({ tasks: get().tasks.map((x) => (x.id === t.id ? t : x)) });
            },

            deleteTask: (id) => {
                set({ tasks: get().tasks.filter((x) => x.id !== id) });
            },

            getByProject: (projectId) => {
                if (!projectId) return get().tasks;
                return get().tasks.filter((t) => t.projectId === projectId);
            },

            getAllTasks: () => {
                return get().tasks;
            },

            moveTask: (taskId, newStatus) => {
                const tasks = get().tasks.map((t) =>
                    t.id === taskId ? { ...t, status: newStatus } : t
                );
                set({ tasks });
            },

            assignTasksToProject: (projectId, taskIds) => {
                const updated = get().tasks.map((t) =>
                    taskIds.includes(t.id)
                        ? { ...t, projectId }
                        : t.projectId === projectId && !taskIds.includes(t.id)
                            ? { ...t, projectId: undefined }
                            : t
                );
                set({ tasks: updated });
            },
        }),
        {
            name: STORAGE_KEYS.TASKS,
            storage:
                typeof window !== "undefined"
                    ? createJSONStorage(() => window.localStorage)
                    : undefined,
        }
    )
);