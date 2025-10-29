import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { STORAGE_KEYS } from "@/lib/storage";
import type { Task } from "@/types/models";
import { useProjectsStore } from "@/Store/projectsStore";

interface TasksState {
    tasks: Task[];
    addTask: (title: string, projectId?: string, clientId?: string) => void;
    updateTask: (task: Task) => void;
    deleteTask: (id: string) => void;
    moveTask: (taskId: string, newStatus: Task["status"]) => void;
    assignTasksToProject: (projectId: string, taskIds: string[]) => void;
    getByProject: (projectId: string) => Task[];
}

export const useTasksStore = create<TasksState>()(
    persist(
        (set, get) => ({
            tasks: [],

            addTask: (title, projectId, clientId) => {
                // ✅ проверяем, чтобы projectId точно был передан
                const validProjectId = typeof projectId === "string" && projectId.trim() !== "" ? projectId : undefined;

                const newTask: Task = {
                    id: crypto.randomUUID(),
                    title: String(title).trim(),
                    description: "",
                    projectId: validProjectId ?? "", // только если передан
                    clientId: clientId ?? "",
                    status: "todo",
                    createdAt: new Date().toISOString(),
                    priority: "medium",
                };

                set((state) => ({
                    tasks: [...state.tasks, newTask],
                }));

                // ✅ если задача связана с проектом — обновим статус проекта
                if (validProjectId) {
                    const projectsStore = useProjectsStore.getState();
                    projectsStore.syncProjectStatuses();
                }
            },

            updateTask: (task) => {
                set({
                    tasks: get().tasks.map((t) => (t.id === task.id ? task : t)),
                });
                if (task.projectId) {
                    useProjectsStore.getState().syncProjectStatuses();
                }
            },

            deleteTask: (id) => {
                const task = get().tasks.find((t) => t.id === id);
                set({ tasks: get().tasks.filter((t) => t.id !== id) });
                if (task?.projectId) {
                    useProjectsStore.getState().syncProjectStatuses();
                }
            },

            moveTask: (taskId, newStatus) => {
                const updated = get().tasks.map((t) =>
                    t.id === taskId ? { ...t, status: newStatus } : t
                );
                set({ tasks: updated });

                // ✅ Находим задачу и если есть projectId — пересчитываем проект
                const changed = updated.find((t) => t.id === taskId);
                if (changed?.projectId) {
                    console.log(`[MOVE] Задача "${changed.title}" → ${newStatus}`);
                    useProjectsStore.getState().syncProjectStatuses();
                }
            },

            assignTasksToProject: (projectId, taskIds) => {
                set((state) => {
                    const updated = state.tasks.map((t) =>
                        taskIds.includes(t.id)
                            ? { ...t, projectId } // привязываем выбранные
                            : t.projectId === projectId
                                ? { ...t, projectId: "" } // отвязываем невыбранные
                                : t
                    );

                    return { tasks: updated };
                });

                // сразу пересчитать статус проекта
                useProjectsStore.getState().syncProjectStatuses();
            },

            getByProject: (projectId) =>
                get().tasks.filter((t) => t.projectId === projectId),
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