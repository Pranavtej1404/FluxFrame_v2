"use client";

import React from 'react';
import { MessageSquare, Video, Cpu, History, HelpCircle, LifeBuoy, Plus, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/src/lib/utils';

export const Sidebar = ({ mobile, onClose }: { mobile?: boolean, onClose?: () => void }) => {
  const pathname = usePathname();

  const menuItems = [
    { name: 'AI Chat', icon: MessageSquare, path: '/chat' },
    { name: 'Library', icon: Video, path: '/library' },
    { name: 'Processing', icon: Cpu, path: '/processing' },
    { name: 'Archive', icon: History, path: '/archive' },
  ];

  return (
    <aside className={cn(
      "h-full w-64 bg-surface-container-low border-r border-outline-variant/15 flex flex-col p-4 gap-y-2 z-40",
      mobile ? "fixed inset-0 pt-4" : "fixed left-0 top-16 h-[calc(100vh-64px)]"
    )}>
      {mobile && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-on-surface-variant hover:bg-surface-container-highest/50 rounded-md transition-all"
        >
          <X size={20} />
        </button>
      )}
      <div className="px-4 py-6 mb-4 flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
        <div>
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Interpolation Engine</p>
          <p className="text-[10px] text-primary font-medium tracking-widest">V2.4 Kinetic</p>
        </div>
      </div>

      <nav className="flex flex-col gap-y-1">
        {menuItems.map((item) => (
          <Link
            key={item.name}
            href={item.path}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-200 group",
              pathname === item.path
                ? "text-primary bg-surface-container-highest translate-x-1"
                : "text-on-surface-variant hover:text-white hover:bg-surface-container-highest hover:translate-x-1"
            )}
          >
            <item.icon size={18} />
            <span className="text-sm font-medium uppercase tracking-widest">{item.name}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-y-1 pt-4 border-t border-outline-variant/10">
        <button className="w-full bg-gradient-to-br from-primary to-primary-dim text-on-primary-fixed py-3 rounded-md text-xs font-bold uppercase tracking-widest mb-4 kinetic-shadow hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2">
          <Plus size={16} />
          New Project
        </button>
        <Link href="#" className="flex items-center gap-3 px-4 py-2 text-on-surface-variant hover:text-white text-xs font-medium uppercase tracking-widest transition-all">
          <HelpCircle size={14} />
          Documentation
        </Link>
        <Link href="#" className="flex items-center gap-3 px-4 py-2 text-on-surface-variant hover:text-white text-xs font-medium uppercase tracking-widest transition-all">
          <LifeBuoy size={14} />
          Support
        </Link>

        <div className="mt-4 p-3 rounded-xl bg-surface-container-low border border-outline-variant/10">
          <div className="flex justify-between items-center text-[10px] uppercase tracking-wider text-on-surface-variant mb-2">
            <span>Credits</span>
            <span className="text-primary">84 / 100</span>
          </div>
          <div className="h-1 bg-surface-container-highest rounded-full overflow-hidden">
            <div className="h-full bg-primary w-[84%]"></div>
          </div>
        </div>
      </div>
    </aside>
  );
};
