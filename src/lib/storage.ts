// ✅ src/lib/storage.ts

// === 1. Ключи хранилища ===
export const STORAGE_KEYS = {
    CLIENTS: "crm_clients",
    PROJECTS: "crm_projects",
    TASKS: "crm_tasks",
} as const;

// === 2. Тип для ключей ===
export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

// === 3. Универсальная функция чтения localStorage ===
export function getData<T>(key: StorageKey): T[] {
    if (typeof window === "undefined") return [];

    const raw = localStorage.getItem(key);
    if (!raw) return [];

    try {
        const parsed = JSON.parse(raw);

        // ✅ поддержка Zustand persist { state: { clients/projects/tasks }, version: 0 }
        if (parsed && typeof parsed === "object") {
            if (parsed.state) {
                if (key === STORAGE_KEYS.CLIENTS && Array.isArray(parsed.state.clients))
                    return parsed.state.clients;
                if (key === STORAGE_KEYS.PROJECTS && Array.isArray(parsed.state.projects))
                    return parsed.state.projects;
                if (key === STORAGE_KEYS.TASKS && Array.isArray(parsed.state.tasks))
                    return parsed.state.tasks;
            }
        }

        // обычный JSON
        if (Array.isArray(parsed)) return parsed;
        return [];
    } catch (e) {
        console.warn(`⚠️ Ошибка парсинга для ${key}`, e);
        return [];
    }
}

// === 4. Универсальная функция записи ===
export function setData<T>(key: StorageKey, value: T[]): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(key, JSON.stringify(value));
}