"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Cpu, Coins, GraduationCap, Menu, X, BookOpen } from "lucide-react";

interface Category {
    id: string;
    name: string;
    slug: string;
    color: string;
    icon: string;
}

interface NavbarProps {
    categories: Category[];
}

export default function Navbar({ categories }: NavbarProps) {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    if (pathname?.startsWith("/admin")) {
        return null;
    }

    const getCategoryIcon = (iconName: string) => {
        switch (iconName) {
            case "Cpu":
                return <Cpu className="w-4 h-4" />;
            case "Coins":
                return <Coins className="w-4 h-4" />;
            case "GraduationCap":
                return <GraduationCap className="w-4 h-4" />;
            default:
                return <BookOpen className="w-4 h-4" />;
        }
    };

    return (
        <header className="sticky top-0 z-50 w-full glass border-b border-zinc-200 dark:border-zinc-700">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <div className="flex-shrink-0 flex items-center h-16">
                        <Link href="/" className="flex items-center gap-2">
                            <Image
                                src="/logo_light.png"
                                alt="Kernoly"
                                width={64}
                                height={64}
                                className="hidden dark:block h-full w-auto object-contain"
                            />
                            <Image
                                src="/logo.png"
                                alt="Kernoly"
                                width={64}
                                height={64}
                                className="dark:hidden block h-full w-auto object-contain"
                            />
                        </Link>
                    </div>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-6">
                        <Link
                            href="/"
                            className={`text-sm font-medium transition-colors ${pathname === "/" ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"}`}
                        >
                            Accueil
                        </Link>

                        {/* Categories - Direct Links */}
                        {categories.map((category) => (
                            <Link
                                key={category.id}
                                href={`/categories/${category.slug}`}
                                className="flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
                            >
                                {getCategoryIcon(category.icon)}
                                <span>{category.name}</span>
                            </Link>
                        ))}

                        <Link
                            href="/about"
                            className={`text-sm font-medium transition-colors ${pathname === "/about" ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"}`}
                        >
                            À propos
                        </Link>

                        <Link
                            href="/contact"
                            className={`text-sm font-medium transition-colors ${pathname === "/contact" ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"}`}
                        >
                            Contact
                        </Link>
                    </nav>

                    {/* Mobile menu button */}
                    <div className="flex md:hidden">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="inline-flex items-center justify-center p-2 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800 focus:outline-none transition-colors"
                            aria-label="Toggle menu"
                        >
                            {isOpen ? <X className="h-6 h-6" /> : <Menu className="h-6 h-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden animate-fade-in">
                    <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3 bg-white/95 dark:bg-zinc-900/95 border-b border-zinc-200 dark:border-zinc-800">
                        <Link
                            href="/"
                            onClick={() => setIsOpen(false)}
                            className="block px-3 py-2 rounded-md text-base font-medium text-zinc-700 hover:text-zinc-900 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-800"
                        >
                            Accueil
                        </Link>

                        {/* Categories Section on Mobile */}
                        <div className="py-2 border-t border-b border-zinc-100 dark:border-zinc-800 my-1">
                            <span className="block px-3 pb-1.5 text-xs font-semibold text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">
                                Catégories
                            </span>
                            <div className="space-y-1">
                                {categories.map((category) => (
                                    <Link
                                        key={category.id}
                                        href={`/categories/${category.slug}`}
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center gap-2.5 px-6 py-2 rounded-md text-base font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800"
                                    >
                                        {getCategoryIcon(category.icon)}
                                        <span>{category.name}</span>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <Link
                            href="/about"
                            onClick={() => setIsOpen(false)}
                            className="block px-3 py-2 rounded-md text-base font-medium text-zinc-700 hover:text-zinc-900 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-800"
                        >
                            À propos
                        </Link>

                        <Link
                            href="/contact"
                            onClick={() => setIsOpen(false)}
                            className="block px-3 py-2 rounded-md text-base font-medium text-zinc-700 hover:text-zinc-900 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-800"
                        >
                            Contact
                        </Link>
                        <hr className="my-2 border-zinc-200 dark:border-zinc-800" />
                    </div>
                </div>
            )}
        </header>
    );
}
