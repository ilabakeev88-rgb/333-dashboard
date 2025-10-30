"use client";
import { AppNav } from "@/components/layout/AppNav";
import { KanbanBoard } from "@/components/tasks/KanbanBoard";

export default function TasksPage() {
    return (
        <>
            <AppNav />

            <div className="p-6 space-y-4">
                <h1 className="text-2xl font-semibold">🧠 Задачи</h1>

                <KanbanBoard />
            </div>
        </>
    );
}