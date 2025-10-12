"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useTasksStore } from "@/Store/tasksStore";
import { Button } from "@/components/ui/button";
import { TaskForm } from "./TaskForm";
import { TaskCard } from "./TaskCard";

// ✅ правильный способ динамического импорта DnD компонентов
const { DragDropContext, Droppable, Draggable } = {
  DragDropContext: dynamic(
    async () => (await import("@hello-pangea/dnd")).DragDropContext,
    {
      ssr: false,
    },
  ),
  Droppable: dynamic(
    async () => (await import("@hello-pangea/dnd")).Droppable,
    {
      ssr: false,
    },
  ),
  Draggable: dynamic(
    async () => (await import("@hello-pangea/dnd")).Draggable,
    {
      ssr: false,
    },
  ),
};

export function KanbanBoard({ projectId }: { projectId?: string }) {
  const {
    getByProject,
    getAllTasks,
    addTask,
    updateTask,
    deleteTask,
    moveTask,
  } = useTasksStore();

  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  // ждём, пока DOM готов (иначе гидрация падает)
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const statuses = [
    { key: "todo", label: "To Do" },
    { key: "in-progress", label: "In Progress" },
    { key: "done", label: "Done" },
  ] as const;

  const tasks = projectId ? getByProject(projectId) : getAllTasks();

  const handleDragEnd = (result: any) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId !== destination.droppableId) {
      moveTask(draggableId, destination.droppableId as any);
    }
  };

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">🧠 Задачи</h2>
        <Button onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Закрыть" : "➕ Новая задача"}
        </Button>
      </div>

      {/* Форма */}
      {showForm && (
        <TaskForm
          initial={editTask}
          onSubmit={(data) => {
            const payload = { ...data, projectId };
            if (editTask) updateTask({ ...editTask, ...payload });
            else addTask(payload);
            setShowForm(false);
            setEditTask(null);
          }}
        />
      )}

      {/* ✅ DnD контекст */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {statuses.map((s) => (
            <Droppable droppableId={s.key} key={s.key}>
              {(provided: any, snapshot: any) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`p-3 rounded border min-h-[260px] transition-colors ${
                    snapshot.isDraggingOver ? "bg-blue-50" : "bg-gray-50"
                  }`}
                >
                  <h3 className="font-semibold mb-2">{s.label}</h3>
                  {tasks
                    .filter((t) => t.status === s.key)
                    .map((t, index) => (
                      <Draggable key={t.id} draggableId={t.id} index={index}>
                        {(provided: any, snapshot: any) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`mb-2 ${
                              snapshot.isDragging ? "opacity-70" : ""
                            }`}
                          >
                            <TaskCard
                              task={t}
                              onEdit={(task) => {
                                setEditTask(task);
                                setShowForm(true);
                              }}
                              onDelete={deleteTask}
                            />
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
      </DragDropContext>
    </div>
  );
}
