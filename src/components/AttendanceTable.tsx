'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MoreVertical, Filter, History, Clock, MapPin, CheckCircle2, XCircle, Edit3, X, Save, ShieldAlert, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

const AttendanceTable = ({ data, loading }: { data: any[], loading: boolean }) => {
    const [editingRecord, setEditingRecord] = useState<any>(null);
    const [isUpdating, setIsUpdating] = useState(false);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingRecord) return;
        setIsUpdating(true);
        try {
            const ref = doc(db, 'attendance', editingRecord.id);
            await updateDoc(ref, {
                status: editingRecord.status,
            });
            setEditingRecord(null);
        } catch (err) {
            console.error("Update failed:", err);
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="glass-card bg-white overflow-hidden flex flex-col h-full border-[var(--border)]">
            {/* Table Header */}
            <div className="p-8 border-b border-zinc-50 flex items-center justify-between bg-white/50 backdrop-blur-md">
                <div>
                    <h3 className="text-xl font-black font-syne text-[var(--text)] tracking-tight">Today's Attendance Live Feed</h3>
                    <p className="text-[11px] text-[var(--muted)] font-medium uppercase tracking-[2px] mt-1">Real-time status tracking</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="btn-secondary h-10 flex items-center px-4 text-xs">
                        <Filter size={14} className="mr-2" />
                        Filter Feed
                    </button>
                    <button className="btn-secondary h-10 flex items-center px-4 text-xs font-syne">
                        <History size={14} className="mr-2" />
                        View Full Logs
                    </button>
                </div>
            </div>

            {/* Table Content */}
            <div className="overflow-x-auto flex-1 custom-scrollbar">
                <table className="w-full text-left border-collapse min-w-[800px]">
                    <thead>
                        <tr className="bg-zinc-50/50">
                            <th className="px-8 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-[2px]">Employee Details</th>
                            <th className="px-8 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-[2px]">Punch Arrival</th>
                            <th className="px-8 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-[2px]">Punch Departure</th>
                            <th className="px-8 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-[2px]">Current Status</th>
                            <th className="px-8 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-[2px]">Location</th>
                            <th className="px-8 py-5"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-50">
                        <AnimatePresence mode="popLayout">
                            {loading ? (
                                <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    <td colSpan={6} className="px-8 py-32 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-12 h-12 border-4 border-[var(--accent)]/10 border-t-[var(--accent)] rounded-full animate-spin" />
                                            <p className="text-[var(--muted2)] font-syne font-black tracking-widest text-xs uppercase animate-pulse">Establishing Live Sync...</p>
                                        </div>
                                    </td>
                                </motion.tr>
                            ) : data.length === 0 ? (
                                <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    <td colSpan={6} className="px-8 py-32 text-center">
                                        <div className="flex flex-col items-center gap-2 opacity-30 grayscale saturate-0">
                                            <Clock size={48} className="text-zinc-300 mb-4" />
                                            <p className="text-zinc-600 font-syne font-black tracking-widest text-sm uppercase">Empty Roster Status</p>
                                            <p className="text-xs text-zinc-400 font-medium lowercase">No activity recorded for today yet.</p>
                                        </div>
                                    </td>
                                </motion.tr>
                            ) : (
                                data.map((record, i) => (
                                    <motion.tr
                                        key={record.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        className="group hover:bg-zinc-50/50 transition-colors"
                                    >
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-11 h-11 rounded-2xl bg-zinc-950 flex items-center justify-center font-black text-white text-[11px] group-hover:bg-[var(--accent)] transition-all transform group-hover:rotate-6 shadow-xl shadow-black/5 group-hover:shadow-[var(--accent)]/20">
                                                    {record.user_name?.substring(0, 2).toUpperCase() || 'EM'}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-zinc-900 font-syne text-sm leading-tight">{record.user_name || 'Anonymous User'}</div>
                                                    <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mt-0.5">ID: {record.user_id?.substring(0, 8)}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2 text-xs font-black text-zinc-700 font-mono tracking-tighter">
                                                <Clock size={12} className="text-[var(--accent)]" />
                                                {record.punch_in ? format(record.punch_in.toDate(), 'hh:mm:ss a') : '—'}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2 text-xs font-black text-zinc-500 font-mono tracking-tighter">
                                                <Clock size={12} />
                                                {record.punch_out ? format(record.punch_out.toDate(), 'hh:mm:ss a') : '—'}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-xs text-left">
                                            <span className={`badge ${record.status === 'present' ? 'badge-present' : record.status === 'half' ? 'badge-half' : 'badge-absent'}`}>
                                                {record.status === 'present' ? <CheckCircle2 size={11} className="mr-1" /> : record.status === 'half' ? <Clock size={11} className="mr-1" /> : <XCircle size={11} className="mr-1" />}
                                                {record.status || 'ABSENT'}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 group-hover:text-[var(--accent4)] transition-colors">
                                                <MapPin size={12} className="shrink-0" />
                                                <span className="truncate max-w-[120px]">Geohub Sync'd</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <button
                                                onClick={() => setEditingRecord(record)}
                                                className="p-2.5 hover:bg-zinc-100 rounded-xl text-zinc-300 hover:text-[var(--accent)] transition-all group/edit"
                                            >
                                                <Edit3 size={16} className="group-hover/edit:scale-110 transition-transform" />
                                            </button>
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>

            {/* Edit Modal */}
            <AnimatePresence>
                {editingRecord && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setEditingRecord(null)}
                            className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-lg bg-white rounded-[40px] shadow-2xl overflow-hidden border border-zinc-100"
                        >
                            <div className="p-8 pb-0 flex justify-between items-start">
                                <div className="w-12 h-12 bg-[var(--accent)]/10 rounded-2xl flex items-center justify-center text-[var(--accent)]">
                                    <ShieldAlert size={24} />
                                </div>
                                <button onClick={() => setEditingRecord(null)} className="p-2 hover:bg-zinc-50 rounded-full transition-colors">
                                    <X size={20} className="text-zinc-400" />
                                </button>
                            </div>

                            <form onSubmit={handleUpdate} className="p-10 space-y-8">
                                <div>
                                    <h2 className="text-3xl font-black font-syne text-zinc-900 leading-tight">Attendance Override</h2>
                                    <p className="text-[11px] font-bold text-zinc-400 mt-2 uppercase tracking-widest">Adjusting record for {editingRecord.user_name}</p>
                                </div>

                                <div className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest px-1">Arrival Time</label>
                                            <div className="h-14 px-4 bg-zinc-50 rounded-2xl border border-zinc-100 flex items-center text-sm font-bold text-zinc-400">
                                                {format(editingRecord.punch_in.toDate(), 'hh:mm a')}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest px-1">Departure Time</label>
                                            <div className="h-14 px-4 bg-zinc-50 rounded-2xl border border-zinc-100 flex items-center text-sm font-bold text-zinc-400">
                                                {editingRecord.punch_out ? format(editingRecord.punch_out.toDate(), 'hh:mm a') : 'Not Checked Out'}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest px-1 text-center block">Update Status Badge</label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {['present', 'half', 'absent'].map((s) => (
                                                <button
                                                    key={s}
                                                    type="button"
                                                    onClick={() => setEditingRecord({ ...editingRecord, status: s })}
                                                    className={`h-12 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${editingRecord.status === s ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-lg shadow-[var(--accent)]/20 scale-105' : 'bg-white text-zinc-400 border-zinc-100 hover:border-zinc-300'}`}
                                                >
                                                    {s}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    disabled={isUpdating}
                                    type="submit"
                                    className="w-full h-16 bg-zinc-950 text-white rounded-3xl text-xs font-black uppercase tracking-[4px] hover:bg-black transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 group shadow-2xl shadow-black/10"
                                >
                                    {isUpdating ? <Loader2 className="animate-spin" size={20} /> : (
                                        <>
                                            Apply Changes
                                            <Save size={18} className="group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Table Footer */}
            <div className="p-4 border-t border-zinc-50 bg-zinc-50/30 flex items-center justify-center">
                <p className="text-[10px] text-[var(--muted2)] font-black uppercase tracking-[3px]">Secure Data Streaming Active</p>
            </div>
        </div>
    );
};

export default AttendanceTable;
