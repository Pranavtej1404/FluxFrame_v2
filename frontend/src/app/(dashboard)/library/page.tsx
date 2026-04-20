"use client";

import React, { useState, useEffect } from 'react';
import { Search, MoreVertical, PlayCircle, AlertCircle, Sliders, Square, Save, Loader2, VideoOff, History } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { apiFetch, API_BASE_URL } from '@/src/lib/api';

export default function LibraryPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchVideos = async () => {
    try {
      const data = await apiFetch("/api/videos");
      setProjects(data);
    } catch (err) {
      console.error("Failed to fetch videos", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const handleArchive = async (id: string) => {
    try {
      await apiFetch(`/api/videos/${id}/archive`, { method: 'POST' });
      setProjects(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      alert("Failed to archive video");
    }
  };

  const handleInterpolate = async (id: string) => {
    try {
      await apiFetch(`/api/videos/${id}/interpolate`, { method: 'POST' });
      // Update local state to show processing immediately
      setProjects(prev => prev.map(p => p.id === id ? { ...p, status: 'processing' } : p));
    } catch (err) {
      alert("Failed to start interpolation");
    }
  };

  // Polling for status updates if any video is processing
  useEffect(() => {
    const hasProcessing = projects.some(p => p.status === 'processing');
    if (!hasProcessing) return;

    const interval = setInterval(fetchVideos, 3000);
    return () => clearInterval(interval);
  }, [projects]);

  return (
    <div className="flex-1 flex">
      {/* Main Content */}
      <div className="flex-1 p-4 md:p-10 overflow-y-auto custom-scrollbar">
        <section className="mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-5xl font-black tracking-tighter text-on-surface mb-2">Media Library</h1>
              <p className="text-on-surface-variant font-medium text-sm">Review and manage your high-fidelity frame generations.</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 bg-surface-container-low p-2 rounded-xl border border-outline-variant/10 w-full md:w-auto">
              <div className="relative flex-grow sm:w-64 w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
                <input
                  className="w-full bg-transparent border-none focus:ring-0 text-sm pl-10 text-on-surface placeholder:text-outline"
                  placeholder="Search projects..."
                  type="text"
                />
              </div>
              <div className="hidden sm:block h-6 w-[1px] bg-outline-variant/20"></div>
              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start px-2 sm:px-0">
                <select className="bg-transparent border-none focus:ring-0 text-[10px] md:text-xs font-bold uppercase tracking-widest text-primary cursor-pointer">
                  <option>Status: All</option>
                  <option>Success</option>
                  <option>Failed</option>
                </select>
                <select className="bg-transparent border-none focus:ring-0 text-[10px] md:text-xs font-bold uppercase tracking-widest text-secondary cursor-pointer">
                  <option>Resolution</option>
                  <option>4K Ultra</option>
                  <option>1080p</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        <div className="flex-1">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64 text-on-surface-variant gap-4">
              <Loader2 className="animate-spin text-primary" size={48} />
              <p className="font-bold uppercase tracking-widest text-xs">Accessing Kinetic Storage...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center gap-6">
              <div className="w-20 h-20 bg-surface-container-high rounded-full flex items-center justify-center text-outline">
                <VideoOff size={40} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-tighter">Your vault is empty</h3>
                <p className="text-on-surface-variant text-sm max-w-xs mx-auto">Start your first generation to see high-fidelity interpolations appearing here.</p>
              </div>
              <button className="bg-primary text-on-primary-fixed px-6 py-3 rounded-xl font-black uppercase tracking-widest text-xs kinetic-shadow hover:scale-105 transition-all">
                New Generation
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="group relative flex flex-col bg-surface-container-low rounded-xl overflow-hidden transition-all duration-300 hover:translate-y-[-4px] hover:shadow-[0_20px_40px_rgba(0,0,0,0.6)]"
                >
                  <div className={cn("relative aspect-video overflow-hidden", project.status === 'failed' && "grayscale opacity-40")}>
                    <img
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      src={project.thumbnail_url.startsWith('/') ? `${API_BASE_URL}${project.thumbnail_url}` : project.thumbnail_url}
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 right-4 flex gap-2">
                      <button
                        onClick={() => handleArchive(project.id)}
                        className="p-2 bg-white/10 backdrop-blur-md rounded-xl text-white hover:bg-primary hover:text-on-primary transition-all opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 duration-300"
                        title="Archive Project"
                      >
                        <History size={16} />
                      </button>
                    </div>

                    {/* Process/Interpolate Button Overlay for 'preprocessed' or 'uploaded' */}
                    {(project.status === 'preprocessed' || project.status === 'uploaded') && (
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4">
                        <button
                          onClick={() => handleInterpolate(project.id)}
                          className="bg-primary text-on-primary-fixed px-6 py-2 rounded-xl font-black uppercase tracking-widest text-[10px] kinetic-shadow hover:scale-110 active:scale-95 transition-all"
                        >
                          Start Synthesis
                        </button>
                        <span className="text-[8px] font-bold text-white/60 tracking-widest uppercase">Ready for {project.fps} FPS</span>
                      </div>
                    )}
                    {project.status === 'success' ? (
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <PlayCircle className="text-white" size={48} />
                      </div>
                    ) : project.status === 'processing' ? (
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3">
                        <Loader2 className="animate-spin text-primary" size={32} />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Processing</span>
                      </div>
                    ) : project.status === 'queued' ? (
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3">
                        <Loader2 className="animate-spin text-secondary" size={32} />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary">In Queue</span>
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <AlertCircle className="text-error" size={40} />
                      </div>
                    )}
                    {project.fps && (
                      <div className={cn(
                        "absolute top-3 right-3 px-2 py-1 text-[10px] font-black rounded-sm uppercase tracking-tighter",
                        project.fps >= 120 ? "bg-primary text-on-primary-fixed" : "bg-surface-container-highest text-on-surface"
                      )}>
                        {project.fps} FPS
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                      <div className="min-w-0 flex-1">
                        <h3 className={cn(
                          "font-bold text-sm tracking-tight transition-colors truncate pr-4",
                          project.status === 'failed' ? "text-on-surface-variant line-through" : "text-white group-hover:text-primary"
                        )}>
                          {project.title}
                        </h3>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1">
                          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                            {new Date(project.created_at).toLocaleDateString()}
                          </span>
                          <span className={cn(
                            "text-[10px] font-bold uppercase tracking-widest",
                            project.status === 'failed' ? "text-error" : project.status === 'processing' ? "text-primary" : "text-secondary"
                          )}>
                            {project.status === 'failed' ? 'Failed' : project.render_time || (project.status === 'processing' ? 'Calculating...' : 'Manual')}
                            {project.status !== 'failed' && project.status !== 'processing' && ' Render'}
                          </span>
                        </div>
                      </div>
                      <button className="text-outline hover:text-white transition-colors shrink-0">
                        <MoreVertical size={18} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "w-1.5 h-1.5 rounded-full",
                        project.status === 'success' ? "bg-emerald-500" : project.status === 'processing' ? "bg-primary animate-pulse" : "bg-error"
                      )}></span>
                      <span className={cn(
                        "text-[10px] font-bold uppercase tracking-widest",
                        project.status === 'success' ? "text-emerald-500" : project.status === 'processing' ? "text-primary" : "text-error"
                      )}>
                        {project.status === 'success' ? 'Success' : project.status === 'processing' ? 'Processing' : (project.error_message || 'Error occurred')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar (Job Config) */}
      <aside className="hidden xl:flex w-80 bg-surface-container/60 backdrop-blur-2xl border-l border-outline-variant/15 shadow-[-20px_0_40px_rgba(0,0,0,0.5)] flex-col p-6 overflow-y-auto custom-scrollbar">
        <div className="mb-8">
          <h2 className="text-[0.875rem] font-bold text-on-surface uppercase tracking-[0.2em] mb-1">Job Configuration</h2>
          <p className="text-on-surface-variant text-[11px] font-medium uppercase tracking-widest">Refine interpolation parameters</p>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-secondary font-bold">
              <Square size={16} />
              <span className="text-[0.875rem]">Resolution</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button className="bg-surface-container-highest py-2 text-[10px] font-bold uppercase tracking-widest rounded-md text-secondary border border-secondary/30">4K native</button>
              <button className="bg-surface-container-high py-2 text-[10px] font-bold uppercase tracking-widest rounded-md text-on-surface-variant hover:text-white transition-colors">1080p hd</button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-on-surface-variant">
              <Sliders size={16} />
              <span className="text-[0.875rem]">Motion Vectors</span>
            </div>
            <div className="h-1 bg-surface-container-highest rounded-full overflow-hidden">
              <div className="w-[70%] h-full bg-gradient-to-r from-secondary to-primary"></div>
            </div>
            <div className="flex justify-between text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
              <span>Precision</span>
              <span className="text-secondary">High (0.8)</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-on-surface-variant">
              <Save size={16} />
              <span className="text-[0.875rem]">Output</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-3 bg-surface-container-high rounded-lg group hover:bg-surface-container-highest transition-all cursor-pointer">
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant group-hover:text-white">Format</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-primary">ProRes 4444</span>
              </div>
            </div>
          </div>
        </div>

        <button className="mt-auto bg-gradient-to-r from-secondary-container to-secondary py-4 rounded-xl text-xs font-black uppercase tracking-[0.2em] text-white kinetic-shadow active:opacity-80 transition-all">
          Initialize Render
        </button>
      </aside>
    </div >
  );
}
