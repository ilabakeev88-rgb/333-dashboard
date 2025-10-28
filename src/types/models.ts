
export interface Client {
    id: string;
    name: string;
    email: string;
    phone: string;
    company: string;
    createdAt: string;
}

export interface Project {
    id: string;
    name: string;
    clientId: string; // связь
    status: "planning" | "in-progress" | "completed";
    createdAt: string;
    deadline?: string;
}

export interface Task {
    id: string;
    title: string;
    projectId: string; // связь
    clientId?: string;
    status: "todo" | "in-progress" | "done";
    createdAt: string;
    description?: string;
    priority?: "low" | "medium" | "high";
}