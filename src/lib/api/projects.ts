import { getData, setData, STORAGE_KEYS } from "@/lib/storage";
import { Client, Project, Task } from "@/types/models";

function simulateDelay<T>(data: T, delay = 400): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), delay));
}

export const projectsApi = {
  // === Получить все проекты ===
  async getAll(): Promise<Project[]> {
    return simulateDelay(getData<Project>(STORAGE_KEYS.PROJECTS) || []);
  },

  // === Получить проекты с клиентами и задачами ===
  async getWithRelations(): Promise<
    (Project & { client?: Client; tasks: Task[] })[]
  > {
    const rawProjects = getData<Project>(STORAGE_KEYS.PROJECTS) || [];
    const rawClients = getData<Client>(STORAGE_KEYS.CLIENTS) || [];
    const rawTasks = getData<Task>(STORAGE_KEYS.TASKS) || [];

    // ✅ Строим полноценную структуру проекта
    const data = rawProjects.map((project) => {
      const client = rawClients.find((c) => c.id === project.clientId);
      const tasks = rawTasks.filter((t) => t.projectId === project.id);
      return { ...project, client, tasks };
    });

    return simulateDelay(data);
  },

  // === Добавить проект ===
  async add(project: Omit<Project, "id" | "createdAt">): Promise<Project> {
    const projects = getData<Project>(STORAGE_KEYS.PROJECTS) || [];
    const newProject = {
      ...project,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(
      STORAGE_KEYS.PROJECTS,
      JSON.stringify([...projects, newProject]),
    );
    return simulateDelay(newProject);
  },

  // === Обновить проект ===
  async update(updated: Project): Promise<Project> {
    const projects = getData<Project>(STORAGE_KEYS.PROJECTS) || [];
    const newList = projects.map((p) => (p.id === updated.id ? updated : p));
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(newList));
    return simulateDelay(updated);
  },

  // === Удалить проект ===
  async remove(id: string): Promise<void> {
    const projects = getData<Project>(STORAGE_KEYS.PROJECTS) || [];
    const filtered = projects.filter((p) => p.id !== id);
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(filtered));
    return simulateDelay(undefined);
  },
};
