// import { create } from "zustand";
// import { persist } from "zustand/middleware";
// import { api } from "@/lib/api";
// import { Client } from "@/types/models";
//
// interface ClientsState {
//   clients: Client[];
//   loading: boolean;
//   search: string;
//   fetchClients: () => Promise<void>;
//   addClient: (client: Omit<Client, "id" | "createdAt">) => Promise<void>;
//   updateClient: (client: Client) => Promise<void>;
//   deleteClient: (id: string) => Promise<void>;
//   setSearch: (q: string) => void;
// }
//
// export const useClientsStore = create<ClientsState>()(
//   persist(
//     (set, get) => ({
//       clients: [],
//       loading: false,
//       search: "",
//       fetchClients: async () => {
//         const clients = get().clients;
//         set({ clients, loading: false });
//       },
//       addClient: async (client) => {
//         const newClient = {
//           ...client,
//           id: crypto.randomUUID(),
//           createdAt: new Date().toISOString(),
//         };
//         set({ clients: [...get().clients, newClient] });
//       },
//       updateClient: async (client) => {
//         set({
//           clients: get().clients.map((c) => (c.id === client.id ? client : c)),
//         });
//       },
//       deleteClient: async (id) => {
//         set({ clients: get().clients.filter((c) => c.id !== id) });
//       },
//       setSearch: (q) => set({ search: q }),
//     }),
//     {
//       name: "clients-storage", // ключ в localStorage
//     },
//   ),
// );
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Client } from "@/types/models";
import * as storage from "@/lib/storage"; // ✅ надёжный импорт всего модуля

interface ClientsState {
  clients: Client[];
  loading: boolean;
  search: string;
  fetchClients: () => Promise<void>;
  addClient: (client: Omit<Client, "id" | "createdAt">) => Promise<void>;
  updateClient: (client: Client) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  setSearch: (q: string) => void;
}

// ✅ фолбэк-ключ на случай, если вдруг STORAGE_KEYS не подхватился
const CLIENTS_KEY =
  (storage as any)?.STORAGE_KEYS?.CLIENTS ?? ("crm_clients" as const);

export const useClientsStore = create<ClientsState>()(
  persist(
    (set, get) => ({
      clients: [],
      loading: false,
      search: "",

      fetchClients: async () => {
        const data = storage.getData<Client>(CLIENTS_KEY);
        set({ clients: data, loading: false });
      },

      addClient: async (client) => {
        const newClient: Client = {
          ...client,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        const updated = [...get().clients, newClient];
        set({ clients: updated });
      },

      updateClient: async (client) => {
        const updated = get().clients.map((c) =>
          c.id === client.id ? client : c,
        );
        set({ clients: updated });
      },

      deleteClient: async (id) => {
        const filtered = get().clients.filter((c) => c.id !== id);
        set({ clients: filtered });
      },

      setSearch: (q) => set({ search: q }),
    }),
    {
      name: CLIENTS_KEY, // ✅ используем один и тот же ключ
      storage:
        typeof window !== "undefined"
          ? createJSONStorage(() => window.localStorage)
          : undefined,
    },
  ),
);
