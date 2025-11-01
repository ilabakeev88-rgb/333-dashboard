"use client";

import { AppNav } from "@/components/layout/AppNav";
import { useState } from "react";
import { useProjectsStore } from "@/Store/projectsStore";
import { useClientsStore } from "@/Store/clientsStore";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { ProjectTable } from "@/components/projects/ProjectTable";
import { Button } from "@/components/ui/button";
import type { Project } from "@/types/models";

export default function ProjectsPage() {
  const { addProject, editProject, deleteProject, setStatus } =
    useProjectsStore() as any;
  const { clients } = useClientsStore();

  const [modal, setModal] = useState<{
    type: "add" | "edit";
    project?: Project;
  } | null>(null);

    return (
        <>
            {/* ✅ Навигация сверху */}
            <AppNav />

            {/* === Контент страницы === */}
            <div className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                    <div className="text-xl font-semibold">📁 Проекты</div>
                    <Button onClick={() => setModal({ type: "add" })}>
                        ➕ Новый проект
                    </Button>
                </div>

                <ProjectTable
                    onDelete={deleteProject}
                    onEdit={(p) => setModal({ type: "edit", project: p })}
                />

                {modal && (
                    <div
                        className="fixed inset-0 bg-black/40 flex items-center justify-center"
                        onClick={() => setModal(null)}
                    >
                        <div
                            className="bg-white p-6 rounded shadow-md w-[420px]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {modal.type === "add" && (
                                <>
                                    <h3 className="text-lg font-semibold mb-3">Новый проект</h3>
                                    <ProjectForm
                                        onSubmit={(data: any) => {
                                            addProject(data);
                                            setModal(null);
                                        }}
                                    />
                                </>
                            )}

                            {modal.type === "edit" && modal.project && (
                                <>
                                    <h3 className="text-lg font-semibold mb-3">
                                        Редактировать проект
                                    </h3>
                                    <ProjectForm
                                        initial={modal.project as any}
                                        onSubmit={(data: any) => {
                                            editProject({ ...(modal.project as Project), ...data });
                                            setModal(null);
                                        }}
                                    />
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}