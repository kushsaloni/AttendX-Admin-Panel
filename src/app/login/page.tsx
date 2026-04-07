'use client';
import React, { useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Lock,
    Mail,
    ShieldCheck,
    ArrowRight,
    Loader2,
    AlertCircle,
    Clock
} from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const userCred = await signInWithEmailAndPassword(auth, email, password);
            const userDoc = await getDoc(doc(db, 'users', userCred.user.uid));

            if (userDoc.exists() && userDoc.data().role === 'admin') {
                router.push('/dashboard');
            } else if (userDoc.exists() && userDoc.data().role !== 'admin') {
                setError('PERMISSION DENIED: Admin credentials required.');
                await auth.signOut();
            } else {
                setError('ACCOUNT ERROR: User profile record missing in database.');
                await auth.signOut();
            }
        } catch (err: any) {
            setError(err.message || 'AUTHENTICATION FAILED: Invalid credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--sidebar)] flex items-center justify-center p-6 relative overflow-hidden selection:bg-[var(--accent)] selection:text-white selection:bg-slate-50 selection:bg-opacity-5 font-syne">
            {/* High-End Background Decoration */}
            <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-[var(--accent)]/5 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-[var(--accent2)]/5 blur-[120px] pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-lg"
            >
                {/* Master Branding */}
                <div className="text-center mb-12">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="w-16 h-16 bg-[var(--accent)] rounded-[24px] flex items-center justify-center text-3xl shadow-2xl shadow-[var(--accent)]/30 mx-auto mb-6"
                    >
                        <Clock size={32} className="text-white fill-white/10" />
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        <h1 className="text-4xl font-black text-white tracking-tight mb-2">Attend<span>X</span></h1>
                        <p className="text-[11px] font-black text-zinc-500 uppercase tracking-[4px]">Corporate Administrator Console — Cloud Sync'd</p>
                    </motion.div>
                </div>

                {/* Glassmorphic Login Card */}
                <div className="glass-card bg-white/[0.03] backdrop-blur-3xl border-white/5 rounded-[48px] p-10 md:p-14 shadow-2xl relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />

                    <form onSubmit={handleLogin} className="space-y-8 relative z-10">
                        <div className="space-y-6">
                            {/* Email Input */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[2px] px-3">Professional Email Address</label>
                                <div className="relative group/field">
                                    <input
                                        required
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="admin@corp.attendx.com"
                                        className="w-full h-16 px-6 pl-14 rounded-3xl bg-white/[0.05] border border-white/5 text-sm font-bold text-white placeholder:text-zinc-600 focus:outline-none focus:border-[var(--accent)]/40 focus:bg-white/[0.08] transition-all"
                                    />
                                    <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within/field:text-[var(--accent)] transition-colors" size={18} />
                                </div>
                            </div>

                            {/* Password Input */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[2px] px-3">Master Access Key</label>
                                <div className="relative group/field">
                                    <input
                                        required
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••••••"
                                        className="w-full h-16 px-6 pl-14 rounded-3xl bg-white/[0.05] border border-white/5 text-sm font-bold text-white placeholder:text-zinc-600 focus:outline-none focus:border-[var(--accent)]/40 focus:bg-white/[0.08] transition-all"
                                    />
                                    <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within/field:text-[var(--accent)] transition-colors" size={18} />
                                </div>
                            </div>
                        </div>

                        {/* Error Handling Logic */}
                        <AnimatePresence>
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-500 text-[11px] font-bold"
                                >
                                    <AlertCircle size={16} />
                                    {error}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Login Button */}
                        <button
                            disabled={loading}
                            type="submit"
                            className="w-full h-16 bg-[var(--accent)] text-white rounded-3xl text-[11px] font-black uppercase tracking-widest shadow-2xl shadow-[var(--accent)]/30 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale flex items-center justify-center gap-3 group/btn hover:bg-[var(--accent-hover)]"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin text-white/50" />
                            ) : (
                                <>
                                    Authorize Access
                                    <ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>

                        <div className="pt-6 text-center">
                            <button type="button" className="text-[10px] font-black text-zinc-600 uppercase tracking-widest hover:text-zinc-400 transition-colors">
                                Reset Administrative Credentials
                            </button>
                        </div>
                    </form>

                    {/* Decorative Elements */}
                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-[var(--accent)] opacity-[-0.05] group-hover:opacity-10 transition-all duration-700 blur-[80px]" />
                </div>

                {/* Footer Badges */}
                <div className="mt-12 flex items-center justify-center gap-6">
                    <div className="flex items-center gap-2 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all cursor-crosshair">
                        <ShieldCheck size={14} className="text-white" />
                        <span className="text-[9px] font-black text-white uppercase tracking-widest">System Encrypted</span>
                    </div>
                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
                    <div className="flex items-center gap-2 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all cursor-crosshair">
                        <span className="text-[9px] font-black text-white uppercase tracking-widest">Cloud Audit Active</span>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
