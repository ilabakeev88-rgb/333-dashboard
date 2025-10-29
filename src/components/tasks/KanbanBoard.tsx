// src/components/tasks/KanbanBoard.tsx
"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useTasksStore } from "@/Store/tasksStore";
import { Button } from "@/components/ui/button";
import { TaskForm } from "./TaskForm";

// DnD — только на клиенте
const DnDContext = dynamic(
    async () => (await import("@hello-pangea/dnd")).DragDropContext,
    { ssr: false }
);
const Droppable = dynamic(
    async () => (await import("@hello-pangea/dnd")).Droppable,
    { ssr: false }
);
const Draggable = dynamic(
    async () => (await import("@hello-pangea/dnd")).Draggable,
    { ssr: false }
);

export function KanbanBoard({ projectId }: { projectId?: string }) {
    const {
        tasks,
        getByProject,
        addTask,
        updateTask,
        deleteTask,
        moveTask,
    } = useTasksStore();

    const [mounted, setMounted] = useState(false);
    const [showForm, setShowForm] = useState(false);

    useEffect(() => setMounted(true), []);
    if (!mounted) return null;

    const lists = [
        { key: "todo", label: "To Do" },
        { key: "in-progress", label: "In Progress" },
        { key: "done", label: "Done" },
    ] as const;

    // если есть projectId — берём только его задачи, иначе все
    const scopedTasks = projectId ? getByProject(projectId) : tasks;

    const onDragEnd = (result: any) => {
        const { source, destination, draggableId } = result;
        if (!destination) return;
        if (source.droppableId !== destination.droppableId) {
            moveTask(draggableId, destination.droppableId);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Задачи</h2>
                <Button onClick={() => setShowForm((v) => !v)}>
                    {showForm ? "Закрыть" : "➕ Новая задача"}
                </Button>
            </div>

            {showForm && (
                <TaskForm
                    onSubmit={(data) => {
                        // создаём задачу; если Kanban привязан к проекту — привязываем
                        addTask(
                            data.title.trim(),
                            projectId ?? "",
                            undefined // clientId не обязателен
                        );
                        setShowForm(false);
                    }}
                />
            )}

            <DnDContext onDragEnd={onDragEnd}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {lists.map((col) => (
                        <Droppable droppableId={col.key} key={col.key}>
                            {(provided, snapshot) => (
                                <div
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className={`p-3 rounded border min-h-[260px] transition-colors ${
                                        snapshot.isDraggingOver ? "bg-blue-50" : "bg-gray-50"
                                    }`}
                                >
                                    <h3 className="font-semibold mb-2">{col.label}</h3>

                                    {scopedTasks
                                        .filter((t) => t.status === col.key)
                                        .map((t, index) => (
                                            <Draggable key={t.id} draggableId={t.id} index={index}>
                                                {(prov, snap) => (
                                                    <div
                                                        ref={prov.innerRef}
                                                        {...prov.draggableProps}
                                                        {...prov.dragHandleProps}
                                                        className={`mb-2 p-3 rounded border bg-white ${
                                                            snap.isDragging ? "opacity-80" : ""
                                                        }`}
                                                    >
                                                        <div className="font-medium">{t.title || "Без названия"}</div>
                                                        <div className="text-xs text-gray-500">
                                                            Приоритет: {t.priority ?? "—"}
                                                        </div>
                                                        <div className="mt-2 flex gap-2">
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() =>
                                                                    updateTask({ ...t, status: "in-progress" })
                                                                }
                                                            >
                                                                В работу
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => updateTask({ ...t, status: "done" })}
                                                            >
                                                                Завершить
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="destructive"
                                                                onClick={() => deleteTask(t.id)}
                                                            >
                                                                🗑
                                                            </Button>
                                                        </div>
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))}

                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    ))}
                </div>
            </DnDContext>
        </div>
    );
}