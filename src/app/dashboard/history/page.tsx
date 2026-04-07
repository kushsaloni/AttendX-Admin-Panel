'use client';
import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Calendar, Search } from 'lucide-react';
import { format } from 'date-fns';

export default function HistoryPage() {
    const [attendance, setAttendance] = useState<any[]>([]);
    const [filterDate, setFilterDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const q = query(collection(db, 'attendance'), orderBy('date', 'desc'));
        const unsub = onSnapshot(q, (snap) => {
            setAttendance(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        });
        return () => unsub();
    }, []);

    const filtered = attendance.filter(a => {
        const matchName = (a.user_name || '').toLowerCase().includes(searchTerm.toLowerCase());
        const matchDate = filterDate ? a.date === filterDate : true;
        return matchName && matchDate;
    });

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div>
                <h2 className="text-3xl font-black font-syne tracking-tight text-zinc-900">History Log</h2>
                <p className="text-sm text-zinc-400 font-medium mt-1">Review organizational punch logs filtered by specific dates and names.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-4 p-4 bg-white rounded-3xl border border-zinc-100 shadow-xl shadow-zinc-200/20">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search employee name..."
                        className="w-full pl-11 pr-4 py-3 bg-zinc-50 border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-[var(--accent)]"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="md:w-64 relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input
                        type="date"
                        className="w-full pl-11 pr-4 py-3 bg-zinc-50 border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-[var(--accent)]"
                        value={filterDate}
                        onChange={e => setFilterDate(e.target.value)}
                    />
                </div>
            </div>

            <div className="bg-white rounded-[32px] border border-zinc-100 p-2 shadow-xl shadow-zinc-200/20">
                <div className="w-full overflow-x-auto custom-scrollbar">
                    {loading ? (
                        <div className="h-48 flex items-center justify-center">
                            <div className="w-8 h-8 rounded-full border-4 border-[var(--accent)]/30 border-t-[var(--accent)] animate-spin"></div>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="h-48 flex items-center justify-center text-zinc-400 font-syne font-semibold">No records found for criteria.</div>
                    ) : (
                        <table className="w-full text-left border-collapse min-w-[700px]">
                            <thead>
                                <tr className="border-b border-zinc-50">
                                    <th className="py-5 px-6 font-syne font-bold text-xs uppercase tracking-[2px] text-zinc-400">Date</th>
                                    <th className="py-5 px-6 font-syne font-bold text-xs uppercase tracking-[2px] text-zinc-400">Employee</th>
                                    <th className="py-5 px-6 font-syne font-bold text-xs uppercase tracking-[2px] text-zinc-400">Status</th>
                                    <th className="py-5 px-6 font-syne font-bold text-xs uppercase tracking-[2px] text-zinc-400 text-right">Timestamps</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm font-medium divide-y divide-zinc-50">
                                {filtered.map((r, i) => (
                                    <tr key={i} className="hover:bg-zinc-50/50 transition-colors">
                                        <td className="py-4 px-6 text-zinc-600">{r.date}</td>
                                        <td className="py-4 px-6 text-zinc-900 font-bold">{r.user_name || 'N/A'}</td>
                                        <td className="py-4 px-6">
                                            {r.status === 'present' ? <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">Present</span> :
                                                r.status === 'half' ? <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">Half</span> :
                                                    <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">Absent</span>}
                                        </td>
                                        <td className="py-4 px-6 text-right text-zinc-500 font-mono text-[11px]">
                                            IN: {r.punch_in ? new Date(r.punch_in.seconds * 1000).toLocaleTimeString() : '--:--'}<br />
                                            OUT: {r.punch_out ? new Date(r.punch_out.seconds * 1000).toLocaleTimeString() : '--:--'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
