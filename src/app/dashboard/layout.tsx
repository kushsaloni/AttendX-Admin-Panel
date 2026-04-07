'use client';
import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, (user) => {
            if (!user) {
                router.push('/login');
            } else {
                setLoading(false);
            }
        });

        return () => unsub();
    }, [router]);

    if (loading) {
        return (
            <div className="h-screen w-full bg-[var(--sidebar)] flex flex-col items-center justify-center gap-6">
                <div className="w-16 h-16 border-4 border-white/5 border-t-[var(--accent)] rounded-full animate-spin" />
                <div className="flex flex-col items-center gap-2">
                    <h2 className="text-white font-syne font-black text-2xl tracking-tight">AttendX</h2>
                    <p className="text-[var(--sidebar-muted)] text-[10px] uppercase font-black tracking-[4px] animate-pulse">Establishing Secure Hub...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-[var(--bg)] overflow-hidden selection:bg-[var(--accent)] selection:text-white">
            {/* Dynamic Sidebar */}
            <Sidebar />

            {/* Main Viewport Container */}
            <div className="flex-1 flex flex-col h-full overflow-hidden relative border-l border-[var(--border)]">
                {/* Dynamic TopBar */}
                <Navbar />

                {/* Scrollable Content Workspace */}
                <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={pathname}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                            className="h-full"
                        >
                            {children}
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>

            {/* Global Background Glows */}
            <div className="fixed top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-[var(--accent)]/5 blur-[120px] pointer-events-none z-0" />
            <div className="fixed bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-[var(--accent4)]/5 blur-[120px] pointer-events-none z-0" />
        </div>
    );
}
