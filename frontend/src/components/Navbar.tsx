"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, Settings, Menu, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export const Navbar = ({ onMenuClick }: { onMenuClick?: () => void }) => {
  const pathname = usePathname();
  const isAuthPage = pathname === '/login';

  if (isAuthPage) return null;

  const navItems = [
    { name: 'Chat', path: '/chat' },
    { name: 'Library', path: '/library' },
    { name: 'Processing', path: '/processing' },
    { name: 'Pricing', path: '#' },
  ];

  return (
    <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl flex justify-between items-center px-4 md:px-8 h-16 shadow-[0_20px_40px_rgba(0,0,0,0.4)] border-b border-white/5">
      <div className="flex items-center gap-4 md:gap-8">
        <button
          onClick={onMenuClick}
          className="md:hidden p-2 text-on-surface-variant hover:bg-surface-container-highest/50 transition-all rounded-md"
        >
          <Menu size={24} />
        </button>
        <Link href="/" className="text-lg md:text-xl font-black tracking-tighter text-white uppercase truncate">
          FrameGen AI
        </Link>
        <div className="hidden md:flex gap-6">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.path}
              className={cn(
                "text-sm font-medium tracking-tight transition-colors",
                pathname === item.path ? "text-primary border-b-2 border-primary pb-1" : "text-on-surface-variant hover:text-white"
              )}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 text-on-surface-variant hover:bg-surface-container-highest/50 transition-all rounded-md">
          <Bell size={20} />
        </button>
        <Link href="/settings" className={cn(
          "p-2 transition-all rounded-md",
          pathname === '/settings' ? "text-primary bg-surface-container-highest/50" : "text-on-surface-variant hover:bg-surface-container-highest/50"
        )}>
          <Settings size={20} />
        </Link>
        <Link href="/login" className="h-8 w-8 rounded-full bg-surface-container-highest flex items-center justify-center overflow-hidden border border-outline-variant/15">
          <img
            alt="User profile"
            src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop"
            referrerPolicy="no-referrer"
          />
        </Link>
      </div>
    </nav>
  );
};
