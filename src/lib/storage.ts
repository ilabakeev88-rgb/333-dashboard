export const STORAGE_KEYS = Object.freeze({
    CLIENTS: "crm_clients",
    PROJECTS: "crm_projects",
    TASKS: "crm_tasks",
} as const);

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

export function getData<T>(key: StorageKey): T[] {
    if (typeof window === "undefined") return [];
    const raw = localStorage.getItem(key);
    if (!raw) return [];

    try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
            if (parsed.state) {
                if (key === STORAGE_KEYS.CLIENTS && Array.isArray(parsed.state.clients))
                    return parsed.state.clients;
                if (key === STORAGE_KEYS.PROJECTS && Array.isArray(parsed.state.projects))
                    return parsed.state.projects;
                if (key === STORAGE_KEYS.TASKS && Array.isArray(parsed.state.tasks))
                    return parsed.state.tasks;
            }
            if (Array.isArray(parsed)) return parsed;
            if (parsed.clients && Array.isArray(parsed.clients)) return parsed.clients;
            if (parsed.projects && Array.isArray(parsed.projects)) return parsed.projects;
            if (parsed.tasks && Array.isArray(parsed.tasks)) return parsed.tasks;
        }
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        console.warn(`⚠️ getData(): invalid JSON for key "${key}"`);
        return [];
    }
}

export function setData<T>(key: StorageKey, value: T[]): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(key, JSON.stringify(value));
}