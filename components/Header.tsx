"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import Image from "next/image";

interface NavLink {
    name: string;
    href: string;
}

interface SearchSuggestion {
    id: number;
    media_type: "movie" | "tv" | string;
    poster_path: string | null;
    title?: string;
    name?: string;
    release_date?: string;
    first_air_date?: string;
}

export default function Header() {
    const pathname = usePathname();

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const navLinks: NavLink[] = [
        { name: "Home", href: "/" },
        { name: "Movies", href: "/movies" },
        { name: "TV Series", href: "/tv-series" },
    ];

    useEffect(() => {
        setIsMenuOpen(false);
        setIsSearchOpen(false);
        setSearchTerm("");
        setSuggestions([]);
    }, [pathname]);

    const fetchSuggestion = async (query: string) => {
        if (!query.trim()) {
            setSuggestions([]);
            return;
        }

        setIsLoading(true);

        try {
            const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;
            if (!apiKey) return;

            const res = await fetch(
                `https://api.themoviedb.org/3/search/multi?api_key=${apiKey}&query=${encodeURIComponent(
                    query
                )}`,
                { cache: "no-store" }
            );

            if (!res.ok) {
                setSuggestions([]);
                return;
            }

            const data = await res.json();

            const filtered =
                data.results
                    ?.filter(
                        (item: SearchSuggestion) =>
                            item.media_type === "movie" || item.media_type === "tv"
                    )
                    .slice(0, 5) || [];

            setSuggestions(filtered);
        } catch {
            setSuggestions([]);
        } finally {
            setIsLoading(false);
        }
    };

    const buildDetailsHref = (item: SearchSuggestion) => {
        const mediaType =
            item.media_type === "movie" || item.media_type === "tv"
                ? item.media_type
                : "movie";

        return `/details?id=${item.id}&media_type=${mediaType}`;
    };

    const onSubmitSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchTerm.trim()) return;

        setIsSearchOpen(true);
        await fetchSuggestion(searchTerm);
    };

    return (
        <motion.header
            className="absolute top-0 left-0 z-50 w-full bg-transparent px-4 py-2 text-white md:px-10 xl:px-36"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                {/* LOGO */}
                <div className="flex w-full items-center justify-between md:w-auto">
                    <Link href="/" className="flex flex-col items-center">
            <span className="text-2xl font-bold text-yellow-400 lg:text-3xl">
              Rise of Coding
            </span>
                        <span className="text-xs text-white lg:text-base">
              Movies and TV Series
            </span>
                    </Link>

                    <motion.button
                        className="md:hidden"
                        onClick={() => setIsMenuOpen((v) => !v)}
                        whileTap={{ scale: 0.9 }}
                    >
                        {isMenuOpen ? <X /> : <Menu />}
                    </motion.button>
                </div>

                {/* DESKTOP SEARCH */}
                <form
                    onSubmit={onSubmitSearch}
                    className="relative hidden w-full md:block md:w-1/3"
                >
                    <input
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Quick Search..."
                        className="w-full rounded-xl border border-gray-500 bg-white px-4 py-2 text-sm text-gray-500 focus:outline-none focus:border-white"
                    />

                    <button className="absolute right-3 top-1/2 -translate-y-1/2">
                        {isLoading ? (
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-yellow-400 border-t-transparent" />
                        ) : (
                            <Search className="h-5 w-5 text-gray-500" />
                        )}
                    </button>

                    <AnimatePresence>
                        {isSearchOpen && (
                            <motion.div
                                className="absolute top-full mt-1 w-full rounded-lg border border-gray-500 bg-[#18181b]"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                            >
                                {suggestions.length ? (
                                    suggestions.map((item) => (
                                        <Link
                                            key={item.id}
                                            href={buildDetailsHref(item)}
                                            className="flex gap-2 p-2 hover:bg-[#252525]"
                                        >
                                            <Image
                                                src={
                                                    item.poster_path
                                                        ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                                                        : "/default_poster.jpg"
                                                }
                                                alt="poster"
                                                width={32}
                                                height={48}
                                                className="rounded"
                                            />
                                            <div>
                                                <p className="text-sm">
                                                    {item.title || item.name}
                                                </p>
                                                <p className="text-xs text-gray-400">
                                                    {(item.release_date ||
                                                        item.first_air_date ||
                                                        "").slice(0, 4)}
                                                </p>
                                            </div>
                                        </Link>
                                    ))
                                ) : (
                                    <p className="p-2 text-center text-sm text-gray-400">
                                        No results
                                    </p>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </form>

                {/* DESKTOP NAV */}
                <nav className="hidden gap-6 md:flex">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`relative ${
                                pathname === link.href ? "text-white" : "hover:text-white/80"
                            }`}
                        >
                            {link.name}
                            {pathname === link.href && (
                                <motion.span
                                    layoutId="underline"
                                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-yellow-400"
                                />
                            )}
                        </Link>
                    ))}
                </nav>
            </div>

            {/* MOBILE MENU */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        className="md:hidden mt-4 rounded-xl bg-[rgba(24,24,27,0.8)] p-4"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                    >
                        <form onSubmit={onSubmitSearch} className="relative mb-4">
                            <input
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Quick Search..."
                                className="w-full rounded-xl bg-white px-4 py-2 text-gray-500"
                            />
                        </form>

                        <nav className="flex flex-col gap-2">
                            {navLinks.map((link) => (
                                <Link key={link.href} href={link.href}>
                                    {link.name}
                                </Link>
                            ))}
                        </nav>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    );
}
