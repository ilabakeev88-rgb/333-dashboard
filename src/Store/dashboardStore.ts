import { create } from "zustand";
import { useClientsStore } from "@/Store/clientsStore";
import { useProjectsStore } from "@/Store/projectsStore";
import { useTasksStore } from "@/Store/tasksStore";

interface DashboardStats {
    clients: number;
    projects: number;
    tasks: number;
    completedProjects: number;
}

interface DashboardState {
    stats: DashboardStats;
    loading: boolean;
    refreshStats: () => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
    stats: {
        clients: 0,
        projects: 0,
        tasks: 0,
        completedProjects: 0,
    },
    loading: false,

    refreshStats: () => {
        set({ loading: true });

        // получаем данные напрямую из zustand store'ов
        const clients = useClientsStore.getState().clients;
        const projects = useProjectsStore.getState().projects;
        const tasks = useTasksStore.getState().tasks;

        const completedProjects = projects.filter(
            (p) => p.status === "completed"
        ).length;

        const stats = {
            clients: clients.length,
            projects: projects.length,
            tasks: tasks.length,
            completedProjects,
        };

        set({ stats, loading: false });
    },
}));