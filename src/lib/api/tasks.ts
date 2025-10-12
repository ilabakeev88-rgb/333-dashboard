import { getData, setData, STORAGE_KEYS } from "@/lib/storage";
import { Task } from "@/types/models";

function simulateDelay<T>(data: T, delay = 400): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), delay));
}

export const tasksApi = {
  async getAll(): Promise<Task[]> {
    return simulateDelay(getData<Task>(STORAGE_KEYS.TASKS));
  },

  async add(task: Omit<Task, "id" | "createdAt">): Promise<Task> {
    const tasks = getData<Task>(STORAGE_KEYS.TASKS);
    const newTask = {
      ...task,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setData(STORAGE_KEYS.TASKS, [...tasks, newTask]);
    return simulateDelay(newTask);
  },

  async update(updated: Task): Promise<Task> {
    const tasks = getData<Task>(STORAGE_KEYS.TASKS);
    setData(
      STORAGE_KEYS.TASKS,
      tasks.map((t) => (t.id === updated.id ? updated : t)),
    );
    return simulateDelay(updated);
  },

  async remove(id: string): Promise<void> {
    const tasks = getData<Task>(STORAGE_KEYS.TASKS);
    setData(
      STORAGE_KEYS.TASKS,
      tasks.filter((t) => t.id !== id),
    );
    return simulateDelay(undefined);
  },
};
