import { create } from "zustand";
import { api } from "@/lib/api/analytics";

interface DashboardState {
  stats: {
    clients: number;
    projects: number;
    tasks: number;
    completedTasks: number;
  };
  loading: boolean;
  fetchStats: () => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  stats: { clients: 0, projects: 0, tasks: 0, completedTasks: 0 },
  loading: true,
  fetchStats: async () => {
    set({ loading: true });
    const stats = await api.analytics.getStats();
    set({ stats, loading: false });
  },
}));
