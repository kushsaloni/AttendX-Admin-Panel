'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    UserCheck,
    Users,
    Banknote,
    History,
    MapPin,
    Settings,
    Share2,
    Clock,
    Bell,
    CalendarDays
} from 'lucide-react';

const Sidebar = () => {
    const pathname = usePathname();

    const menuItems = [
        { label: 'Main', type: 'header', path: '' },
        { label: 'Dashboard', icon: <LayoutDashboard size={18} />, path: '/dashboard' },
        { label: 'Attendance', icon: <UserCheck size={18} />, path: '/dashboard/attendance', badge: 3 },
        { label: 'Employees', icon: <Users size={18} />, path: '/dashboard/employees' },
        { label: 'Tasks & Notices', icon: <Bell size={18} />, path: '/dashboard/tasks' },
        { label: 'Holidays', icon: <CalendarDays size={18} />, path: '/dashboard/holidays' },
        { label: 'Reports', type: 'header', path: '' },
        { label: 'Salary', icon: <Banknote size={18} />, path: '/dashboard/salary' },
        { label: 'History', icon: <History size={18} />, path: '/dashboard/history' },
        { label: 'Export', icon: <Share2 size={18} />, path: '/dashboard/export' },
        { label: 'Settings', type: 'header', path: '' },
        { label: 'Office Location', icon: <MapPin size={18} />, path: '/dashboard/settings' },
        { label: 'Settings', icon: <Settings size={18} />, path: '/dashboard/general-settings' },
    ];

    return (
        <div className="w-64 bg-[var(--sidebar)] h-full flex flex-col shrink-0">
            {/* Logo Area */}
            <div className="p-7 border-b border-white/5 flex items-center gap-3">
                <div className="w-9 h-9 bg-[var(--accent)] rounded-xl flex items-center justify-center text-lg shadow-lg shadow-[var(--accent)]/10">
                    <Clock size={20} className="text-white fill-white/20" />
                </div>
                <div>
                    <div className="font-syne font-black text-white text-[15px] tracking-tight leading-none mb-0.5">Macky's Employee</div>
                    <div className="bg-[var(--accent)]/10 text-[var(--accent)] text-[8px] px-1.5 py-0.5 rounded font-black uppercase tracking-widest inline-block">ADMIN</div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto custom-scrollbar">
                {menuItems.map((item, idx) => {
                    if (item.type === 'header') {
                        return (
                            <div key={idx} className="text-[10px] text-zinc-600 font-bold uppercase tracking-[2px] px-4 mt-6 mb-2">
                                {item.label}
                            </div>
                        );
                    }

                    const isActive = pathname === item.path;

                    return (
                        <Link key={idx} href={item.path}>
                            <div className={`sidebar-link ${isActive ? 'sidebar-link-active' : 'text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-white'}`}>
                                <span className={`${isActive ? 'text-[var(--accent)]' : 'text-zinc-500'}`}>{item.icon}</span>
                                <span className="flex-1">{item.label}</span>
                                {item.badge && (
                                    <span className="bg-[var(--accent)] text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-lg shadow-[var(--accent)]/30">
                                        {item.badge}
                                    </span>
                                )}
                            </div>
                        </Link>
                    );
                })}
            </nav>

            {/* Admin Profile */}
            <div className="p-4 border-t border-white/5 bg-white/[0.02]">
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 cursor-pointer hover:bg-white/10 transition-all">
                    <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center text-[11px] font-black font-syne text-white uppercase shadow-lg shadow-[var(--accent)]/30">AD</div>
                    <div className="flex-1 min-w-0">
                        <div className="text-white text-sm font-bold truncate font-syne">Super Admin</div>
                        <div className="text-[10px] text-zinc-500 font-medium">Administrator</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
