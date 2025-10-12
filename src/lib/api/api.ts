// import { getData, setData, STORAGE_KEYS } from "@/lib/storage";
// import { Client } from "@/types/models";
//
// function simulateDelay<T>(data: T, delay = 400): Promise<T> {
//   return new Promise((resolve) => setTimeout(() => resolve(data), delay));
// }
//
// export const api = {
//   // ...
//   async getClients(): Promise<Client[]> {
//     return simulateDelay(getData<Client>(STORAGE_KEYS.CLIENTS));
//   },
//
//   async addClient(client: Omit<Client, "id" | "createdAt">): Promise<Client> {
//     const clients = getData<Client>(STORAGE_KEYS.CLIENTS);
//     const newClient = {
//       ...client,
//       id: crypto.randomUUID(),
//       createdAt: new Date().toISOString(),
//     };
//     const updated = [...clients, newClient];
//     setData(STORAGE_KEYS.CLIENTS, updated);
//     return simulateDelay(newClient);
//   },
//
//   async updateClient(updatedClient: Client): Promise<Client> {
//     const clients = getData<Client>(STORAGE_KEYS.CLIENTS);
//     const updated = clients.map((c) =>
//       c.id === updatedClient.id ? updatedClient : c,
//     );
//     setData(STORAGE_KEYS.CLIENTS, updated);
//     return simulateDelay(updatedClient);
//   },
//
//   async deleteClient(id: string): Promise<void> {
//     const clients = getData<Client>(STORAGE_KEYS.CLIENTS);
//     setData(
//       STORAGE_KEYS.CLIENTS,
//       clients.filter((c) => c.id !== id),
//     );
//     return simulateDelay(undefined);
//   },
// };
