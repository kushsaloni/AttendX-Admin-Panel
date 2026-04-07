'use client';
import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, getDocs } from 'firebase/firestore';
import { motion } from 'framer-motion';
import { Banknote, TrendingUp, Users, Calendar, Download, Search, Filter, ChevronRight } from 'lucide-react';
import { calculateMonthlySalary } from '@/lib/salary-utils';
import { format } from 'date-fns';

export default function SalaryPage() {
    const [employees, setEmployees] = useState<any[]>([]);
    const [attendance, setAttendance] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        // Fetch employees and attendance for salary calculation using real-time listeners
        const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
            const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
            setEmployees(usersData.filter(u => u.role === 'employee' && u.name));
        });

        const unsubAtt = onSnapshot(collection(db, 'attendance'), (snapshot) => {
            setAttendance(snapshot.docs.map(doc => doc.data()));
            setLoading(false);
        });

        return () => { unsubUsers(); unsubAtt(); };
    }, []);

    const currentMonth = format(new Date(), 'MMMM yyyy');

    const downloadCSV = () => {
        const headers = ["Employee Id", "Name", "Email", "Base Salary", "Present", "Half Days", "Absent", "Total Working Days", "Calculated Salary"];
        const rows = employees.map(emp => {
            const sal = calculateMonthlySalary(emp.salary || 0, attendance.filter(a => a.user_id === emp.id));
            const absentDays = sal.workingDays - (sal.presentDays + sal.halfDays);
            return [emp.employeeId || emp.id, emp.name, emp.email, emp.salary || 0, sal.presentDays, sal.halfDays, Math.max(0, absentDays), sal.workingDays, sal.finalSalary];
        });

        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `payroll_${currentMonth.replace(' ', '_')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    let totalPayroll = 0;
    employees.forEach(emp => {
        const sal = calculateMonthlySalary(emp.salary || 0, attendance.filter(a => a.user_id === emp.id));
        totalPayroll += sal.finalSalary;
    });

    return (
        <div className="space-y-8 animate-in pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black font-syne text-zinc-900 tracking-tight">Payroll Management</h2>
                    <p className="text-[11px] font-bold text-zinc-400 mt-1 uppercase tracking-widest leading-loose">Calculated earnings for {currentMonth}</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={downloadCSV} className="btn-secondary flex items-center gap-2 h-12 shadow-sm uppercase tracking-widest text-[10px]">
                        <Download size={14} />
                        Export Payroll CSV
                    </button>
                    <button className="btn-primary flex items-center gap-2 h-12 uppercase tracking-widest text-[10px]">
                        Generate Vouchers
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Total Payroll', val: `₹${totalPayroll.toLocaleString()}`, icon: <Banknote size={20} />, color: 'var(--accent)' },
                    { label: 'Pending Payouts', val: `${employees.length} Users`, icon: <Users size={20} />, color: 'var(--accent3)' },
                    { label: 'Average Payout', val: `₹${employees.length ? Math.round(totalPayroll / employees.length).toLocaleString() : 0}`, icon: <TrendingUp size={20} />, color: 'var(--accent4)' }
                ].map((card, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-white border border-zinc-100 p-6 rounded-[24px] shadow-lg shadow-black/5 flex items-center gap-5 group">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-50 flex items-center justify-center group-hover:bg-zinc-950 group-hover:text-white transition-all duration-500" style={{ color: card.color }}>
                            {card.icon}
                        </div>
                        <div>
                            <div className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{card.label}</div>
                            <div className="text-xl font-black font-syne text-zinc-900 mt-0.5">{card.val}</div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="glass-card bg-white border border-zinc-100 overflow-hidden">
                <div className="p-8 border-b border-zinc-50 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4 px-4 h-12 bg-zinc-50 rounded-2xl border border-zinc-100 flex-1 md:max-w-md focus-within:bg-white focus-within:border-[var(--accent)]/30 transition-all">
                        <Search size={16} className="text-zinc-400" />
                        <input type="text" placeholder="Search employee salaries..." className="bg-transparent border-none outline-none text-xs font-bold w-full" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-zinc-50/50">
                                <th className="px-6 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-[2px]">Employee Profile</th>
                                <th className="px-6 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-[2px]">Base Salary</th>
                                <th className="px-6 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-[2px] text-center">Work Days</th>
                                <th className="px-6 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-[2px] text-center">Tardiness</th>
                                <th className="px-6 py-5 text-[10px] font-black text-zinc-400 uppercase tracking-[2px]">Final Payout</th>
                                <th className="px-6 py-5"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-8 py-20 text-center text-xs font-bold text-zinc-300 uppercase tracking-[4px] animate-pulse">Calculating Ledger...</td>
                                </tr>
                            ) : employees.filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase())).map((emp, i) => {
                                const salary = calculateMonthlySalary(emp.salary || 0, attendance.filter(a => a.user_id === emp.id));
                                const absentDays = Math.max(0, salary.workingDays - (salary.presentDays + salary.halfDays));
                                return (
                                    <tr key={emp.id} className="group hover:bg-zinc-50/50 transition-colors">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center font-black text-[10px] text-zinc-400 group-hover:bg-[var(--accent)] group-hover:text-white transition-all">
                                                    {emp.name.substring(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-zinc-800 text-sm">{emp.name}</div>
                                                    <div className="text-[10px] text-zinc-400 font-bold uppercase">{emp.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-xs font-bold text-zinc-600 font-mono">₹{(emp.salary || 0).toLocaleString()}</td>
                                        <td className="px-6 py-5 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <span className="px-2 py-1 bg-green-50 text-green-600 rounded text-[9px] font-bold">P: {salary.presentDays}</span>
                                                <span className="px-2 py-1 bg-zinc-100 text-zinc-600 rounded text-[9px] font-bold">W: {salary.workingDays}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <span className="px-2 py-1 bg-yellow-50 text-yellow-600 rounded text-[9px] font-bold">H: {salary.halfDays}</span>
                                                <span className="px-2 py-1 bg-red-50 text-red-600 rounded text-[9px] font-bold">A: {absentDays}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-sm font-black text-zinc-900 font-syne tracking-tight">₹{salary.finalSalary.toLocaleString()}</td>
                                        <td className="px-6 py-5 text-right">
                                            <button className="p-2.5 hover:bg-zinc-100 rounded-xl text-zinc-300 hover:text-zinc-800 transition-all">
                                                <ChevronRight size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
