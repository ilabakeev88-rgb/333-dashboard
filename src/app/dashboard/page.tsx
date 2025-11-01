"use client";

import { AppNav } from "@/components/layout/AppNav";
import { useTasksStore } from "@/Store/tasksStore";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import {useProjectsStore} from "@/Store/projectsStore";

export default function DashboardPage() {
    const [stats, setStats] = useState<any>(null);
    const [clients, setClients] = useState<any[]>([]);
    const [projects, setProjects] = useState<any[]>([]);
    const [loadingClients, setLoadingClients] = useState(true);
    const [loadingProjects, setLoadingProjects] = useState(true);

    // === загрузка клиентов + аналитики ===
    useEffect(() => {
        const unsubTasks = useTasksStore.subscribe(() => {
            api.analytics.getStats().then(setStats);
            api.projects.getWithRelations().then(setProjects);
        });

        const unsubProjects = useProjectsStore.subscribe(() => {
            api.analytics.getStats().then(setStats);
            api.projects.getWithRelations().then(setProjects);
        });

        return () => {
            unsubTasks();
            unsubProjects();
        };
    }, []);

    useEffect(() => {
        api.clients.getWithRelations().then((data) => {
            setClients(data);
            setLoadingClients(false);
        });

        api.projects.getWithRelations().then((data) => {
            setProjects(data);
            setLoadingProjects(false);
        });

        api.analytics.getStats().then(setStats);
    }, []);

    // === загрузка проектов (с клиентами и задачами) ===
    useEffect(() => {
        api.projects.getWithRelations().then((data) => {
            setProjects(data);
            setLoadingProjects(false);
        });
    }, []);

    if (!stats) return <div className="p-6">Загрузка...</div>;

    const completedProjectsText = `${
        projects.filter((p) => p.status === "completed").length
    } / ${projects.length} выполнено`;

    return (
        <>
            {/* ✅ Добавляем навигацию сверху */}
            <AppNav />

            {/* Весь основной контент ниже */}
            <div className="p-6 space-y-8">
                <h1 className="text-2xl font-semibold">🏠 Главная страница</h1>

                {/* KPI-блок */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white border rounded p-4 text-center shadow-sm">
                        <h3 className="text-gray-500 text-sm">Клиенты</h3>
                        <p className="text-2xl font-semibold">{stats.totalClients}</p>
                    </div>

                    <div className="bg-white border rounded p-4 text-center shadow-sm">
                        <h3 className="text-gray-500 text-sm">Проекты</h3>
                        <p className="text-2xl font-semibold">{stats.totalProjects}</p>
                    </div>

                    <div className="bg-white border rounded p-4 text-center shadow-sm">
                        <h3 className="text-gray-500 text-sm">Задачи</h3>
                        <p className="text-2xl font-semibold">{stats.totalTasks}</p>
                    </div>

                    <div className="bg-white border rounded p-4 text-center shadow-sm">
                        <h3 className="text-gray-500 text-sm">Завершено</h3>
                        <p className="text-2xl font-semibold">{completedProjectsText}</p>
                    </div>
                </div>

                {/* 👥 Клиенты и их проекты */}
                <section className="mt-8 space-y-3">
                    <h2 className="text-xl font-semibold">👥 Клиенты и их проекты</h2>

                    {loadingClients ? (
                        <p>Загрузка списка клиентов...</p>
                    ) : clients.length === 0 ? (
                        <p className="text-gray-500">Пока нет клиентов</p>
                    ) : (
                        clients.map((client) => (
                            <details
                                key={client.id}
                                className="bg-white border rounded p-4 shadow-sm"
                            >
                                <summary className="cursor-pointer font-semibold">
                                    👤 {client.name} — {client.company}
                                </summary>

                                <div className="mt-2 text-sm text-gray-600">
                                    <p>📧 {client.email}</p>
                                    <p>📞 {client.phone}</p>
                                </div>

                                <div className="mt-4">
                                    <h3 className="font-semibold">📁 Проекты:</h3>
                                    {client.projects.length ? (
                                        <ul className="ml-4 list-disc">
                                            {client.projects.map((p :any) => (
                                                <li key={p.id}>
                                                    {p.name} —{" "}
                                                    <span className="text-gray-500">{p.status}</span>
                                                    {p.tasks.length ? (
                                                        <ul className="ml-6 list-disc text-gray-700">
                                                            {p.tasks.map((t :any) => (
                                                                <li key={t.id}>
                                                                    📝 {t.title} — {t.status}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    ) : (
                                                        <p className="ml-6 text-gray-400">Нет задач</p>
                                                    )}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-gray-400 text-sm">Нет проектов</p>
                                    )}
                                </div>
                            </details>
                        ))
                    )}
                </section>

                {/* 📁 Проекты и их задачи */}
                <section className="mt-10 space-y-3">
                    <h2 className="text-xl font-semibold">📁 Проекты и их задачи</h2>

                    {loadingProjects ? (
                        <p>Загрузка списка проектов...</p>
                    ) : projects.length === 0 ? (
                        <p className="text-gray-500">Пока нет проектов</p>
                    ) : (
                        projects.map((p) => (
                            <details
                                key={p.id}
                                className="bg-white border rounded p-4 shadow-sm"
                            >
                                <summary className="cursor-pointer font-semibold">
                                    {p.name} — <span className="text-gray-500">{p.status}</span>
                                </summary>

                                <div className="mt-2 text-sm text-gray-600 space-y-1">
                                    <p>👤 Клиент: {p.client?.name || "—"}</p>
                                    {p.deadline && (
                                        <p>
                                            📅 Дедлайн:{" "}
                                            <span
                                                className={
                                                    new Date(p.deadline) < new Date()
                                                        ? "text-red-500 font-medium"
                                                        : "text-green-600"
                                                }
                                            >
                        {new Date(p.deadline).toLocaleDateString()}
                      </span>
                                        </p>
                                    )}
                                </div>

                                <div className="mt-4">
                                    <h3 className="font-semibold">🧠 Задачи проекта:</h3>
                                    {p.tasks?.length ? (
                                        <ul className="ml-4 list-disc">
                                            {p.tasks.map((t: any) => (
                                                <li key={t.id}>
                                                    {t.title} —{" "}
                                                    <span className="text-gray-500">{t.status}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-gray-400 text-sm">Нет задач</p>
                                    )}
                                </div>
                            </details>
                        ))
                    )}
                </section>
            </div>
        </>
    );
}