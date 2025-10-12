"use client";

import { useParams } from "next/navigation";
import { KanbanBoard } from "@/components/tasks/KanbanBoard";

export default function ProjectTasksPage() {
  const { projectId } = useParams<{ projectId: string }>();
  return (
    <div className="p-6">
      <KanbanBoard
        projectId={Array.isArray(projectId) ? projectId[0] : projectId}
      />
    </div>
  );
}
