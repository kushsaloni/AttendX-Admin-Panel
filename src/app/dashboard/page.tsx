'use client';
import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, where, orderBy, limit } from 'firebase/firestore';
import DashboardCards from '@/components/DashboardCards';
import AttendanceTable from '@/components/AttendanceTable';
import { motion } from 'framer-motion';

export default function Dashboard() {
    const [stats, setStats] = useState({ present: 0, half: 0, absent: 0, total: 0 });
    const [attendance, setAttendance] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const today = new Date().toISOString().split('T')[0];

        // Real-time listener for today's attendance feed
        const qSorted = query(
            collection(db, 'attendance'),
            where('date', '==', today),
            orderBy('punch_in', 'desc'),
            limit(15)
        );

        const qSimple = query(
            collection(db, 'attendance'),
            where('date', '==', today)
        );

        let unsub = onSnapshot(qSorted, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setAttendance(data);
            setLoading(false);
        }, (error) => {
            if (error.code === 'failed-precondition') {
                console.warn("Index missing, falling back to simple query.");
                // Fallback to simple query without orderBy
                unsub = onSnapshot(qSimple, (snapshot) => {
                    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                    setAttendance(data);
                    setLoading(false);
                });
            }
        });

        // Calculate live session stats (separate listener for reliability)
        const unsubStats = onSnapshot(qSimple, (snapshot) => {
            const s = { present: 0, half: 0, absent: 0, total: 0 };
            snapshot.docs.forEach((doc: any) => {
                const record = doc.data();
                const status = record.status?.toLowerCase();
                if (status === 'present') s.present++;
                else if (status === 'half' || status === 'half-day') s.half++;
                else if (status === 'absent') s.absent++;
            });
            setStats(prev => ({ ...prev, ...s }));
        });

        // Real-time listener for total employee body
        const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
            setStats(prev => ({ ...prev, total: snap.size }));
        });

        return () => {
            if (unsub) unsub();
            unsubStats && unsubStats();
            unsubUsers();
        };
    }, []);

    return (
        <div className="space-y-8 animate-in h-full flex flex-col">
            {/* Top Metrics Row */}
            <DashboardCards stats={stats} />

            {/* Main Feed Container */}
            <div className="flex-1 min-h-[500px]">
                <AttendanceTable data={attendance} loading={loading} />
            </div>

            {/* Quick Status Bar */}
            <footer className="footer-status h-12 flex items-center justify-between px-8 bg-zinc-950 text-white rounded-3xl border border-white/5 shadow-2xl overflow-hidden relative group">
                <div className="flex items-center gap-6 relative z-10">
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-ping" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">System Uplink Active</span>
                    </div>
                    <div className="h-4 w-px bg-white/10" />
                    <div className="flex items-center gap-4 text-[10px] font-bold text-zinc-400">
                        <span>LATEST SYNC: {new Date().toLocaleTimeString()}</span>
                    </div>
                </div>
                <div className="flex items-center gap-2 relative z-10">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[var(--accent)] ml-2">Real-Time Data Streaming</span>
                </div>
                {/* Decoration */}
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-[var(--accent)]/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-all duration-1000" />
            </footer>
        </div>
    );
}
