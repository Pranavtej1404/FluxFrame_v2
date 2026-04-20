"use client";

import React, { useState, useEffect } from 'react';
import { Cpu, Loader2, AlertCircle, Clock, CheckCircle2, Play, ExternalLink, Activity, Layers, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { apiFetch, API_BASE_URL } from '@/src/lib/api';

export default function ProcessingPage() {
  const [activeJobs, setActiveJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchActiveJobs = async () => {
      try {
        const data = await apiFetch("/api/videos/active");
        setActiveJobs(data);
      } catch (err) {
        console.error("Failed to load active jobs", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchActiveJobs();

    // Polling for updates every 5 seconds
    const interval = setInterval(fetchActiveJobs, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleStop = async (id: string) => {
    try {
      await apiFetch(`/api/videos/${id}/stop`, { method: 'POST' });
      // Update local state immediately for better UX
      setActiveJobs(prev => prev.filter(job => job.id !== id));
    } catch (err) {
      alert("Failed to stop synthesis pipeline");
    }
  };

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 bg-background min-h-[calc(100vh-64px)]">
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 md:mb-12 gap-6">
        <div>
          <h1 className="text-2xl md:text-4xl font-black tracking-tighter text-white uppercase flex items-center gap-4">
            <Activity className="text-primary animate-pulse" size={32} />
            Job Monitor
          </h1>
          <p className="text-on-surface-variant font-medium text-[10px] uppercase tracking-[0.4em] mt-2 ml-1">
            Real-time Neural Synthesis Tracking
          </p>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Active Pipelines</p>
            <p className="text-xl font-black text-white">{activeJobs.length}</p>
          </div>
          <div className="w-px h-10 bg-white/10" />
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Engine Load</p>
            <p className="text-xl font-black text-primary">{(activeJobs.length * 12.5).toFixed(1)}%</p>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Active Jobs Column */}
        <div className="xl:col-span-2 space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-on-surface-variant flex items-center gap-2">
              <Layers size={14} className="text-primary" />
              Live Pipelines
            </h2>
            <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-primary/20">
              In-Flight
            </span>
          </div>

          <AnimatePresence mode="popLayout">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 bg-surface-container-low/30 rounded-3xl border border-white/5">
                <Loader2 className="animate-spin text-primary mb-4" size={32} />
                <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Syncing with Worker Nodes...</p>
              </div>
            ) : activeJobs.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-32 bg-surface-container-low/20 rounded-[2.5rem] border-2 border-dashed border-white/5"
              >
                <div className="w-16 h-16 bg-surface-container-high rounded-3xl flex items-center justify-center text-on-surface-variant mb-6 border border-white/5">
                  <Zap size={32} />
                </div>
                <h3 className="text-xl font-black text-white uppercase tracking-tighter mb-2">No Active Synthesis</h3>
                <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-[0.3em]">Neural Engine is on Standby</p>
              </motion.div>
            ) : (
              activeJobs.map((job) => (
                <motion.div
                  key={job.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="group bg-surface-container-low/40 backdrop-blur-xl rounded-3xl border border-white/5 p-4 md:p-6 hover:bg-surface-container-low/60 transition-all hover:shadow-[0_0_40px_rgba(184,159,255,0.05)]"
                >
                  <div className="flex flex-col sm:flex-row items-start gap-4 md:gap-6">
                    <div className="relative w-full sm:w-32 aspect-video rounded-xl overflow-hidden shrink-0 border border-white/10 group-hover:border-primary/30 transition-colors">
                      <img 
                        src={job.thumbnail_url.startsWith('/') ? `${API_BASE_URL}${job.thumbnail_url}` : job.thumbnail_url} 
                        className="w-full h-full object-cover" 
                        alt="Job Thumbnail" 
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <Loader2 className="animate-spin text-white" size={20} />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-black text-white uppercase tracking-tight truncate max-w-md">{job.title}</h3>
                          <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest mt-1 flex items-center gap-2">
                            <Clock size={12} />
                            Start Time: {new Date(job.created_at).toLocaleTimeString()}
                          </p>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="text-primary font-black text-lg tracking-tighter">75%</span>
                          <span className="text-[9px] text-on-surface-variant font-black uppercase tracking-widest">Processing</span>
                        </div>
                      </div>

                      {/* Custom Progress Bar */}
                      <div className="relative h-2 bg-white/5 rounded-full overflow-hidden mt-4">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: '75%' }}
                          transition={{ duration: 1.5, ease: "circOut" }}
                          className="absolute h-full bg-gradient-to-r from-primary to-primary-dim shadow-[0_0_15px_rgba(184,159,255,0.5)]"
                        />
                      </div>

                      <div className="flex items-center gap-6 mt-6">
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-on-surface-variant">Model: Kinetic v2.4</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-on-surface-variant">Target: {job.fps} FPS</span>
                        </div>
                        <button
                          onClick={() => handleStop(job.id)}
                          className="ml-auto px-4 py-1.5 rounded-lg bg-error/10 hover:bg-error/20 text-error text-[9px] font-black uppercase tracking-widest border border-error/20 transition-all"
                        >
                          Stop Synthesis
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* System Stats / Sidebar */}
        <div className="space-y-6">
          <div className="bg-surface-container-high/30 rounded-[2.5rem] border border-white/5 p-8 backdrop-blur-md">
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-on-surface-variant mb-8 flex items-center gap-2">
              <Zap size={14} className="text-secondary" />
              Resource Allocation
            </h2>

            <div className="space-y-8">
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                  <span className="text-on-surface-variant">GPU Cluster Alpha</span>
                  <span className="text-white">82%</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-secondary w-[82%] shadow-[0_0_10px_rgba(0,229,255,0.3)]" />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                  <span className="text-on-surface-variant">Memory Overhead</span>
                  <span className="text-white">44%</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[44%] shadow-[0_0_10px_rgba(184,159,255,0.3)]" />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                  <span className="text-on-surface-variant">Neural Cache</span>
                  <span className="text-white">12%</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[12%]" />
                </div>
              </div>
            </div>

            <div className="mt-12 p-6 bg-surface-container-low/50 rounded-3xl border border-white/5">
              <p className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest mb-4">Network Status</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-secondary" />
                  <span className="text-[10px] font-bold text-white uppercase tracking-tighter">Inference Node 01</span>
                </div>
                <span className="text-[9px] text-secondary font-black">STABLE</span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-secondary" />
                  <span className="text-[10px] font-bold text-white uppercase tracking-tighter">Storage Grid S3</span>
                </div>
                <span className="text-[9px] text-secondary font-black">STABLE</span>
              </div>
            </div>
          </div>

          <div className="bg-primary/5 rounded-[2.5rem] border border-primary/20 p-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center text-primary">
                <CheckCircle2 size={20} />
              </div>
              <h3 className="text-sm font-black text-white uppercase tracking-tighter">Priority Queue</h3>
            </div>
            <p className="text-[10px] text-on-surface-variant font-bold leading-relaxed uppercase tracking-wider">
              You are currently in the **High Fidelity** tier. Processing speed is optimized for 4K synthesis.
            </p>
            <button className="mt-6 w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[10px] font-black uppercase tracking-[0.2em] transition-all border border-white/5">
              Upgrade Tier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
