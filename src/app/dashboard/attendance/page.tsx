'use client';
import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, updateDoc, doc, getDocs, setDoc } from 'firebase/firestore';
import { format, parseISO } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar,
    Search,
    Filter,
    MoreVertical,
    ShieldAlert,
    CheckCircle,
    Clock,
    XCircle,
    X
} from 'lucide-react';

export default function Attendance() {
    const [attendance, setAttendance] = useState<any[]>([]);
    const [employees, setEmployees] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [editModal, setEditModal] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        console.log(`[DEBUG] Fetching records for: ${selectedDate}`);
        // 1. Fetch Employees
        getDocs(collection(db, 'users')).then(snapshot => {
            setEmployees(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });

        // 2. Fetch Attendance for selected day
        const q = query(collection(db, 'attendance'), where('date', '==', selectedDate));
        const unsub = onSnapshot(q, (snapshot) => {
            setAttendance(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        });

        return () => unsub();
    }, [selectedDate]);

    const updateStatus = async (id: string, status: string) => {
        await updateDoc(doc(db, 'attendance', id), { status });
        setEditModal(null);
    };

    const initializeRecord = async (empId: string) => {
        const docId = `${empId}_${selectedDate}`;
        const emp = employees.find(e => e.id === empId);
        await setDoc(doc(db, 'attendance', docId), {
            user_id: empId,
            user_name: emp?.name || 'Unknown',
            date: selectedDate,
            status: 'absent',
            punch_in: null,
            punch_out: null,
            location: null
        });
    };

    const getEmpName = (id: string) => employees.find(e => e.id === id)?.name || 'Unknown Staff';

    const fullAttendanceList = employees.map(emp => {
        const record = attendance.find(a => a.user_id === emp.id);
        return {
            empId: emp.id,
            name: emp.name,
            record: record || null
        };
    });

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Header / Date Selector */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black font-syne tracking-tight text-zinc-900">Attendance Journals</h2>
                    <p className="text-sm text-zinc-400 font-medium mt-1">Manual overrides and historical record management.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-[var(--accent)] transition-colors" size={16} />
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="pl-12 pr-6 py-3 bg-white border border-zinc-200 rounded-2xl text-xs font-bold text-zinc-800 focus:outline-none focus:border-[var(--accent)]/30 transition-all shadow-sm shadow-zinc-200/20"
                        />
                    </div>
                </div>
            </div>

            {/* Attendance Table */}
            <div className="glass-card rounded-[40px] overflow-hidden bg-white shadow-xl shadow-zinc-200/40">
                <div className="p-8 border-b border-zinc-50 flex items-center justify-between">
                    <div>
                        <h3 className="text-xl font-bold font-syne capitalize">Records for {format(parseISO(selectedDate), 'dd MMMM yyyy')}</h3>
                        {attendance.length > 0 && <p className="text-[10px] text-[var(--accent)] font-black uppercase tracking-widest mt-1 animate-pulse">Syncing Active Logs</p>}
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="px-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl flex items-center gap-3 text-zinc-400 focus-within:border-[var(--accent)]/30 transition-all">
                            <Search size={14} />
                            <input type="text" placeholder="Filter personnel..." className="bg-transparent border-none outline-none text-[10px] font-bold uppercase tracking-widest w-32" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-zinc-50/50">
                                <th className="px-8 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-[2px]">Personnel Info</th>
                                <th className="px-8 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-[2px]">Entry Log</th>
                                <th className="px-8 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-[2px]">Exit Log</th>
                                <th className="px-8 py-4 text-center text-[10px] font-black text-zinc-400 uppercase tracking-[2px]">Verification Status</th>
                                <th className="px-8 py-4 text-right text-[10px] font-black text-zinc-400 uppercase tracking-[2px]">Admin Tasks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-8 py-20 text-center animate-pulse">
                                        <div className="text-zinc-300 font-black font-syne uppercase tracking-widest">Fetching Centralized Logs...</div>
                                    </td>
                                </tr>
                            ) : fullAttendanceList.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-8 py-32 text-center opacity-30">
                                        <div className="text-zinc-300 font-black font-syne uppercase tracking-[4px] text-3xl">NO MATCHES</div>
                                        <p className="text-xs text-zinc-400 font-medium mt-2">Zero active personnel matching your filter.</p>
                                    </td>
                                </tr>
                            ) : (
                                fullAttendanceList.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase())).map((item, i) => (
                                    <motion.tr
                                        key={item.empId}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: i * 0.05 }}
                                        className="hover:bg-zinc-50/50 transition-colors group"
                                    >
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4 text-sm font-bold">
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white transition-colors ${item.record ? 'bg-[var(--accent)]' : 'bg-zinc-200'}`}>
                                                    {item.name.substring(0, 1).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="text-zinc-800">{item.name}</div>
                                                    <div className="text-[9px] text-zinc-400 font-mono tracking-tight uppercase">USER_ID: {item.empId.substring(0, 8)}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2 text-xs font-bold text-zinc-600 font-mono">
                                                {item.record?.punch_in ? format(item.record.punch_in.toDate(), 'hh:mm:ss a') : '—'}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2 text-xs font-bold text-zinc-600 font-mono">
                                                {item.record?.punch_out ? format(item.record.punch_out.toDate(), 'hh:mm:ss a') : '—'}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-center">
                                            <span className={`badge ${!item.record ? 'opacity-30' : item.record.status === 'present' ? 'badge-present' : item.record.status === 'half' ? 'badge-half' : 'badge-absent'}`}>
                                                {!item.record ? '∅ Unknown' : item.record.status === 'present' ? '✓ Valid' : item.record.status === 'half' ? '⏱ Limited' : '✗ Invalid'}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            {item.record ? (
                                                <button
                                                    onClick={() => setEditModal(item.record)}
                                                    className="px-6 py-2.5 bg-zinc-950 text-white rounded-xl text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all hover:bg-[var(--accent)] hover:shadow-xl hover:shadow-[var(--accent)]/30 hover:-translate-y-0.5"
                                                >
                                                    Manual Override
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => initializeRecord(item.empId)}
                                                    className="px-6 py-2.5 bg-zinc-100 text-zinc-500 border border-zinc-200 rounded-xl text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all hover:bg-zinc-950 hover:text-white hover:border-zinc-950 hover:shadow-xl shadow-black/10 hover:-translate-y-0.5"
                                                >
                                                    Mark Missing
                                                </button>
                                            )}
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Override Modal */}
            <AnimatePresence>
                {editModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-zinc-950/80 backdrop-blur-md animate-in fade-in duration-300">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="w-full max-w-sm p-10 rounded-[48px] bg-white shadow-2xl relative border border-white/20"
                        >
                            <button
                                onClick={() => setEditModal(null)}
                                className="absolute top-8 right-8 w-12 h-12 rounded-full flex items-center justify-center text-zinc-300 hover:bg-zinc-50 transition-all border border-zinc-100"
                            >
                                <X size={20} />
                            </button>

                            <div className="text-center mb-10">
                                <div className="w-16 h-16 bg-zinc-950 text-white rounded-3xl flex items-center justify-center mx-auto mb-6 text-2xl animate-pulse">
                                    <ShieldAlert size={32} />
                                </div>
                                <h2 className="text-3xl font-black font-syne mb-2">Manual Override</h2>
                                <p className="text-xs text-zinc-400 font-medium px-4 leading-relaxed">Adjusting records for {getEmpName(editModal.user_id)} on {selectedDate}</p>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                {[
                                    { id: 'present', label: 'Valid Presence', icon: <CheckCircle size={16} />, color: 'var(--accent)' },
                                    { id: 'half', label: 'Limited Credit', icon: <Clock size={16} />, color: 'var(--accent3)' },
                                    { id: 'absent', label: 'Strike Record', icon: <XCircle size={16} />, color: 'var(--accent2)' },
                                ].map((s) => (
                                    <button
                                        key={s.id}
                                        onClick={() => updateStatus(editModal.id, s.id)}
                                        className={`flex items-center justify-between px-8 py-5 rounded-3xl text-[11px] font-black uppercase tracking-widest border transition-all duration-300 ${editModal.status === s.id ? 'bg-zinc-950 text-white border-zinc-950 shadow-2xl shadow-zinc-950/20' : 'bg-transparent text-zinc-400 border-zinc-100 hover:border-zinc-300 hover:bg-zinc-50'}`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-6 h-6 flex items-center justify-center rounded-lg" style={{ backgroundColor: editModal.status === s.id ? 'white' : 'transparent', color: editModal.status === s.id ? 'black' : s.color }}>
                                                {s.icon}
                                            </div>
                                            {s.label}
                                        </div>
                                        {editModal.status === s.id && <div className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />}
                                    </button>
                                ))}
                            </div>

                            <div className="mt-10 pt-8 border-t border-zinc-50 text-center">
                                <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest">Changes are logged to administrative audit trail</p>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
