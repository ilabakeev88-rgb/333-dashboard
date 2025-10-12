// import { getData, setData, STORAGE_KEYS } from "@/lib/storage";
// import { Client } from "@/types/models";
//
// function simulateDelay<T>(data: T, delay = 400): Promise<T> {
//     return new Promise((resolve) => setTimeout(() => resolve(data), delay));
// }
//
// export const clientsApi = {
//     async getAll(): Promise<Client[]> {
//         return simulateDelay(getData<Client>(STORAGE_KEYS.CLIENTS));
//     },
//
//     async add(client: Omit<Client, "id" | "createdAt">): Promise<Client> {
//         const clients = getData<Client>(STORAGE_KEYS.CLIENTS);
//         const newClient = {
//             ...client,
//             id: crypto.randomUUID(),
//             createdAt: new Date().toISOString(),
//         };
//         const updated = [...clients, newClient];
//         setData(STORAGE_KEYS.CLIENTS, updated);
//         return simulateDelay(newClient);
//     },
//
//     async update(updatedClient: Client): Promise<Client> {
//         const clients = getData<Client>(STORAGE_KEYS.CLIENTS);
//         const updated = clients.map((c) =>
//             c.id === updatedClient.id ? updatedClient : c
//         );
//         setData(STORAGE_KEYS.CLIENTS, updated);
//         return simulateDelay(updatedClient);
//     },
//
//     async remove(id: string): Promise<void> {
//         const clients = getData<Client>(STORAGE_KEYS.CLIENTS);
//         setData(
//             STORAGE_KEYS.CLIENTS,
//             clients.filter((c) => c.id !== id)
//         );
//         return simulateDelay(undefined);
//     },
//};

import { getData, STORAGE_KEYS } from "@/lib/storage";
import { Client, Project, Task } from "@/types/models";

function simulateDelay<T>(data: T, delay = 400): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), delay));
}

export const clientsApi = {
  async getAll(): Promise<Client[]> {
    return simulateDelay(getData<Client>(STORAGE_KEYS.CLIENTS));
  },

  // ✅ новый метод: клиенты со связанными проектами и задачами
  async getWithRelations(): Promise<
    (Client & { projects: (Project & { tasks: Task[] })[] })[]
  > {
    // подстраховываемся от некорректных данных
    const rawClients = getData<Client>(STORAGE_KEYS.CLIENTS);
    const clients = Array.isArray(rawClients) ? rawClients : [];

    const rawProjects = getData<Project>(STORAGE_KEYS.PROJECTS);
    const projects = Array.isArray(rawProjects) ? rawProjects : [];

    const rawTasks = getData<Task>(STORAGE_KEYS.TASKS);
    const tasks = Array.isArray(rawTasks) ? rawTasks : [];

    const data = clients.map((client) => {
      const clientProjects = projects
        .filter((p) => p.clientId === client.id)
        .map((p) => ({
          ...p,
          tasks: tasks.filter((t) => t.projectId === p.id),
        }));

      return { ...client, projects: clientProjects };
    });

    return simulateDelay(data);
  },
};
