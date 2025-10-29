"use client";

import { useProjectsStore } from "@/Store/projectsStore";
import { useClientsStore } from "@/Store/clientsStore";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export function ProjectTable({
  onDelete,
  onEdit,
  projects: overrideProjects,
  hideClientColumn = false,
}: {
  onDelete: (id: string) => void;
  onEdit: (project: any) => void; // ✅ добавили проп onEdit
  projects?: any[];
  hideClientColumn?: boolean;
}) {
  const { projects: allProjects, filters, setStatus } = useProjectsStore();
  const { clients } = useClientsStore();

  const usedProjects = overrideProjects || allProjects;

  const filtered = usedProjects.filter((p) => {
    const byClient = !filters.clientId || p.clientId === filters.clientId;
    const byStatus = !filters.status || p.status === filters.status;
    return byClient && byStatus;
  });

  const getClientName = (id: string) =>
    clients.find((c) => c.id === id)?.name || "—";

  if (filtered.length === 0)
    return <p className="text-gray-500 p-4">Нет проектов</p>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Название проекта</TableHead>
          {!hideClientColumn && <TableHead>Клиент</TableHead>}
          <TableHead>Статус</TableHead>
          <TableHead>Дедлайн</TableHead>
          <TableHead className="text-right">Действия</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {filtered.map((p) => (
          <TableRow key={p.id}>
            <TableCell>{p.name}</TableCell>
            {!hideClientColumn && (
              <TableCell>{getClientName(p.clientId)}</TableCell>
            )}
            <TableCell>
                  <span
                      className={
                      p.status === "completed"
                      ? "text-green-600 font-semibold"
                      : p.status === "in-progress"
                      ? "text-blue-600"
                      : "text-gray-500"
                  }
                      >
                  {p.status === "completed"
                      ? "Завершён"
                      : p.status === "in-progress"
                          ? "В процессе"
                          : "Запланирован"}
            </span>
            </TableCell>
            <TableCell>{p.deadline || "—"}</TableCell>

            {/* ✅ Кнопки действий */}
            <TableCell className="text-right space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(p)} // ✅ открывает модалку редактирования
              >
                ✏️
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onDelete(p.id)}
              >
                🗑
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
