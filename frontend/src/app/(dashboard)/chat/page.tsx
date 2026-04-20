"use client";

import React, { useState, useEffect } from 'react';
import { Upload, Play, CheckCircle2, Sliders, ArrowLeftRight, MessageSquare, Sparkles, Loader2, Download, Pause } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { apiFetch, API_BASE_URL } from '@/src/lib/api';

export default function ChatPage() {
    const [isUploading, setIsUploading] = useState(false);
    const [targetFps, setTargetFps] = useState(120);
    const [sessions, setSessions] = useState<any[]>([]);
    const [intro, setIntro] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [playingSessionId, setPlayingSessionId] = useState<string | null>(null);
    const [playingSourceId, setPlayingSourceId] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const fetchHistory = async () => {
        try {
            const historyData = await apiFetch("/api/chat/history");
            setSessions(historyData);
        } catch (err) {
            console.error("Failed to load chat history", err);
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const introData = await apiFetch("/api/chat/intro");
                setIntro(introData.message);
                await fetchHistory();
            } catch (err) {
                console.error("Failed to load chat data", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const processFileUpload = async (file: File) => {
        setIsUploading(true);
        const formData = new FormData();
        formData.append("file", file);
        formData.append("title", file.name.split('.')[0]);
        formData.append("fps", targetFps.toString());

        try {
            const uploadedVideo = await apiFetch("/api/videos/upload", {
                method: "POST",
                body: formData,
            });
            
            // AUTOMATIC SYNTHESIS TRIGGER
            // After upload, immediately queue the job for the Gemini engine
            await apiFetch(`/api/videos/${uploadedVideo.id}/interpolate`, {
                method: "POST"
            });

            await fetchHistory();
        } catch (err) {
            alert("Upload failed. Please check your connection.");
        } finally {
            setIsUploading(false);
        }
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        await processFileUpload(file);
        // Reset input
        event.target.value = "";
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('video/')) {
            await processFileUpload(file);
        } else if (file) {
            alert("Please drop a valid video file.");
        }
    };

    return (
        <div className="flex-1 flex flex-col h-[calc(100vh-64px)] overflow-hidden bg-background">
            {/* Dynamic Header */}
            <div className="px-4 md:px-8 py-4 md:py-6 border-b border-white/5 bg-surface-container-low/30 backdrop-blur-md flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-black tracking-tighter text-white uppercase flex items-center gap-3">
                        <MessageSquare className="text-primary" size={28} />
                        Chat
                    </h1>
                    <p className="text-on-surface-variant font-medium text-[10px] uppercase tracking-[0.3em] mt-1 ml-1">
                        Visual Interpolation Command
                    </p>
                </div>
                <div className="flex items-center gap-2 md:gap-4 text-on-surface-variant text-[10px] font-bold uppercase tracking-widest self-end md:self-auto">
                    <span className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/20">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                        <span className="hidden sm:inline">Active Session</span>
                        <span className="sm:hidden">Active</span>
                    </span>
                </div>
            </div>

            {/* Main Comparison Area */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 md:space-y-12 custom-scrollbar">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <Loader2 className="animate-spin text-primary" size={48} />
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant">Synchronizing Neural Workspace...</p>
                    </div>
                ) : (
                    <>
                        {/* Intro Message */}
                        {intro && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex gap-4 max-w-2xl mb-12"
                            >
                                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary shrink-0 border border-primary/20 shadow-lg shadow-primary/5">
                                    <Sparkles size={20} />
                                </div>
                                <div className="bg-surface-container-low p-6 rounded-2xl rounded-tl-none border border-white/5 shadow-2xl">
                                    <p className="text-on-surface text-sm leading-relaxed font-medium">
                                        {intro}
                                    </p>
                                </div>
                            </motion.div>
                        )}

                        {sessions.map((session) => (
                            <div key={session.id} className="flex flex-col gap-6">
                                <div className="flex justify-between items-center px-4">
                                    <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">
                                        <span>Input Stream</span>
                                        <ArrowLeftRight size={14} className="text-primary" />
                                        <span className="text-primary">Kinetic Interpolation</span>
                                    </div>
                                    <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                                        {new Date(session.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="group relative aspect-video bg-surface-container-low rounded-3xl overflow-hidden border border-primary/20 shadow-[0_0_50px_rgba(184,159,255,0.1)]"
                                    >
                                        {playingSessionId === session.id ? (
                                            <video
                                                src={session.video_url.startsWith('/') ? `${API_BASE_URL}${session.video_url}` : session.video_url}
                                                className="w-full h-full object-cover"
                                                controls
                                                autoPlay
                                                onEnded={() => setPlayingSessionId(null)}
                                            />
                                        ) : (
                                            <>
                                                <img
                                                    src={session.thumbnail_url.startsWith('/') ? `${API_BASE_URL}${session.thumbnail_url}` : session.thumbnail_url}
                                                    className="w-full h-full object-cover opacity-80"
                                                    alt="Interpolated"
                                                    referrerPolicy="no-referrer"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                                            </>
                                        )}

                                        <div className="absolute top-4 left-4 flex gap-2">
                                            <div className="bg-primary text-on-primary-fixed px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter shadow-lg">
                                                {session.fps || 120} FPS KINETIC
                                            </div>
                                            {session.status === 'success' && (
                                                <a
                                                    href={session.video_url}
                                                    download={`${session.title}_kinetic.mp4`}
                                                    className="bg-white/10 hover:bg-white/20 backdrop-blur-md p-1.5 rounded-full text-white transition-all"
                                                    title="Download Synthesis"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <Download size={14} />
                                                </a>
                                            )}
                                        </div>

                                        <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between pointer-events-none">
                                            <div className="pointer-events-auto">
                                                <p className="text-xs font-black text-white uppercase tracking-wider truncate max-w-[200px]">{session.title}</p>
                                                <p className="text-[10px] text-primary font-bold uppercase tracking-widest">{session.status === 'success' ? 'Enhanced Result' : session.status.toUpperCase()}</p>
                                            </div>
                                            {session.status === 'success' && playingSessionId !== session.id && (
                                                <button
                                                    onClick={() => setPlayingSessionId(session.id)}
                                                    className="bg-white/10 hover:bg-white/20 backdrop-blur-xl p-3 rounded-full text-white transition-all pointer-events-auto"
                                                >
                                                    <Play size={20} fill="currentColor" />
                                                </button>
                                            )}
                                            {playingSessionId === session.id && (
                                                <button
                                                    onClick={() => setPlayingSessionId(null)}
                                                    className="bg-primary text-on-primary-fixed backdrop-blur-xl p-3 rounded-full shadow-lg transition-all pointer-events-auto"
                                                >
                                                    <Pause size={20} fill="currentColor" />
                                                </button>
                                            )}
                                        </div>
                                    </motion.div>

                                    {/* Original Video (Right) */}
                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="group relative aspect-video bg-surface-container-low rounded-3xl overflow-hidden border border-white/5 opacity-80"
                                    >
                                        {playingSourceId === session.id ? (
                                            <video
                                                src={session.original_video_url?.startsWith('/') ? `${API_BASE_URL}${session.original_video_url}` : session.original_video_url}
                                                className="w-full h-full object-cover"
                                                controls
                                                autoPlay
                                                onEnded={() => setPlayingSourceId(null)}
                                            />
                                        ) : (
                                            <>
                                                <img
                                                    src={session.thumbnail_url}
                                                    className="w-full h-full object-cover grayscale opacity-50 transition-all group-hover:grayscale-0 group-hover:opacity-100"
                                                    alt="Original"
                                                    referrerPolicy="no-referrer"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                                            </>
                                        )}
                                        <div className="absolute top-4 right-4 bg-surface-container-highest/80 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter">
                                            SOURCE INPUT
                                        </div>
                                        <div className="absolute bottom-6 right-6 flex items-center gap-4">
                                            <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest text-right">Reference Frame</p>
                                            {playingSourceId !== session.id ? (
                                                <button
                                                    onClick={() => setPlayingSourceId(session.id)}
                                                    className="bg-white/10 hover:bg-white/20 backdrop-blur-xl p-2 rounded-full text-white transition-all transform group-hover:scale-110"
                                                >
                                                    <Play size={16} fill="currentColor" />
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => setPlayingSourceId(null)}
                                                    className="bg-primary text-on-primary-fixed backdrop-blur-xl p-2 rounded-full shadow-lg transition-all"
                                                >
                                                    <Pause size={16} fill="currentColor" />
                                                </button>
                                            )}
                                        </div>
                                    </motion.div>
                                </div>
                            </div>
                        ))}
                    </>
                )}

                {isUploading && (
                    <div className="flex flex-col items-center justify-center py-20 gap-6">
                        <LoaderCircle className="animate-spin text-primary" size={48} />
                        <div className="text-center">
                            <p className="text-sm font-black text-white uppercase tracking-widest">Synthesizing Frames</p>
                            <p className="text-[10px] text-on-surface-variant mt-1 font-bold uppercase tracking-[0.2em]">Neural Engine Processing v2.4</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Modern Upload Area (Footer) */}
            <div className="p-4 md:p-8 border-t border-white/5 bg-surface-container-low/20">
                <div className="max-w-4xl mx-auto">
                    <label 
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={cn(
                            "group relative flex flex-col items-center justify-center border-2 border-dashed rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-12 transition-all cursor-pointer",
                            isDragging 
                                ? "border-primary bg-primary/5 shadow-[0_0_40px_rgba(184,159,255,0.1)] scale-[1.01]" 
                                : "border-white/5 bg-surface-container-high/30 hover:border-primary/30 hover:bg-surface-container-high/50"
                        )}
                    >
                        <input
                            type="file"
                            className="hidden"
                            accept="video/*"
                            onChange={handleFileUpload}
                            disabled={isUploading}
                        />

                        {!isUploading && (
                            <div className="md:absolute md:top-6 md:right-8 mb-6 md:mb-0 flex items-center gap-1.5 bg-black/40 backdrop-blur-xl p-1.5 rounded-full border border-white/5 order-first md:order-none">
                                {[24, 30, 60, 120].map((fps) => (
                                    <button
                                        key={fps}
                                        onClick={(e) => { e.preventDefault(); setTargetFps(fps); }}
                                        className={cn(
                                            "px-3 py-1.5 rounded-full text-[9px] font-black tracking-widest transition-all",
                                            targetFps === fps ? "bg-primary text-on-primary-fixed shadow-lg" : "text-on-surface-variant hover:text-white"
                                        )}
                                    >
                                        {fps} FPS
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-primary/5 rounded-full blur-[60px] group-hover:bg-primary/20 transition-all duration-700"></div>

                        <div className="relative flex flex-col items-center text-center">
                            <div className="w-12 h-12 md:w-16 md:h-16 bg-surface-container-highest rounded-2xl flex items-center justify-center text-on-surface-variant group-hover:text-primary group-hover:scale-110 transition-all duration-500 mb-4 md:mb-6 border border-white/5">
                                <Upload size={24} className="md:w-8 md:h-8" />
                            </div>
                            <h2 className="text-lg md:text-xl font-black text-white uppercase tracking-tighter mb-2 group-hover:text-primary transition-colors">Launch New Synthesis</h2>
                            <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-[0.3em] mb-6 md:mb-8 md:block hidden">Drag & Drop or Select Source File</p>
                            <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-[0.3em] mb-6 md:hidden">Tap to Select Source File</p>

                            <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 size={12} className="text-secondary" />
                                    <span className="text-[8px] md:text-[9px] font-black uppercase tracking-widest text-on-surface-variant">MP4/MOV</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Sliders size={12} className="text-primary" />
                                    <span className="text-[8px] md:text-[9px] font-black uppercase tracking-widest text-on-surface-variant">Auto-Fidelity</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Sparkles size={12} className="text-primary" />
                                    <span className="text-[8px] md:text-[9px] font-black uppercase tracking-widest text-on-surface-variant">Kinetic Engine</span>
                                </div>
                            </div>
                        </div>
                    </label>
                </div>
            </div >
        </div >
    );
}

function LoaderCircle({ size, className }: { size: number, className?: string }) {
    return (
        <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className={className}
        >
            <Sparkles size={size} />
        </motion.div>
    );
}
