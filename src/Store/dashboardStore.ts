import { create } from "zustand";
import { analyticsApi } from "@/lib/api/analytics";

interface DashboardState {
    stats: {
        totalClients: number;
        totalProjects: number;
        totalTasks: number;
        completedProjects: number;
        completedTasks: number;
    };
    loading: boolean;
    fetchStats: () => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set) => ({
    stats: {
        totalClients: 0,
        totalProjects: 0,
        totalTasks: 0,
        completedProjects: 0,
        completedTasks: 0,
    },
    loading: false,

    fetchStats: async () => {
        set({ loading: true });
        const stats = await analyticsApi.getStats();
        set({ stats, loading: false });
    },
}));