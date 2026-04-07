'use client';
import React, { useState, useEffect } from 'react';
import { db, auth, firebaseConfig } from '@/lib/firebase';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { collection, onSnapshot, setDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, UserPlus, Trash2, Edit3, Mail, Briefcase, X, Search, Lock, Unlock, Phone } from 'lucide-react';

export default function Employees() {
    const [employees, setEmployees] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editId, setEditId] = useState('');

    const initialEmpState = {
        name: '', fatherName: '', mobile: '', email: '', password: '',
        employeeId: '', joiningDate: '', salary: 0, role: 'employee', status: 'active'
    };
    const [newEmp, setNewEmp] = useState(initialEmpState);

    useEffect(() => {
        const unsub = onSnapshot(collection(db, 'users'), (snapshot) => {
            setEmployees(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        });
        return () => unsub();
    }, []);

    const handleSaveEmployee = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (isEditMode) {
                await updateDoc(doc(db, 'users', editId), {
                    name: newEmp.name, fatherName: newEmp.fatherName,
                    mobile: newEmp.mobile, employeeId: newEmp.employeeId,
                    joiningDate: newEmp.joiningDate, salary: newEmp.salary,
                    role: newEmp.role, status: newEmp.status
                });
                alert("SUCCESS: Personnel updated.");
            } else {
                const secondaryApp = initializeApp(firebaseConfig, `onboarding-${Date.now()}`);
                const secondaryAuth = getAuth(secondaryApp);

                const userCred = await createUserWithEmailAndPassword(secondaryAuth, newEmp.email, newEmp.password);
                const uid = userCred.user.uid;

                await setDoc(doc(db, 'users', uid), {
                    name: newEmp.name, fatherName: newEmp.fatherName, mobile: newEmp.mobile,
                    email: newEmp.email, employeeId: newEmp.employeeId, joiningDate: newEmp.joiningDate,
                    salary: newEmp.salary, role: newEmp.role, status: 'active', id: uid,
                    createdAt: serverTimestamp()
                });

                await signOut(secondaryAuth);
                secondaryApp.options.apiKey = '';
                alert("SUCCESS: Personnel onboarded.");
            }
            setShowModal(false);
            setNewEmp(initialEmpState);
            setIsEditMode(false);
        } catch (e: any) {
            alert("ERROR: " + e.message);
        } finally {
            setLoading(false);
        }
    };

    const deleteEmployee = async (id: string) => {
        console.log("Deleting ID:", id);
        const confirmDelete = confirm("Are you sure you want to delete this employee? This action is permanent.");
        if (!confirmDelete) return;

        try {
            console.log("Executing Firestore deleteDoc for ID:", id);
            await deleteDoc(doc(db, 'users', id));
            console.log("Deleted successfully");
            alert("Deleted successfully");
        } catch (error) {
            console.error("Delete Error:", error);
            alert("Delete failed");
        }
    };

    const toggleStatus = async (id: string, currentStatus: string) => {
        console.log(`[DEBUG_SYSTEM] Toggling User Status for ID: ${id}. Current: ${currentStatus}`);
        try {
            const nextStatus = currentStatus === 'active' ? 'blocked' : 'active';
            await updateDoc(doc(db, 'users', id), { status: nextStatus });
            console.log(`[DEBUG_SYSTEM] User Status Update SUCCESS for ID: ${id}. New Status: ${nextStatus}`);
        } catch (e) {
            console.error(`[DEBUG_SYSTEM] User Status Update FAILED for ID: ${id}:`, e);
        }
    };

    const openEdit = (emp: any) => {
        setIsEditMode(true);
        setEditId(emp.id);
        setNewEmp({
            name: emp.name || '', fatherName: emp.fatherName || '', mobile: emp.mobile || '',
            email: emp.email || '', password: '', employeeId: emp.employeeId || '',
            joiningDate: emp.joiningDate || '', salary: emp.salary || 0,
            role: emp.role || 'employee', status: emp.status || 'active'
        });
        setShowModal(true);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black font-syne tracking-tight text-zinc-900">Personnel Directory</h2>
                    <p className="text-sm text-zinc-400 font-medium mt-1">Manage official access and professional roles — {employees.length} Accounts</p>
                </div>
                <button onClick={() => { setIsEditMode(false); setNewEmp(initialEmpState); setShowModal(true); }} className="btn-primary flex items-center gap-2 group">
                    <UserPlus size={16} /> Onboard New Staff
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {employees.map((emp, i) => (
                    <motion.div key={emp.id} className={`glass-card p-6 rounded-[40px] flex flex-col group relative overflow-hidden bg-white shadow-xl shadow-zinc-200/20 ${emp.status === 'blocked' ? 'opacity-50' : ''}`}>
                        <div className="flex items-center justify-between mb-8 relative z-10">
                            <div className="w-14 h-14 rounded-2xl bg-zinc-950 flex items-center justify-center font-black text-white text-xl">
                                {emp.name?.substring(0, 1).toUpperCase()}
                            </div>
                            <div className="flex flex-col items-end gap-1">
                                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${emp.role === 'admin' ? 'bg-[var(--accent-light)] text-[var(--accent)] border border-[var(--accent)]/10' : 'bg-zinc-100 text-zinc-500 border border-zinc-200'}`}>
                                    {emp.role}
                                </span>
                                <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${emp.status === 'blocked' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                                    {emp.status || 'active'}
                                </span>
                            </div>
                        </div>

                        <div className="flex-1 space-y-4 relative z-10">
                            <div>
                                <h3 className="text-xl font-bold font-syne text-zinc-800 leading-tight">{emp.name}</h3>
                                <div className="text-[10px] items-center gap-2 text-zinc-400 mt-1 flex"><Mail size={12} />{emp.email}</div>
                                <div className="text-[10px] items-center gap-2 text-zinc-400 mt-1 flex"><Phone size={12} />{emp.mobile || 'N/A'}</div>
                                <div className="text-[10px] items-center gap-2 text-zinc-400 mt-1 flex"><Briefcase size={12} />ID: {emp.employeeId || 'N/A'}</div>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-zinc-50 flex flex-wrap items-center gap-2 relative z-10">
                            <button onClick={() => openEdit(emp)} className="flex-1 px-3 py-2 bg-zinc-100 text-zinc-600 rounded-xl text-[10px] font-black uppercase transition-all hover:bg-zinc-200">Edit</button>
                            <button onClick={() => toggleStatus(emp.id, emp.status || 'active')} className={`flex-1 px-3 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${emp.status === 'blocked' ? 'bg-green-100 text-green-600 hover:bg-green-200' : 'bg-orange-100 text-orange-600 hover:bg-orange-200'}`}>
                                {emp.status === 'blocked' ? 'Unblock' : 'Block'}
                            </button>
                            <button onClick={() => deleteEmployee(emp.id)} className="px-3 py-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white"><Trash2 size={16} /></button>
                        </div>
                    </motion.div>
                ))}
            </div>

            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-zinc-950/80 backdrop-blur-md overflow-y-auto">
                        <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} className="w-full max-w-lg p-10 rounded-[48px] bg-white shadow-2xl relative my-auto">
                            <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 w-12 h-12 rounded-full flex items-center justify-center text-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 border border-zinc-100"><X size={20} /></button>
                            <h2 className="text-3xl font-black font-syne mb-8">{isEditMode ? 'Edit Employee' : 'Internal Onboarding'}</h2>
                            <form onSubmit={handleSaveEmployee} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <input required type="text" placeholder="Name" value={newEmp.name} onChange={e => setNewEmp({ ...newEmp, name: e.target.value })} className="w-full h-12 px-4 rounded-xl bg-zinc-50 border text-sm focus:outline-none" />
                                    <input required type="text" placeholder="Father Name" value={newEmp.fatherName} onChange={e => setNewEmp({ ...newEmp, fatherName: e.target.value })} className="w-full h-12 px-4 rounded-xl bg-zinc-50 border text-sm focus:outline-none" />
                                    <input required type="text" placeholder="Mobile" value={newEmp.mobile} onChange={e => setNewEmp({ ...newEmp, mobile: e.target.value })} className="w-full h-12 px-4 rounded-xl bg-zinc-50 border text-sm focus:outline-none" />
                                    <input required type="text" placeholder="Employee ID" value={newEmp.employeeId} onChange={e => setNewEmp({ ...newEmp, employeeId: e.target.value })} className="w-full h-12 px-4 rounded-xl bg-zinc-50 border text-sm focus:outline-none" />
                                    <input required type="date" placeholder="Joining Date" value={newEmp.joiningDate} onChange={e => setNewEmp({ ...newEmp, joiningDate: e.target.value })} className="w-full h-12 px-4 rounded-xl bg-zinc-50 border text-sm focus:outline-none" />
                                    <input required type="number" placeholder="Monthly Salary" value={newEmp.salary || ''} onChange={e => setNewEmp({ ...newEmp, salary: Number(e.target.value) })} className="w-full h-12 px-4 rounded-xl bg-zinc-50 border text-sm focus:outline-none" />
                                    <input required={!isEditMode} disabled={isEditMode} type="email" placeholder="Email" value={newEmp.email} onChange={e => setNewEmp({ ...newEmp, email: e.target.value })} className="w-full h-12 px-4 rounded-xl bg-zinc-50 border text-sm focus:outline-none disabled:opacity-50" />
                                    {!isEditMode && <input required type="password" placeholder="Password" value={newEmp.password} onChange={e => setNewEmp({ ...newEmp, password: e.target.value })} className="w-full h-12 px-4 rounded-xl bg-zinc-50 border text-sm focus:outline-none" />}
                                </div>
                                <div className="flex gap-3 pt-4">
                                    {['employee', 'admin'].map(r => (
                                        <button key={r} type="button" onClick={() => setNewEmp({ ...newEmp, role: r })} className={`flex-1 h-12 rounded-xl text-[10px] font-black uppercase ${newEmp.role === r ? 'bg-zinc-950 text-white' : 'bg-zinc-50 text-zinc-400'}`}>{r}</button>
                                    ))}
                                </div>
                                <button type="submit" className="w-full h-14 mt-4 bg-[var(--accent)] text-white rounded-2xl text-[11px] font-black uppercase shadow-2xl hover:scale-105 active:scale-95 transition-all">{isEditMode ? 'Save Changes' : 'Onboard Now'}</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
