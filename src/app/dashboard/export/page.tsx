'use client';
import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { Download, Users, UserCheck } from 'lucide-react';
import { format } from 'date-fns';

export default function ExportPage() {
    const [employees, setEmployees] = useState<any[]>([]);
    const [attendance, setAttendance] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
            const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })).filter((u: any) => u.name && u.role === 'employee');
            setEmployees(data);
            setLoading(false);
        });
        const unsubAtt = onSnapshot(collection(db, 'attendance'), (snap) => {
            setAttendance(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
        return () => { unsubUsers(); unsubAtt(); };
    }, []);

    const exportEmployeesCSV = () => {
        if (!employees.length) return;
        const headers = ["Employee ID,Name,Email,Mobile,Father's Name,Joining Date,Status,Salary\n"];
        const rows = employees.map(e => `${e.employeeId || ''},${e.name || ''},${e.email || ''},${e.mobile || ''},${e.fatherName || ''},${e.joiningDate || ''},${e.status || 'Active'},${e.salary || 0}`);
        const csvContent = headers + rows.join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `employees_export_${format(new Date(), 'yyyy-MM-dd')}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const exportAttendanceCSV = () => {
        if (!attendance.length) return;
        const headers = ["User ID,User Name,Date,Status,Punch In,Punch Out\n"];
        const rows = attendance.map(a => {
            const punchIn = a.punch_in ? new Date(a.punch_in.seconds * 1000).toLocaleString().replace(/,/g, '') : '';
            const punchOut = a.punch_out ? new Date(a.punch_out.seconds * 1000).toLocaleString().replace(/,/g, '') : '';
            return `${a.user_id},${a.user_name || ''},${a.date},${a.status},${punchIn},${punchOut}`;
        });
        const csvContent = headers + rows.join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `attendance_export_${format(new Date(), 'yyyy-MM-dd')}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black font-syne tracking-tight text-zinc-900">Data Hub & Export</h2>
                    <p className="text-sm text-zinc-400 font-medium mt-1">Export complete database records to offline CSV spreadsheets safely.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Employee Export */}
                <div className="glass-card bg-white p-8 rounded-[32px] border border-zinc-100 shadow-xl shadow-zinc-200/10 flex flex-col items-start relative overflow-hidden">
                    <div className="w-14 h-14 rounded-2xl bg-zinc-950 flex items-center justify-center text-white mb-6">
                        <Users size={24} />
                    </div>
                    <h3 className="text-2xl font-bold font-syne text-zinc-900 mb-2">Personnel Roster</h3>
                    <p className="text-sm text-zinc-500 mb-8">Export all current employees, including status, salary mappings, phone numbers, and joining dates to CSV format.</p>

                    <button onClick={exportEmployeesCSV} disabled={loading} className="w-full mt-auto py-4 bg-zinc-950 text-white font-black uppercase text-xs tracking-widest rounded-2xl flex justify-center items-center gap-2 hover:bg-zinc-800 transition-all">
                        <Download size={16} /> Download CSV ({employees.length})
                    </button>
                </div>

                {/* Attendance Export */}
                <div className="glass-card bg-white p-8 rounded-[32px] border border-zinc-100 shadow-xl shadow-zinc-200/10 flex flex-col items-start relative overflow-hidden">
                    <div className="w-14 h-14 rounded-2xl bg-[var(--accent)] flex items-center justify-center text-white mb-6">
                        <UserCheck size={24} />
                    </div>
                    <h3 className="text-2xl font-bold font-syne text-zinc-900 mb-2">Attendance Logs</h3>
                    <p className="text-sm text-zinc-500 mb-8">Export the entire raw attendance ledger including precise punch times (in/out) and daily string statuses for offline analysis.</p>

                    <button onClick={exportAttendanceCSV} disabled={loading} className="w-full mt-auto py-4 bg-[var(--accent)] text-white font-black uppercase text-xs tracking-widest rounded-2xl flex justify-center items-center gap-2 shadow-lg shadow-[var(--accent)]/30 hover:scale-[1.02] active:scale-95 transition-all">
                        <Download size={16} /> Download CSV ({attendance.length})
                    </button>
                </div>
            </div>
        </div>
    );
}
