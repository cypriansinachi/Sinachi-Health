"use client";

import React from 'react';
import { Sidebar } from '../../../components/navigation/Sidebar';
import { Header } from '../../../components/navigation/Header';
import { MobileSidebar } from '../../../components/navigation/MobileSidebar';
import { SinachiAIWidget } from '../../../components/ai/SinachiAIWidget';


export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden font-sans transition-colors duration-300 relative selection:bg-brand-primary/30">

      <Sidebar />
      <MobileSidebar />
      <main className="flex-1 flex flex-col min-w-0 transition-all duration-700 relative h-screen">

        <Header />
        <div className="flex-1 overflow-y-auto bg-transparent transition-colors duration-300 custom-scrollbar">
          <div className="p-5 max-w-[1720px] mx-auto animate-in fade-in zoom-in-95 duration-1000">
            {children}
            <SinachiAIWidget />
          </div>
        </div>
      </main>

    </div>
  );
}
