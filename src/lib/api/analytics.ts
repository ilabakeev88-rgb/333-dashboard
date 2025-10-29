import { useClientsStore } from "@/Store/clientsStore";
import { useProjectsStore } from "@/Store/projectsStore";
import { useTasksStore } from "@/Store/tasksStore";

export const analyticsApi = {
    async getStats() {
        // ✅ Забираем актуальные данные напрямую из zustand store
        const { clients } = useClientsStore.getState();
        const { projects } = useProjectsStore.getState();
        const { tasks } = useTasksStore.getState();

        // ✅ Считаем завершённые проекты
        const completedProjects = projects.filter(
            (p) => p.status === "completed"
        ).length;

        // ✅ Считаем завершённые задачи
        const completedTasks = tasks.filter((t) => t.status === "done").length;

        return {
            totalClients: clients.length,
            totalProjects: projects.length,
            totalTasks: tasks.length,
            completedProjects,
            completedTasks,
        };
    },
};