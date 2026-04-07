'use client';
import React from 'react';
import { usePathname } from 'next/navigation';
import { Bell, Search, Menu, Filter, Share2, Calendar } from 'lucide-react';

const Navbar = () => {
    const pathname = usePathname();
    const pageTitleMap: Record<string, string> = {
        '/dashboard': 'Daily Overview',
        '/dashboard/attendance': 'Attendance Log',
        '/dashboard/employees': 'Personnel Directory',
        '/dashboard/salary': 'Payroll Management',
        '/dashboard/history': 'Historical Activity',
        '/dashboard/settings': 'System Configuration',
        '/dashboard/general-settings': 'Account Settings',
    };

    const title = pageTitleMap[pathname] || 'Control Panel';
    const today = new Intl.DateTimeFormat('en-GB', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    }).format(new Date());

    return (
        <header className="h-[72px] px-8 border-b border-[var(--border)] bg-white flex items-center justify-between sticky top-0 z-20 shadow-sm shadow-black/5">
            <div className="flex items-center gap-6">
                <button className="lg:hidden p-2 hover:bg-zinc-100 rounded-lg text-zinc-400">
                    <Menu size={18} />
                </button>
                <div className="flex flex-col">
                    <h1 className="text-xl font-bold font-syne text-[var(--text)] tracking-tight">
                        {title} 👋
                    </h1>
                    <p className="text-[11px] text-[var(--muted)] font-medium">
                        {today}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-6">
                {/* Search Bar */}
                <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-zinc-50 border border-[var(--border)] rounded-xl text-zinc-400 focus-within:border-[var(--accent)]/30 focus-within:bg-white transition-all w-64 group/search">
                    <Search size={14} className="group-focus-within/search:text-[var(--accent)] transition-colors" />
                    <input
                        type="text"
                        placeholder="Search records..."
                        className="bg-transparent border-none outline-none text-xs font-medium w-full text-[var(--text)] placeholder:text-[var(--muted)]/50"
                    />
                </div>

                {/* Action Chips */}
                <div className="hidden lg:flex items-center gap-2">
                    <div className="px-3 py-1.5 bg-[var(--accent-light)] border border-[var(--accent)]/20 text-[var(--accent)] text-[11px] font-black uppercase tracking-widest rounded-lg flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
                        Live Hub
                    </div>
                    <button className="btn-secondary h-9 flex items-center px-3 text-[11px]">
                        <Share2 size={13} className="mr-1.5" />
                        Export
                    </button>
                    <button className="btn-primary h-9 flex items-center px-3 text-[11px]">
                        + Add Employee
                    </button>
                </div>

                {/* Notification Bell */}
                <button className="relative w-10 h-10 flex items-center justify-center hover:bg-zinc-50 rounded-xl text-zinc-400 transition-all border border-[var(--border)] group/bell">
                    <Bell size={18} className="group-hover/bell:text-[var(--accent)] transition-colors" />
                    <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-[var(--accent2)] rounded-full border-2 border-white shadow-xl shadow-[var(--accent2)]/50" />
                </button>
            </div>
        </header>
    );
};

export default Navbar;
