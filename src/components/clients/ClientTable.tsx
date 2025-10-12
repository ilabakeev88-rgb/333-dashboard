"use client";

import { useClientsStore } from "@/Store/clientsStore";
import { useEffect } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export function ClientTable({
  onEdit,
  onDelete,
}: {
  onEdit: any;
  onDelete: any;
}) {
  const { clients, fetchClients, search, loading } = useClientsStore();

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.company.toLowerCase().includes(search.toLowerCase()),
  );

  if (loading) return <p className="p-4">Загрузка...</p>;

  if (filtered.length === 0)
    return <p className="p-4 text-gray-500">Нет клиентов</p>;

  return (
    <Table>
      <TableCaption>Список всех клиентов</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Имя</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Телефон</TableHead>
          <TableHead>Компания</TableHead>
          <TableHead className="text-right">Действия</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {filtered.map((c) => (
          <TableRow key={c.id}>
            <TableCell>{c.name}</TableCell>
            <TableCell>{c.email}</TableCell>
            <TableCell>{c.phone}</TableCell>
            <TableCell>{c.company}</TableCell>
            <TableCell className="text-right">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(c)}
                className="mr-2"
              >
                ✏️
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onDelete(c)}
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
