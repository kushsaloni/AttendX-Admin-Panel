'use client';
import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, setDoc, GeoPoint } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Settings,
    MapPin,
    Target,
    ShieldCheck,
    Save,
    AlertCircle,
    Clock,
    ChevronRight,
    Monitor,
    BellRing,
    X
} from 'lucide-react';

export default function SettingsPage() {
    const [officeLocation, setOfficeLocation] = useState({ lat: 23.2599, lng: 77.4126 });
    const [radius, setRadius] = useState(50);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const fetchSettings = async () => {
            const docRef = doc(db, 'settings', 'office_location');
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                const data = docSnap.data();
                if (data.location) {
                    setOfficeLocation({ lat: data.location.latitude, lng: data.location.longitude });
                }
                if (data.radius) {
                    setRadius(data.radius);
                }
            }
            setLoading(false);
        };
        fetchSettings();
    }, []);

    const handleFetchLocation = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setOfficeLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                });
            },
            (error) => {
                console.error("Error fetching location:", error);
                alert("Unable to fetch location. Please enable GPS.");
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await setDoc(doc(db, 'settings', 'office_location'), {
                location: new GeoPoint(officeLocation.lat, officeLocation.lng),
                radius: radius,
                updatedAt: new Date().toISOString()
            });
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (e: any) {
            alert(e.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-1000">
            {/* Header */}
            <div className="text-center md:text-left">
                <h2 className="text-4xl font-black font-syne tracking-tight text-zinc-900 leading-tight">System Configuration</h2>
                <p className="text-sm text-zinc-400 font-medium mt-2">Adjust core workplace parameters and geofencing sensitivity.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Navigation Sidebar (Settings specific) */}
                <div className="lg:col-span-1 space-y-4">
                    {[
                        { label: 'Geofencing Control', icon: <MapPin size={18} />, active: true },
                        { label: 'Interface Display', icon: <Monitor size={18} />, active: false },
                        { label: 'Notifications', icon: <BellRing size={18} />, active: false },
                        { label: 'Security Audit', icon: <ShieldCheck size={18} />, active: false },
                    ].map((nav, i) => (
                        <div
                            key={nav.label}
                            className={`flex items-center justify-between p-4 rounded-3xl cursor-pointer transition-all ${nav.active ? 'bg-zinc-900 text-white shadow-xl shadow-zinc-900/20 ring-4 ring-zinc-950/5' : 'bg-white text-zinc-400 hover:bg-zinc-50 border border-zinc-100'}`}
                        >
                            <div className="flex items-center gap-3">
                                {nav.icon}
                                <span className="text-[10px] font-black uppercase tracking-widest">{nav.label}</span>
                            </div>
                            {nav.active && <ChevronRight size={14} className="text-[var(--accent)]" />}
                        </div>
                    ))}
                </div>

                {/* Form Area */}
                <div className="lg:col-span-2 space-y-8">
                    <form onSubmit={handleSave} className="space-y-8">
                        <div className="glass-card p-10 rounded-[48px] bg-white shadow-2xl shadow-zinc-200/50 border-white relative overflow-hidden group">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 relative z-10">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-[var(--accent-light)] text-[var(--accent)] rounded-2xl flex items-center justify-center">
                                        <Target size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold font-syne leading-tight">Geofence Boundaries</h3>
                                        <p className="text-[10px] text-zinc-400 font-black uppercase tracking-[2px] mt-1 italic animate-pulse">Official Office Coordinates</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleFetchLocation}
                                    className="px-5 py-3 bg-[var(--accent)]/10 hover:bg-[var(--accent)]/20 text-[var(--accent)] border border-[var(--accent)]/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2"
                                >
                                    <MapPin size={14} />
                                    Fetch Current Location
                                </button>
                            </div>

                            <div className="space-y-8 relative z-10">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest px-2">Global Latitude</label>
                                        <input
                                            required
                                            type="number"
                                            step="any"
                                            value={isNaN(officeLocation.lat) ? '' : officeLocation.lat}
                                            onChange={(e) => setOfficeLocation({ ...officeLocation, lat: e.target.value === '' ? NaN : parseFloat(e.target.value) })}
                                            className="w-full h-14 px-6 rounded-2xl bg-zinc-50 border border-zinc-100 text-sm font-bold text-zinc-800 focus:outline-none focus:border-[var(--accent)]/30 focus:bg-white transition-all shadow-sm"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest px-2">Global Longitude</label>
                                        <input
                                            required
                                            type="number"
                                            step="any"
                                            value={isNaN(officeLocation.lng) ? '' : officeLocation.lng}
                                            onChange={(e) => setOfficeLocation({ ...officeLocation, lng: e.target.value === '' ? NaN : parseFloat(e.target.value) })}
                                            className="w-full h-14 px-6 rounded-2xl bg-zinc-50 border border-zinc-100 text-sm font-bold text-zinc-800 focus:outline-none focus:border-[var(--accent)]/30 focus:bg-white transition-all shadow-sm"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest px-2 group flex items-center justify-between">
                                        Radius of Presence (Meters)
                                        <span className="text-[var(--accent)]">{radius}m</span>
                                    </label>
                                    <input
                                        type="range"
                                        min="1"
                                        max="100"
                                        value={radius}
                                        onChange={(e) => setRadius(parseInt(e.target.value))}
                                        className="w-full h-2 rounded-lg appearance-none bg-zinc-100 accent-[var(--accent)] cursor-pointer"
                                    />
                                    <div className="flex justify-between text-[9px] font-black text-zinc-300 uppercase tracking-widest px-2 pt-1">
                                        <span>Highly Precise (1m)</span>
                                        <span>Balanced Access (50m)</span>
                                        <span>Open Campus (100m)</span>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute -top-20 -right-20 w-40 h-40 bg-[var(--accent)] opacity-[0.03] group-hover:opacity-[0.08] transition-all duration-1000 blur-[60px]" />
                        </div>

                        {/* Status Message */}
                        <AnimatePresence>
                            {success && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="p-6 rounded-[32px] bg-[var(--accent)] text-white flex items-center justify-between shadow-2xl shadow-[var(--accent)]/20"
                                >
                                    <div className="flex items-center gap-4">
                                        <ShieldCheck size={24} className="text-white ring-4 ring-white/10 rounded-full" />
                                        <div>
                                            <div className="text-[11px] font-black uppercase tracking-widest leading-none mb-1">Configuration Synced</div>
                                            <p className="text-[10px] text-white/70 font-medium tracking-tight">Geofence boundaries updated across the global network.</p>
                                        </div>
                                    </div>
                                    <X size={16} className="opacity-40 cursor-pointer" onClick={() => setSuccess(false)} />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <button
                            disabled={saving}
                            type="submit"
                            className="w-full h-18 bg-zinc-950 text-white rounded-[32px] text-[11px] font-black uppercase tracking-[3px] shadow-2xl shadow-zinc-950/20 hover:bg-[var(--accent)] transition-all duration-500 hover:-translate-y-1 active:translate-y-0 group flex items-center justify-center gap-4"
                        >
                            {saving ? (
                                <Clock size={20} className="animate-spin text-white opacity-40" />
                            ) : (
                                <>
                                    <Save size={20} className="group-hover:scale-125 transition-all" />
                                    Save Location
                                </>
                            )}
                        </button>
                    </form>

                    <div className="p-8 rounded-[40px] bg-red-50 border border-red-100 flex items-start gap-4">
                        <AlertCircle size={28} className="text-red-500 mt-1" />
                        <div>
                            <h4 className="text-lg font-bold font-syne text-red-600 leading-tight">Hazard Territory</h4>
                            <p className="text-[10px] text-red-500/60 font-bold uppercase tracking-widest mt-1">Experimental Operations Only</p>
                            <p className="text-xs text-red-500/80 mt-4 leading-relaxed font-medium">Changing coordinates or radius will immediately affect all personnel connectivity. Incorrect values might lead to locked access for the entire workforce.</p>
                            <button className="mt-6 px-6 py-2.5 bg-red-500 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-xl shadow-red-500/20 hover:scale-105 transition-all">Emergency Lockdown</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
