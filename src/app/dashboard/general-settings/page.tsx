'use client';
import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Settings, Save, Lock, MapPin, User } from 'lucide-react';

export default function GeneralSettingsPage() {
    const [officeLat, setOfficeLat] = useState('');
    const [officeLng, setOfficeLng] = useState('');
    const [radius, setRadius] = useState('');

    const [adminName, setAdminName] = useState('Administrator');
    const [adminEmail, setAdminEmail] = useState('admin@attendx.com');
    const [newPassword, setNewPassword] = useState('');

    const [loading, setLoading] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const loadSettings = async () => {
            const d = await getDoc(doc(db, 'settings', 'office_location'));
            if (d.exists()) {
                setOfficeLat(d.data().lat.toString());
                setOfficeLng(d.data().lng.toString());
                setRadius(d.data().allowedRadius.toString());
            }
        };
        loadSettings();
    }, []);

    const handleSaveOffice = async () => {
        setLoading(true);
        await setDoc(doc(db, 'settings', 'office_location'), {
            lat: parseFloat(officeLat) || 0,
            lng: parseFloat(officeLng) || 0,
            allowedRadius: parseFloat(radius) || 100
        });
        setLoading(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const handleSaveProfile = async () => {
        // In a real implementation we would update Firebase Auth current user here
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setSaved(true);
            setNewPassword('');
            setTimeout(() => setSaved(false), 3000);
        }, 800);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700 max-w-4xl">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-black font-syne tracking-tight text-zinc-900">General Settings</h2>
                    <p className="text-sm text-zinc-400 font-medium mt-1">Manage platform configuration, passwords, and geospatial targeting.</p>
                </div>
                {saved && (
                    <div className="px-4 py-2 bg-green-100 text-green-700 rounded-full font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                        <Save size={14} /> Saved Successfully
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Admin Profile Details */}
                <div className="bg-white rounded-[32px] border border-zinc-100 p-8 shadow-xl shadow-zinc-200/20">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-zinc-100 text-zinc-600 rounded-xl"><User size={20} /></div>
                        <h3 className="text-xl font-bold font-syne text-zinc-900">Admin Profile</h3>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest block mb-2">Display Name</label>
                            <input type="text" value={adminName} onChange={(e) => setAdminName(e.target.value)} className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[var(--accent)]" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest block mb-2">Contact Email</label>
                            <input type="email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[var(--accent)]" />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 mb-6 mt-10">
                        <div className="p-3 bg-zinc-100 text-zinc-600 rounded-xl"><Lock size={20} /></div>
                        <h3 className="text-xl font-bold font-syne text-zinc-900">Security</h3>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest block mb-2">New Password (Optional)</label>
                            <input type="password" placeholder="Leave blank to keep current" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[var(--accent)]" />
                        </div>
                        <button onClick={handleSaveProfile} disabled={loading} className="mt-4 w-full py-4 bg-zinc-950 text-white font-black uppercase text-xs tracking-widest rounded-2xl flex justify-center items-center gap-2 hover:bg-zinc-800 transition-all">
                            {loading ? 'Saving...' : 'Update Profile & Security'}
                        </button>
                    </div>
                </div>

                {/* Office Bounds Geofencing */}
                <div className="bg-white rounded-[32px] border border-zinc-100 p-8 shadow-xl shadow-zinc-200/20">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-[var(--accent)]/10 text-[var(--accent)] rounded-xl"><MapPin size={20} /></div>
                        <h3 className="text-xl font-bold font-syne text-zinc-900">Office Check-in Geofence</h3>
                    </div>
                    <p className="text-xs text-zinc-400 mb-6 font-medium leading-relaxed">Employees must be physically standing within this designated radius coordinates to execute a valid punch.</p>
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest block mb-2">Latitude Coordinates</label>
                            <input type="number" step="any" value={officeLat} onChange={(e) => setOfficeLat(e.target.value)} className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[var(--accent)]" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest block mb-2">Longitude Coordinates</label>
                            <input type="number" step="any" value={officeLng} onChange={(e) => setOfficeLng(e.target.value)} className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[var(--accent)]" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest block mb-2">Permitted Check-In Radius (Meters)</label>
                            <input type="number" value={radius} onChange={(e) => setRadius(e.target.value)} className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[var(--accent)]" />
                        </div>

                        <button onClick={handleSaveOffice} disabled={loading} className="mt-8 w-full py-4 bg-[var(--accent)] text-white font-black uppercase text-xs tracking-widest rounded-2xl flex justify-center items-center gap-2 shadow-lg shadow-[var(--accent)]/30 hover:scale-[1.02] active:scale-95 transition-all">
                            {loading ? 'Committing...' : 'Apply GPS Logic'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
