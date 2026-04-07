'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Clock, Users, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface MetricProps {
    label: string;
    value: number;
    icon: React.ReactNode;
    color: string;
    bgLight: string;
    change: string;
    trend: 'up' | 'down' | 'neutral';
    index: number;
}

const MetricCard = ({ label, value, icon, color, bgLight, change, trend, index }: MetricProps) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        className="bg-white border border-[var(--border)] p-6 rounded-[24px] relative overflow-hidden group hover:shadow-xl hover:shadow-black/5 transition-all duration-300 transform-gpu"
    >
        {/* Decorative Background Blob */}
        <div
            className="absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-500 blur-2xl"
            style={{ backgroundColor: color }}
        />

        <div className="flex justify-between items-start relative z-10">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl bg-white border border-zinc-50 shadow-sm group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500" style={{ color }}>
                {icon}
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-zinc-50 border border-zinc-100 text-[9px] font-black tracking-widest text-[var(--muted2)] uppercase">Real-Time</div>
        </div>

        <div className="mt-5 relative z-10">
            <div className="text-4xl font-black font-syne tracking-tight mb-1" style={{ color }}>
                {value}
            </div>
            <div className="text-xs font-bold text-[var(--muted)] uppercase tracking-widest font-syne">
                {label}
            </div>
        </div>

        <div className="mt-4 flex items-center gap-1.5 relative z-10">
            {trend === 'up' && <ArrowUpRight size={14} className="text-[var(--accent)]" />}
            {trend === 'down' && <ArrowDownRight size={14} className="text-[var(--accent2)]" />}
            <span className="text-[10px] font-bold text-[var(--muted2)] uppercase tracking-wider">{change}</span>
        </div>
    </motion.div>
);

const DashboardCards = ({ stats }: { stats: any }) => {
    const cards = [
        {
            label: 'Regular Presence',
            value: stats.present,
            icon: <CheckCircle2 size={18} />,
            color: 'var(--accent)',
            bgLight: 'var(--accent-light)',
            change: '+4% trend increase',
            trend: 'up'
        },
        {
            label: 'Partial Presence',
            value: stats.half,
            icon: <Clock size={18} />,
            color: 'var(--accent3)',
            bgLight: 'var(--accent3-light)',
            change: 'Steady performance',
            trend: 'neutral'
        },
        {
            label: 'Absence Rate',
            value: stats.absent,
            icon: <XCircle size={18} />,
            color: 'var(--accent2)',
            bgLight: 'var(--accent2-light)',
            change: '-2% reduction',
            trend: 'down'
        },
        {
            label: 'Active Corps',
            value: stats.total,
            icon: <Users size={18} />,
            color: 'var(--accent4)',
            bgLight: 'var(--accent4-light)',
            change: 'Total system users',
            trend: 'neutral'
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {cards.map((card, i) => (
                <MetricCard key={i} {...card as any} index={i} />
            ))}
        </div>
    );
};

export default DashboardCards;
