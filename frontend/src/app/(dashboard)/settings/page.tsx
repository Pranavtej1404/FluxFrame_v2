"use client";

import React from 'react';
import { User, Terminal, Wallet, Settings2, Edit2, School, Zap, Key, Copy, Trash2, Moon, Sun, Monitor, Plus } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export default function SettingsPage() {
  return (
    <div className="flex-1 p-10 overflow-y-auto custom-scrollbar">
      <div className="mb-12">
        <h1 className="text-5xl font-extrabold tracking-tighter mb-2">Account Settings</h1>
        <p className="text-on-surface-variant max-w-2xl">Manage your FrameGen AI infrastructure, API integrations, and billing cycles.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-3">
          <nav className="flex flex-col gap-2">
            <SettingsNavItem icon={<User size={18} />} label="Profile" active />
            <SettingsNavItem icon={<Terminal size={18} />} label="API Access" />
            <SettingsNavItem icon={<Wallet size={18} />} label="Usage & Billing" />
            <SettingsNavItem icon={<Settings2 size={18} />} label="Preferences" />
          </nav>
        </aside>

        {/* Main Settings */}
        <section className="lg:col-span-9 space-y-12">
          {/* Profile */}
          <div className="p-8 bg-surface-container-low rounded-xl border border-outline-variant/10">
            <div className="mb-8">
              <h2 className="text-xl font-bold">Profile</h2>
              <p className="text-sm text-on-surface-variant">Your identity within the CSIT-B Dept ecosystem.</p>
            </div>
            
            <div className="flex flex-col md:flex-row gap-10 items-start">
              <div className="relative group">
                <img 
                  alt="User avatar" 
                  className="w-32 h-32 rounded-2xl object-cover border-2 border-primary/20" 
                  src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop"
                  referrerPolicy="no-referrer"
                />
                <button className="absolute -bottom-2 -right-2 bg-primary text-on-primary-fixed p-2 rounded-lg shadow-xl hover:scale-105 transition-transform">
                  <Edit2 size={14} />
                </button>
              </div>
              
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                <div className="flex flex-col gap-2">
                  <label className="text-[0.6875rem] uppercase tracking-widest text-on-surface-variant font-bold">Name</label>
                  <input className="bg-surface-container-high border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-secondary/40 transition-all text-on-surface" type="text" defaultValue="Alex Rivera" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[0.6875rem] uppercase tracking-widest text-on-surface-variant font-bold">Email Address</label>
                  <input className="bg-surface-container-high border-none rounded-lg px-4 py-3 focus:ring-2 focus:ring-secondary/40 transition-all text-on-surface" type="email" defaultValue="alex.rivera@csit-b.dept.edu" />
                </div>
                <div className="md:col-span-2 flex flex-col gap-2">
                  <label className="text-[0.6875rem] uppercase tracking-widest text-on-surface-variant font-bold">Department Branding</label>
                  <div className="flex items-center gap-3 bg-surface-container-lowest p-4 rounded-lg border border-primary/10">
                    <div className="w-10 h-10 bg-primary/10 rounded flex items-center justify-center text-primary">
                      <School size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">CSIT-B Dept Student</p>
                      <p className="text-xs text-on-surface-variant italic">Verified Institution Status</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Usage */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 p-8 bg-surface-container-low rounded-xl border border-outline-variant/10">
              <div className="flex justify-between items-end mb-8">
                <div>
                  <h2 className="text-xl font-bold">GPU Usage</h2>
                  <p className="text-sm text-on-surface-variant">Kinetic Interpolation Engine usage this month.</p>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-black text-primary">142</span>
                  <span className="text-on-surface-variant text-sm"> / 200 hrs</span>
                </div>
              </div>
              <div className="space-y-4">
                <div className="h-4 w-full bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary to-secondary w-[71%] rounded-full shadow-[0_0_15px_rgba(184,159,255,0.3)]"></div>
                </div>
                <div className="flex justify-between text-[0.6875rem] uppercase tracking-widest text-on-surface-variant font-bold">
                  <span>Cycle starts: Oct 01</span>
                  <span>71% Consumed</span>
                </div>
              </div>
            </div>
            
            <div className="p-8 bg-primary rounded-xl flex flex-col justify-between text-on-primary-fixed group cursor-pointer hover:shadow-[0_0_30px_rgba(184,159,255,0.2)] transition-all">
              <Zap size={32} />
              <div>
                <p className="font-bold text-lg leading-tight">Upgrade to V2.4 Kinetic</p>
                <p className="text-xs opacity-70 mt-1 uppercase tracking-wider">Unlimited GPU Priority</p>
              </div>
            </div>
          </div>

          {/* API Access */}
          <div className="p-8 bg-surface-container-low rounded-xl border border-outline-variant/10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-xl font-bold">API Access</h2>
                <p className="text-sm text-on-surface-variant">Integrate FrameGen AI into your custom pipelines.</p>
              </div>
              <button className="bg-surface-container-highest text-on-surface px-6 py-2.5 rounded-lg border border-outline-variant/20 hover:bg-surface-container-high transition-all flex items-center gap-2 text-sm font-semibold">
                <Plus size={16} />
                <span>Generate Secret Key</span>
              </button>
            </div>
            
            <div className="space-y-4">
              <ApiKeyItem name="Production_Main_Key" keyStr="fg_live_••••••••••••••••••••3a9c" />
              <ApiKeyItem name="Staging_Testing_01" keyStr="fg_test_••••••••••••••••••••7e21" />
            </div>
          </div>

          {/* Preferences */}
          <div className="p-8 bg-surface-container-low rounded-xl border border-outline-variant/10">
            <h2 className="text-xl font-bold mb-8">System Preferences</h2>
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Email Notifications</p>
                  <p className="text-sm text-on-surface-variant">Notify me when a rendering job finishes.</p>
                </div>
                <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-primary transition-colors focus:outline-none ring-2 ring-primary/20 ring-offset-2 ring-offset-background">
                  <span className="translate-x-6 inline-block h-4 w-4 transform rounded-full bg-white transition-transform"></span>
                </button>
              </div>
              
              <div className="flex flex-col gap-4">
                <div>
                  <p className="font-semibold">Visual Theme</p>
                  <p className="text-sm text-on-surface-variant">Switch between appearance modes.</p>
                </div>
                <div className="grid grid-cols-3 gap-3 p-1 bg-surface-container-lowest rounded-xl">
                  <ThemeOption icon={<Moon size={14} />} label="Dark" active />
                  <ThemeOption icon={<Sun size={14} />} label="Light" />
                  <ThemeOption icon={<Monitor size={14} />} label="System" />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 flex justify-end gap-4 border-t border-outline-variant/10">
            <button className="px-8 py-3 rounded-lg text-on-surface-variant hover:text-on-surface transition-colors font-semibold">Discard Changes</button>
            <button className="px-10 py-3 rounded-lg bg-gradient-to-r from-primary to-primary-container text-on-primary-fixed font-bold shadow-[0_0_20px_rgba(184,159,255,0.3)] hover:scale-[1.02] active:scale-95 transition-all">Save All Changes</button>
          </div>
        </section>
      </div>
    </div>
  );
}

function SettingsNavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all",
      active ? "bg-surface-container-highest text-primary" : "text-on-surface-variant hover:bg-surface-container-high"
    )}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

function ApiKeyItem({ name, keyStr }: { name: string, keyStr: string }) {
  return (
    <div className="flex items-center justify-between p-4 bg-surface-container-lowest rounded-lg group">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-secondary/10 rounded flex items-center justify-center text-secondary">
          <Key size={18} />
        </div>
        <div>
          <p className="text-sm font-medium">{name}</p>
          <code className="text-xs text-on-surface-variant">{keyStr}</code>
        </div>
      </div>
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button className="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors">
          <Copy size={14} />
        </button>
        <button className="p-2 hover:bg-error/10 rounded-lg text-error transition-colors">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

function ThemeOption({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button className={cn(
      "flex items-center justify-center gap-2 py-3 rounded-lg transition-all",
      active ? "bg-surface-container-high text-primary border border-primary/20 shadow-lg" : "text-on-surface-variant hover:bg-surface-container-high"
    )}>
      {icon}
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}
