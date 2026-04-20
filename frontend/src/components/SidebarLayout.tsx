"use client";

import React from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { cn } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export function SidebarLayout({
  children,
  isSidebarOpen,
  setIsSidebarOpen
}: {
  children: React.ReactNode,
  isSidebarOpen: boolean,
  setIsSidebarOpen: (open: boolean) => void
}) {
  const pathname = usePathname();
  const isAuthPage = pathname === '/login';
  const isLandingPage = pathname === '/';

  const showSidebar = !isAuthPage && !isLandingPage;

  return (
    <div className="flex flex-1 relative overflow-x-hidden">
      {showSidebar && (
        <>
          {/* Desktop Sidebar */}
          <div className="hidden md:block">
            <Sidebar />
          </div>

          {/* Mobile Sidebar (Drawer) */}
          <AnimatePresence>
            {isSidebarOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsSidebarOpen(false)}
                  className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[45] md:hidden"
                />
                <motion.div
                  initial={{ x: -256 }}
                  animate={{ x: 0 }}
                  exit={{ x: -256 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  className="fixed left-0 top-0 bottom-0 w-64 z-[50] md:hidden"
                >
                  <Sidebar mobile onClose={() => setIsSidebarOpen(false)} />
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </>
      )}
      <main className={cn(
        "flex-1 flex flex-col min-h-screen w-full transition-all duration-300",
        showSidebar ? "md:pl-64 pt-16" : (!isAuthPage ? "pt-16" : "")
      )}>
        {children}
      </main>
    </div>
  );
}
