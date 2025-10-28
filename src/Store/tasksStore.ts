import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { STORAGE_KEYS } from "@/lib/storage";
import type { Task } from "@/types/models";

interface TasksState {
    tasks: Task[];
    addTask: (title: string, projectId?: string, clientId?: string) => void;
    updateTask: (t: Task) => void;
    deleteTask: (id: string) => void;
    moveTask: (taskId: string, newStatus: Task["status"]) => void;
    assignTasksToProject: (projectId: string, taskIds: string[]) => void;
    getByProject: (projectId: string) => Task[];
    getAllTasks: () => Task[];
}

export const useTasksStore = create<TasksState>()(
    persist(
        (set, get) => ({
            tasks: [],

            addTask: (title, projectId, clientId) => {
                const newTask: Task = {
                    id: crypto.randomUUID(),
                    title,
                    description: "",
                    projectId,
                    clientId,
                    status: "todo",
                    createdAt: new Date().toISOString(),
                    priority: "medium",
                };
                set({ tasks: [...get().tasks, newTask] });
            },

            updateTask: (t) => {
                set({
                    tasks: get().tasks.map((x) => (x.id === t.id ? t : x)),
                });
            },

            deleteTask: (id) => {
                set({ tasks: get().tasks.filter((x) => x.id !== id) });
            },

            moveTask: (taskId, newStatus) => {
                set({
                    tasks: get().tasks.map((t) =>
                        t.id === taskId ? { ...t, status: newStatus } : t,
                    ),
                });
            },

            assignTasksToProject: (projectId, taskIds) => {
                const updated = get().tasks.map((t) =>
                    taskIds.includes(t.id)
                        ? { ...t, projectId }
                        : t.projectId === projectId
                            ? { ...t, projectId: undefined }
                            : t,
                );
                set({ tasks: updated });
            },

            getByProject: (projectId) => {
                return get().tasks.filter((t) => t.projectId === projectId);
            },

            getAllTasks: () => get().tasks,
        }),
        {
            name: STORAGE_KEYS.TASKS,
            storage:
                typeof window !== "undefined"
                    ? createJSONStorage(() => window.localStorage)
                    : undefined,
        },
    ),
);