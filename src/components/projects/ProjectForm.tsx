"use client";

import { useState } from "react";
import { useClientsStore } from "@/Store/clientsStore";
import { useTasksStore } from "@/Store/tasksStore";
import { useProjectsStore } from "@/Store/projectsStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ProjectForm({ initial, onSubmit }: any) {
    const { clients } = useClientsStore();
    const { tasks, addTask, assignTasksToProject } = useTasksStore();
    const [name, setName] = useState(initial?.name ?? "");
    const [clientId, setClientId] = useState(initial?.clientId ?? "");
    const [status, setStatus] = useState(initial?.status ?? "planning");
    const [deadline, setDeadline] = useState(initial?.deadline ?? "");
    const [selectedTasks, setSelectedTasks] = useState<string[]>(
        initial?.taskIds ?? []
    );
    const [newTaskTitle, setNewTaskTitle] = useState("");

    // ✅ Переключение задачи (чекбокс)
    const toggleTask = (taskId: string) => {
        setSelectedTasks((prev) =>
            prev.includes(taskId)
                ? prev.filter((x) => x !== taskId)
                : [...prev, taskId]
        );
    };

    // ✅ Добавление новой задачи, связанной с проектом
    const handleAddTask = () => {
        const title = newTaskTitle.trim();
        if (!title) return;

        // если проект уже создан — привязываем к нему
        if (initial?.id) {
            addTask(title, initial.id);
        } else {
            // если проект ещё создаётся — пока без связи (позже assignTasksToProject её добавит)
            addTask(title);
        }

        setNewTaskTitle("");
    };

    // ✅ Сабмит формы
    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        // передаём данные на сохранение (в стор проектов)
        onSubmit({
            name,
            clientId,
            status,
            deadline: deadline || undefined,
            taskIds: selectedTasks,
        });

        // ✅ если проект уже существует — сразу обновляем связи задач
        if (initial?.id) {
            assignTasksToProject(initial.id, selectedTasks);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-4">
            <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Название проекта"
                required
            />

            <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full border p-2 rounded"
            >
                <option value="">Выберите клиента</option>
                {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                        {c.name}
                    </option>
                ))}
            </select>

            <Input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
            />

            {/* === Блок задач проекта === */}
            <div className="border p-3 rounded bg-gray-50">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">🧠 Задачи проекта</h3>
                    <div className="flex gap-2">
                        <Input
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            placeholder="Новая задача"
                        />
                        <Button type="button" onClick={handleAddTask}>
                            ➕
                        </Button>
                    </div>
                </div>

                {tasks.length === 0 ? (
                    <p className="text-sm text-gray-500">Пока нет задач</p>
                ) : (
                    <ul className="space-y-1 max-h-40 overflow-auto">
                        {tasks.map((t) => (
                            <li key={t.id} className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={selectedTasks.includes(t.id)}
                                    onChange={() => toggleTask(t.id)}
                                />
                                <span>{t.title || "Без названия"}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <Button type="submit" className="w-full">
                💾 Сохранить проект
            </Button>
        </form>
    );
}