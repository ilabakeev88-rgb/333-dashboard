import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ThemeState {
    theme: "light" | "dark";
    toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
    persist(
        (set, get) => ({
            theme:
                typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches
                    ? "dark"
                    : "light",

            toggleTheme: () => {
                const newTheme = get().theme === "light" ? "dark" : "light";
                set({ theme: newTheme });

                // ✅ обновляем HTML класс
                if (typeof document !== "undefined") {
                    document.documentElement.classList.toggle("dark", newTheme === "dark");
                }
            },
        }),
        {
            name: "ui-theme",
        }
    )
);