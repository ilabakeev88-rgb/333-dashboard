"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/Store/themeStore";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
    const { theme, toggleTheme } = useThemeStore();

    // ✅ при монтировании применяем сохранённую тему
    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark");
    }, [theme]);

    return (
        <button
            onClick={toggleTheme}
            className="p-2 border rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition"
            title="Сменить тему"
        >
            {theme === "dark" ? (
                <Sun className="w-5 h-5 text-yellow-400" />
            ) : (
                <Moon className="w-5 h-5 text-gray-800" />
            )}
        </button>
    );
}