'use client';
import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Edit3, Trash2, Plus, X, Users, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';

export default function TasksPage() {
    const [tasks, setTasks] = useState<any[]>([]);
    const [employees, setEmployees] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [viewTask, setViewTask] = useState<any>(null);

    const [isEdit, setIsEdit] = useState(false);
    const [editId, setEditId] = useState('');
    const [formData, setFormData] = useState({ title: '', desc: '', assignType: 'all', assignTo: '', isActive: true });

    useEffect(() => {
        const unsubTasks = onSnapshot(collection(db, 'tasks'), (snap) => {
            setTasks(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
            setLoading(false);
        });
        const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
            setEmployees(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })).filter((u: any) => u.name));
        });
        return () => { unsubTasks(); unsubUsers(); };
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log("[DEBUG_SYSTEM] Initializing Save Operation...");
        try {
            const payload = {
                title: formData.title,
                description: formData.desc,
                assignType: formData.assignType,
                assignTo: formData.assignType === 'single' ? formData.assignTo : 'all',
                isActive: formData.isActive,
                isRead: false,
                createdAt: serverTimestamp(),
                readBy: []
            };

            if (isEdit) {
                console.log(`[DEBUG_SYSTEM] Updating Task ID: ${editId}`);
                await updateDoc(doc(db, 'tasks', editId), {
                    title: formData.title,
                    description: formData.desc,
                    assignType: formData.assignType,
                    assignTo: formData.assignType === 'single' ? formData.assignTo : 'all',
                    isActive: formData.isActive
                });
                console.log(`[DEBUG_SYSTEM] Update SUCCESS for ID: ${editId}`);
            } else {
                console.log("[DEBUG_SYSTEM] Creating New Task...");
                const newDoc = await addDoc(collection(db, 'tasks'), payload);
                console.log(`[DEBUG_SYSTEM] Creation SUCCESS. New Doc ID: ${newDoc.id}`);
            }
            setShowModal(false);
            setFormData({ title: '', desc: '', assignType: 'all', assignTo: '', isActive: true });
            setIsEdit(false);
        } catch (err) {
            console.error("[DEBUG_SYSTEM] Save FAILED:", err);
            alert("Error saving task.");
        }
    };

    const toggleActive = async (id: string, currentStatus: boolean) => {
        console.log(`[DEBUG_SYSTEM] Toggling Status for ID: ${id}. Current: ${currentStatus}`);
        try {
            await updateDoc(doc(db, 'tasks', id), { isActive: !currentStatus });
            console.log(`[DEBUG_SYSTEM] Toggle SUCCESS for ID: ${id}. New Status: ${!currentStatus}`);
        } catch (err) {
            console.error(`[DEBUG_SYSTEM] Toggle FAILED for ID: ${id}:`, err);
        }
    };

    const deleteRecord = async (id: string) => {
        console.log("Deleting ID:", id);
        const confirmDelete = confirm("Are you sure you want to delete this task record?");
        if (!confirmDelete) return;

        try {
            console.log("Executing Firestore deleteDoc for ID:", id);
            await deleteDoc(doc(db, "tasks", id));
            console.log("Deleted successfully");
            alert("Deleted successfully");
        } catch (error) {
            console.error("Delete Error:", error);
            alert("Delete failed");
        }
    };

    const openEdit = (task: any) => {
        setIsEdit(true);
        setEditId(task.id);
        setFormData({
            title: task.title,
            desc: task.description || '',
            assignType: task.assignType || 'all',
            assignTo: task.assignTo || '',
            isActive: task.isActive !== false // handle old records without field
        });
        setShowModal(true);
    };

    const getAssigneeName = (id: string) => employees.find((e: any) => e.id === id)?.name || 'Unknown User';

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black font-syne tracking-tight text-zinc-900">Broadcasts & Tasks</h2>
                    <p className="text-sm text-zinc-400 font-medium mt-1">Control active notifications and assigned workload status.</p>
                </div>
                <button onClick={() => { setIsEdit(false); setFormData({ title: '', desc: '', assignType: 'all', assignTo: '', isActive: true }); setShowModal(true); }} className="btn-primary flex items-center gap-2 group">
                    <Plus size={16} /> New Announcement
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {tasks.map(task => (
                    <motion.div key={task.id} className={`glass-card bg-white p-8 rounded-[40px] border border-zinc-100 shadow-xl shadow-zinc-200/10 flex flex-col relative overflow-hidden transition-all ${task.isActive === false ? 'grayscale opacity-60' : ''}`}>
                        <div className="flex justify-between items-start mb-6">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white ${task.isActive === false ? 'bg-zinc-400' : 'bg-zinc-950 shadow-lg shadow-zinc-950/20'}`}>
                                <Bell size={24} />
                            </div>
                            <div className="flex flex-col items-end gap-2 text-right">
                                <span className="px-3 py-1 bg-zinc-50 text-zinc-400 rounded-full text-[9px] font-black uppercase tracking-widest border border-zinc-100">
                                    {task.assignType === 'all' ? 'Universal Broadcast' : `Targeted: ${getAssigneeName(task.assignTo)}`}
                                </span>
                                <button
                                    onClick={() => toggleActive(task.id, task.isActive !== false)}
                                    className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${task.isActive !== false ? 'bg-green-100 text-green-600 border border-green-200' : 'bg-red-100 text-red-600 border border-red-200'}`}
                                >
                                    {task.isActive !== false ? '● ACTIVE' : '○ INACTIVE'}
                                </button>
                            </div>
                        </div>
                        <h3 className="text-2xl font-bold font-syne text-zinc-900 mb-2 line-clamp-1">{task.title}</h3>
                        <p className="text-sm text-zinc-500 mb-8 line-clamp-2 leading-relaxed">{task.description}</p>

                        <div className="mt-auto pt-6 border-t border-zinc-50 flex gap-3">
                            <button onClick={() => setViewTask(task)} className="flex-1 py-3.5 rounded-2xl bg-zinc-50 text-zinc-900 text-[10px] font-black uppercase hover:bg-zinc-950 hover:text-white transition-all transition-all">Full View</button>
                            <button onClick={() => openEdit(task)} className="w-14 py-3.5 rounded-2xl bg-zinc-50 text-zinc-500 hover:bg-zinc-200 flex justify-center items-center transition-all"><Edit3 size={16} /></button>
                            <button onClick={() => deleteRecord(task.id)} className="w-14 py-3.5 rounded-2xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white flex justify-center items-center transition-all shadow-sm shadow-red-500/10"><Trash2 size={16} /></button>
                        </div>
                    </motion.div>
                ))}
                {tasks.length === 0 && !loading && (
                    <div className="col-span-full py-32 text-center text-zinc-200 font-syne font-black text-4xl uppercase tracking-[10px]">NO RECORDS</div>
                )}
            </div>

            {/* Modal for Creation/Edit */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-zinc-950/90 backdrop-blur-xl">
                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="w-full max-w-lg p-12 rounded-[56px] bg-white relative shadow-2xl">
                            <button onClick={() => setShowModal(false)} className="absolute top-10 right-10 w-12 h-12 rounded-full flex items-center justify-center text-zinc-300 hover:bg-zinc-50 transition-all border border-zinc-100"><X size={20} /></button>
                            <h2 className="text-4xl font-black font-syne mb-8 tracking-tight">{isEdit ? 'Modify Notice' : 'Broadcast Center'}</h2>
                            <form onSubmit={handleSave} className="space-y-5">
                                <div>
                                    <label className="text-[10px] uppercase font-black text-zinc-400 pl-4 mb-2 block">Message Header</label>
                                    <input required type="text" placeholder="Pulse Update..." value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full h-16 px-6 bg-zinc-50 border border-zinc-100 rounded-[24px] text-sm font-bold focus:ring-4 focus:ring-[var(--accent)]/10 transition-all outline-none" />
                                </div>
                                <div>
                                    <label className="text-[10px] uppercase font-black text-zinc-400 pl-4 mb-2 block">Detailed Instructions</label>
                                    <textarea required placeholder="Global reach description..." rows={4} value={formData.desc} onChange={e => setFormData({ ...formData, desc: e.target.value })} className="w-full p-6 bg-zinc-50 border border-zinc-100 rounded-[24px] text-sm font-medium resize-none focus:ring-4 focus:ring-[var(--accent)]/10 transition-all outline-none"></textarea>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] uppercase font-black text-zinc-400 pl-4 block">Target Distribution</label>
                                    <div className="flex gap-3">
                                        <button type="button" onClick={() => setFormData({ ...formData, assignType: 'all' })} className={`flex-1 h-14 rounded-2xl text-[10px] font-black uppercase tracking-widest ${formData.assignType === 'all' ? 'bg-zinc-950 text-white shadow-xl shadow-zinc-950/30' : 'bg-zinc-50 text-zinc-400 border border-zinc-100'}`}>Omni-Channel</button>
                                        <button type="button" onClick={() => setFormData({ ...formData, assignType: 'single' })} className={`flex-1 h-14 rounded-2xl text-[10px] font-black uppercase tracking-widest ${formData.assignType === 'single' ? 'bg-[var(--accent)] text-white shadow-xl shadow-[var(--accent)]/30' : 'bg-zinc-50 text-zinc-400 border border-zinc-100'}`}>Direct Segment</button>
                                    </div>
                                    {formData.assignType === 'single' && (
                                        <select required value={formData.assignTo} onChange={e => setFormData({ ...formData, assignTo: e.target.value })} className="w-full h-16 px-6 bg-zinc-50 border border-zinc-100 rounded-[24px] text-sm font-bold appearance-none">
                                            <option value="">Choose Personnel...</option>
                                            {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                                        </select>
                                    )}
                                </div>

                                <button type="submit" className="w-full h-18 mt-10 bg-[var(--accent)] text-white rounded-[32px] text-xs font-black uppercase tracking-[3px] shadow-2xl hover:scale-[1.02] active:scale-95 transition-all">{isEdit ? 'Sync Distribution' : 'Initialize Broadcast'}</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Task View Modal */}
            <AnimatePresence>
                {viewTask && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-white animate-in slide-in-from-bottom duration-500">
                        <div className="max-w-3xl w-full">
                            <button onClick={() => setViewTask(null)} className="mb-12 flex items-center gap-2 text-zinc-400 hover:text-zinc-950 transition-colors uppercase font-black text-[10px] tracking-widest">
                                <X size={20} /> Back to Dashboard
                            </button>

                            <div className="space-y-12">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4">
                                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${viewTask.isActive !== false ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                            {viewTask.isActive !== false ? 'Live Connection' : 'Offline Mode'}
                                        </span>
                                        <span className="px-4 py-1.5 rounded-full bg-zinc-100 text-zinc-500 text-[10px] font-black uppercase tracking-widest">
                                            {viewTask.assignType === 'all' ? 'Global' : 'Assigned Staff'}
                                        </span>
                                    </div>
                                    <h1 className="text-6xl font-black font-syne text-zinc-900 leading-tight">{viewTask.title}</h1>
                                </div>

                                <div className="grid grid-cols-2 gap-12">
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase font-black text-zinc-400 tracking-widest">Target Personnel</label>
                                        <p className="font-bold text-zinc-800">{viewTask.assignType === 'all' ? 'All Active Directory Members' : getAssigneeName(viewTask.assignTo)}</p>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase font-black text-zinc-400 tracking-widest">Broadcast Timestamp</label>
                                        <p className="font-bold text-zinc-800">{viewTask.createdAt ? format(viewTask.createdAt.toDate(), 'dd MMMM yyyy, hh:mm a') : 'Pending...'}</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] uppercase font-black text-zinc-400 tracking-widest">Full Broadcast Content</label>
                                    <div className="p-10 rounded-[48px] bg-zinc-50 border border-zinc-100 text-zinc-700 text-xl font-medium leading-relaxed">
                                        {viewTask.description}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
