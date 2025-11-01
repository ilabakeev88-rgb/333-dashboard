"use client";

import { AppNav } from "@/components/layout/AppNav";
import { useState } from "react";
import { useClientsStore } from "@/Store/clientsStore";
import { Client } from "@/types/models";
import { ClientTable } from "@/components/clients/ClientTable";
import { ClientForm } from "@/components/clients/ClientForm";

export default function ClientsPage() {
  const { addClient, updateClient, deleteClient, setSearch } =
    useClientsStore();
  const [modal, setModal] = useState<{
    type: "add" | "edit" | "delete";
    client?: Client;
  } | null>(null);

    return (
        <>
            {/* ✅ Навигация (панель сверху, как на главной) */}
            <AppNav />

            <div className="p-6 space-y-4">
                <div className="flex justify-between items-center">
                    <input
                        placeholder="Поиск по имени или компании"
                        onChange={(e) => setSearch(e.target.value)}
                        className="border p-2 rounded w-1/2"
                    />
                    <button
                        onClick={() => setModal({ type: "add" })}
                        className="bg-blue-600 text-white px-4 py-2 rounded"
                    >
                        ➕ Добавить клиента
                    </button>
                </div>

                <ClientTable
                    onEdit={(c: any) => setModal({ type: "edit", client: c })}
                    onDelete={(c: any) => setModal({ type: "delete", client: c })}
                />

                {modal && (
                    <div
                        className="fixed inset-0 bg-black/40 flex items-center justify-center"
                        onClick={() => setModal(null)} // ← закрывает при клике на фон
                    >
                        <div
                            className="bg-white p-6 rounded shadow-md w-[400px]"
                            onClick={(e) => e.stopPropagation()} // ← не даёт клику по контенту закрыть окно
                        >
                            {modal.type === "add" && (
                                <>
                                    <h3 className="text-lg font-semibold mb-3">Новый клиент</h3>
                                    <ClientForm
                                        onSubmit={async (data) => {
                                            await addClient(data);
                                            setModal(null);
                                        }}
                                    />
                                </>
                            )}
                            {modal.type === "edit" && (
                                <>
                                    <h3 className="text-lg font-semibold mb-3">Редактировать</h3>
                                    <ClientForm
                                        initial={modal.client}
                                        onSubmit={async (data) => {
                                            await updateClient({ ...modal.client!, ...data });
                                            setModal(null);
                                        }}
                                    />
                                </>
                            )}
                            {modal.type === "delete" && (
                                <>
                                    <p className="mb-4">
                                        Удалить клиента <b>{modal.client?.name}</b>?
                                    </p>
                                    <div className="flex justify-end gap-2">
                                        <button
                                            onClick={() => setModal(null)}
                                            className="px-4 py-2 border rounded"
                                        >
                                            Отмена
                                        </button>
                                        <button
                                            onClick={async () => {
                                                await deleteClient(modal.client!.id);
                                                setModal(null);
                                            }}
                                            className="bg-red-600 text-white px-4 py-2 rounded"
                                        >
                                            Удалить
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}