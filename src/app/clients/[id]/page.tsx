"use client";

import { useParams, useRouter } from "next/navigation";
import { useClientsStore } from "@/Store/clientsStore";
import { useProjectsStore } from "@/Store/projectsStore";
import { ProjectTable } from "@/components/projects/ProjectTable";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function ClientDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { clients } = useClientsStore();
  const { projects, addProject, deleteProject } = useProjectsStore();
  const [showForm, setShowForm] = useState(false);

  const client = clients.find((c) => c.id === id);

  if (!client)
    return (
      <div className="p-6">
        <p>Клиент не найден</p>
        <Button onClick={() => router.push("/dashboard/clients")}>
          ← Назад
        </Button>
      </div>
    );

  const clientProjects = projects.filter((p) => p.clientId === client.id);

  return (
    <div className="p-6 space-y-6">
      {/* 🔹 Информация о клиенте */}
      <div className="border rounded p-4 bg-gray-50">
        <h1 className="text-2xl font-semibold mb-2">{client.name}</h1>
        <p>Email: {client.email}</p>
        <p>Телефон: {client.phone}</p>
        <p>Компания: {client.company}</p>
      </div>

      {/* 🔹 Секция проектов клиента */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Проекты клиента</h2>
        <Button onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Закрыть" : "➕ Новый проект"}
        </Button>
      </div>

      {showForm && (
        <div className="border rounded p-4 bg-gray-50">
          <ProjectForm
            onSubmit={(data) => {
              addProject({ ...data, clientId: client.id });
              setShowForm(false);
            }}
          />
        </div>
      )}

      <ProjectTable
        onDelete={deleteProject}
        // фильтруем только по этому клиенту
        projects={clientProjects}
        hideClientColumn
      />
    </div>
  );
}
