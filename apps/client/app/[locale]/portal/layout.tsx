"use client";

import React from 'react';
import { Sidebar } from '../../../components/navigation/Sidebar';
import { Header } from '../../../components/navigation/Header';

/**
 * 🏛️ Precision Sinachi Portal Layout
 * -----------------------------------
 * This redesign focuses on extreme information density and theme-awareness.
 * 1. Sidebar: 208px | 64px (Toggleable)
 * 2. Header: 56px baseline.
 * 3. Workspace: p-8 (High-Density)
 * Breadcrumbs are now EXCLUSIVELY in the Header to avoid redundancy.
 */
export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden font-sans transition-colors duration-300 relative selection:bg-brand-primary/30">
      
      {/* 🧭 Sync Navigation Sidebar (Toggleable Strip) */}
      <Sidebar />

      {/* ⚡ High-Density Main Perspective */}
      <main className="flex-1 flex flex-col min-w-0 transition-all duration-700 relative h-screen">
        
        {/* 🏔️ Industrial Header (56px sync) */}
        <Header />

        {/* 🗺️ Compact Dashboard Content: p-5 to prevent 'big' appearance */}
        <div className="flex-1 overflow-y-auto bg-transparent transition-colors duration-300 custom-scrollbar">
           <div className="p-5 max-w-[1720px] mx-auto animate-in fade-in zoom-in-95 duration-1000">
              {children}
           </div>
        </div>
      </main>

    </div>
  );
}
