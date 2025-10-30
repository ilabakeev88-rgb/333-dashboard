"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AppNav() {
    const pathname = usePathname();

    const links = [
        { href: "/dashboard", label: "🏠 Главная" },
        { href: "/clients", label: "👥 Клиенты" },
        { href: "/projects", label: "📁 Проекты" },
        { href: "/tasks", label: "✅ Задачи" },
    ];

    return (
        <nav className="w-full bg-white border-b shadow-sm sticky top-0 z-50">
            <div className="max-w-6xl mx-auto px-4 py-2 flex gap-3 justify-center md:justify-start">
                {links.map((link) => {
                    const isActive = pathname === link.href;
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                                isActive
                                    ? "bg-blue-600 text-white"
                                    : "text-gray-700 hover:bg-gray-100"
                            }`}
                        >
                            {link.label}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}