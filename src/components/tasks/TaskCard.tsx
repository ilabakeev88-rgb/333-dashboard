"use client";

import { Button } from "@/components/ui/button";
import type { Task } from "@/types/models";

export function TaskCard({
  task,
  onEdit,
  onDelete,
}: {
  task: Task;
  onEdit: (t: Task) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="bg-white border rounded p-3 shadow-sm hover:shadow-md transition">
      <div className="flex justify-between items-center mb-1">
        <h4 className="font-semibold">{task.title}</h4>
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onEdit(task)}
            title="Редактировать"
          >
            ✏️
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => onDelete(task.id)}
            title="Удалить"
          >
            🗑
          </Button>
        </div>
      </div>

      {task.description && (
        <p className="text-sm text-gray-700">{task.description}</p>
      )}

      <p className="text-xs text-gray-500">
        Приоритет:{" "}
        <span
          className={
            task.priority === "high"
              ? "text-red-600"
              : task.priority === "low"
                ? "text-green-600"
                : "text-yellow-600"
          }
        >
          {task.priority ?? "medium"}
        </span>{" "}
        | Статус: {task.status}
      </p>

      <p className="mt-1 text-[11px] text-gray-400">
        {new Date(task.createdAt).toLocaleDateString()}
      </p>
    </div>
  );
}
