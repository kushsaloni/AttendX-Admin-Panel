'use client';
import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, Edit3, Trash2, Plus, X, Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';

export default function HolidaysPage() {
    const [holidays, setHolidays] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    const [isEdit, setIsEdit] = useState(false);
    const [editId, setEditId] = useState('');
    const [formData, setFormData] = useState({ date: '', title: '' });

    useEffect(() => {
        const unsub = onSnapshot(collection(db, 'holidays'), (snap) => {
            setHolidays(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime()));
            setLoading(false);
        });
        return () => unsub();
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (isEdit) {
                await updateDoc(doc(db, 'holidays', editId), formData);
            } else {
                await addDoc(collection(db, 'holidays'), formData);
            }
            setShowModal(false);
            setFormData({ date: '', title: '' });
            setIsEdit(false);
        } catch (err) {
            console.error(err);
        }
    };

    const deleteRecord = async (id: string) => {
        console.log("Deleting ID:", id);
        const confirmDelete = confirm("Are you sure you want to delete this holiday?");
        if (!confirmDelete) return;

        try {
            console.log("Executing Firestore deleteDoc for ID:", id);
            await deleteDoc(doc(db, 'holidays', id));
            console.log("Deleted successfully");
            alert("Deleted successfully");
        } catch (error) {
            console.error("Delete Error:", error);
            alert("Delete failed");
        }
    };

    const openEdit = (h: any) => {
        setIsEdit(true);
        setEditId(h.id);
        setFormData({ date: h.date, title: h.title });
        setShowModal(true);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black font-syne tracking-tight text-zinc-900">Holiday Calendar</h2>
                    <p className="text-sm text-zinc-400 font-medium mt-1">Manage official company closure dates (Tuesdays are auto-allocated)</p>
                </div>
                <button onClick={() => { setIsEdit(false); setFormData({ date: '', title: '' }); setShowModal(true); }} className="btn-primary flex items-center gap-2 group">
                    <Plus size={16} /> Declare New Holiday
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {holidays.map(h => (
                    <motion.div key={h.id} className="glass-card bg-white p-6 rounded-[32px] border border-zinc-100 shadow-xl shadow-zinc-200/10 flex flex-col relative overflow-hidden">
                        <div className="flex justify-between items-start mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500"><CalendarIcon size={20} /></div>
                            <span className="px-3 py-1 bg-zinc-100 text-zinc-500 rounded-full text-[9px] font-black uppercase tracking-widest">{format(new Date(h.date), 'MMMM yyyy')}</span>
                        </div>
                        <h3 className="text-xl font-bold font-syne text-zinc-900 mb-1">{h.title}</h3>
                        <p className="text-sm font-black font-mono text-[var(--accent)] mb-8">{format(new Date(h.date), 'dd MMM yyyy')}</p>

                        <div className="mt-auto pt-6 border-t border-zinc-100 flex gap-2">
                            <button onClick={() => openEdit(h)} className="flex-1 py-3 rounded-xl bg-zinc-50 text-zinc-600 text-[10px] font-black uppercase hover:bg-zinc-200 transition-all flex justify-center items-center gap-2"><Edit3 size={14} /> Modify</button>
                            <button onClick={() => deleteRecord(h.id)} className="w-12 flex justify-center items-center rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all"><Trash2 size={16} /></button>
                        </div>
                    </motion.div>
                ))}
            </div>

            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-zinc-950/80 backdrop-blur-md">
                        <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} className="w-full max-w-sm p-10 rounded-[48px] bg-white relative">
                            <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 w-12 h-12 rounded-full flex items-center justify-center text-zinc-400 border"><X size={20} /></button>
                            <h2 className="text-3xl font-black font-syne mb-8">{isEdit ? 'Update Holiday' : 'New Holiday'}</h2>
                            <form onSubmit={handleSave} className="space-y-4">
                                <label className="text-[10px] uppercase font-black text-zinc-400 pl-2">Holiday Label</label>
                                <input required type="text" placeholder="e.g. Independence Day" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full h-14 px-4 bg-zinc-50 border rounded-2xl text-sm font-bold" />

                                <label className="text-[10px] uppercase font-black text-zinc-400 pl-2 mt-4 block">Official Date</label>
                                <input required type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className="w-full h-14 px-4 bg-zinc-50 border rounded-2xl text-sm font-bold" />

                                <button type="submit" className="w-full h-16 mt-8 bg-[var(--accent)] text-white rounded-3xl text-xs font-black uppercase tracking-[2px] shadow-xl shadow-[var(--accent)]/30 hover:scale-105 active:scale-95 transition-all">{isEdit ? 'Save Update' : 'Declare Holiday'}</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
