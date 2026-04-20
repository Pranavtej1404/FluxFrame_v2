"use client";

import React, { useState, useEffect } from 'react';
import { History, Search, MoreVertical, PlayCircle, AlertCircle, RotateCcw, Trash2, VideoOff, Loader2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { apiFetch } from '@/src/lib/api';
import { motion, AnimatePresence } from 'motion/react';

export default function ArchivePage() {
    const [archivedVideos, setArchivedVideos] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    const fetchArchived = async () => {
        try {
            const data = await apiFetch("/api/videos/archived");
            setArchivedVideos(data);
        } catch (err) {
            console.error("Failed to load archived videos", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchArchived();
    }, []);

    const handleUnarchive = async (id: string) => {
        try {
            await apiFetch(`/api/videos/${id}/archive`, { method: 'POST' });
            setArchivedVideos(prev => prev.filter(v => v.id !== id));
        } catch (err) {
            alert("Failed to unarchive video");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to permanently delete this video? This action cannot be undone.")) return;
        try {
            await apiFetch(`/api/videos/${id}`, { method: 'DELETE' });
            setArchivedVideos(prev => prev.filter(v => v.id !== id));
        } catch (err) {
            alert("Failed to delete video");
        }
    };

    const filteredVideos = archivedVideos.filter(video =>
        video.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex-1 flex flex-col p-4 md:p-8 bg-background min-h-[calc(100vh-64px)]">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 md:mb-12 gap-6">
                <div>
                    <h1 className="text-2xl md:text-4xl font-black tracking-tighter text-white uppercase flex items-center gap-4">
                        <History className="text-primary" size={32} />
                        Archive
                    </h1>
                    <p className="text-on-surface-variant font-medium text-[10px] uppercase tracking-[0.4em] mt-2 ml-1">
                        Legacy Synthesis Cold Storage
                    </p>
                </div>

                <div className="relative w-full md:w-80 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search archived artifacts..."
                        className="w-full bg-surface-container-high/50 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-sm text-white placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-4">
                    <Loader2 className="animate-spin text-primary" size={48} />
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant">Accessing Cold Storage...</p>
                </div>
            ) : filteredVideos.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-20">
                    <div className="w-20 h-20 bg-surface-container-high rounded-[2.5rem] flex items-center justify-center text-on-surface-variant/30 mb-6 border border-white/5">
                        <VideoOff size={40} />
                    </div>
                    <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-2">Archive Empty</h2>
                    <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-[0.3em]">No legacy projects discovered</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
                    <AnimatePresence mode="popLayout">
                        {filteredVideos.map((video) => (
                            <motion.div
                                key={video.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="group relative bg-surface-container-low rounded-[2rem] overflow-hidden border border-white/5 hover:border-primary/30 transition-all duration-500 hover:shadow-[0_20px_50px_rgba(184,159,255,0.05)]"
                            >
                                {/* Thumbnail */}
                                <div className="aspect-video relative overflow-hidden">
                                    <img
                                        src={video.thumbnail_url}
                                        alt={video.title}
                                        className="w-full h-full object-cover grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700"
                                        referrerPolicy="no-referrer"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60" />

                                    <div className="absolute top-4 right-4 flex gap-2">
                                        <button
                                            onClick={() => handleUnarchive(video.id)}
                                            className="p-2 bg-white/10 backdrop-blur-md rounded-xl text-white hover:bg-primary hover:text-on-primary transition-all opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 duration-300"
                                            title="Restore to Library"
                                        >
                                            <RotateCcw size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(video.id)}
                                            className="p-2 bg-white/10 backdrop-blur-md rounded-xl text-white hover:bg-error hover:text-on-error transition-all opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 duration-300 delay-75"
                                            title="Permanently Delete"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="min-w-0">
                                            <h3 className="text-sm font-black text-white uppercase tracking-tight truncate group-hover:text-primary transition-colors">{video.title}</h3>
                                            <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest mt-1">
                                                Archived {new Date(video.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant border border-white/5 uppercase tracking-tighter">
                                            Legacy
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant/50">
                                        <span>{video.fps} FPS</span>
                                        <div className="w-1 h-1 rounded-full bg-white/10" />
                                        <span>{video.render_time || 'N/A'}</span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
