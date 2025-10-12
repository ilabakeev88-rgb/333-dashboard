import { getData, STORAGE_KEYS } from "@/lib/storage";
import { Client, Project, Task } from "@/types/models";

function simulateDelay<T>(data: T, delay = 400): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), delay));
}

// ✅ Экспорт под именем analyticsApi (чтобы index.ts мог его импортировать)
export const analyticsApi = {
  async getStats() {
    const clients = getData<Client>(STORAGE_KEYS.CLIENTS) || [];
    const projects = getData<Project>(STORAGE_KEYS.PROJECTS) || [];
    const tasks = getData<Task>(STORAGE_KEYS.TASKS) || [];

    // Подсчёт завершённых
    const completedProjects = projects.filter(
      (p) => p.status === "completed",
    ).length;
    const completedTasks = tasks.filter((t) => t.status === "done").length;

    return simulateDelay({
      totalClients: clients.length,
      totalProjects: projects.length,
      totalTasks: tasks.length,
      completedProjects,
      completedTasks,
    });
  },
};
