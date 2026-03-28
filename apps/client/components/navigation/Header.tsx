"use client";

import {
   MagnifyingGlass,
   Bell,
   Question,
   ChatTeardropText,
   Translate,
   Sparkle,
   List
} from '@phosphor-icons/react';
import { Breadcrumbs } from './Breadcrumbs';
import { ThemeToggle } from '../theme/ThemeToggle';
import { useSidebarStore } from '../../store/sidebarStore';

export function Header() {
   const { toggleMobile } = useSidebarStore();

   return (
      <header className="h-[56px] min-h-[56px] border-b border-border bg-surface/30 backdrop-blur-xl flex items-center justify-between px-4 sm:px-8 sticky top-0 z-[85] transition-all duration-300">

         {/* 🧭 Left: Structural Breadcrumbs */}
         <div className="flex items-center gap-4">
            <button 
               onClick={toggleMobile}
               className="lg:hidden p-2 hover:bg-brand-primary/10 rounded-xl transition-all text-text-muted hover:text-brand-primary"
            >
               <List size={22} weight="bold" />
            </button>
            <div className="hidden sm:flex items-center text-[10px] font-semibold tracking-widest uppercase text-text-muted/60 animate-in fade-in duration-700">
               <Breadcrumbs />
            </div>
         </div>

         {/* 🚀 Right: Compact Action Ecology */}
         <div className="flex items-center gap-3">

            {/* Global Search (Compact Precision) */}
            <div className="hidden md:flex items-center bg-surface/30 hover:bg-surface/50 px-5 py-2 rounded-2xl border border-border transition-all min-w-[420px] group mr-4">
               <MagnifyingGlass size={18} className="mr-3 text-text-muted/60 group-focus-within:text-brand-primary transition-colors" />
               <input
                  type="text"
                  placeholder="Search with Sinachi AI..."
                  className="bg-transparent border-none outline-none w-full text-[13px] font-medium text-foreground placeholder:text-text-muted/60 tracking-tight"
               />
               <Sparkle size={14} className="text-brand-accent ml-2 opacity-70 group-hover:opacity-100 transition-opacity" />
            </div>

            <div className="flex items-center gap-2 pl-6 border-l border-border">

               <button title="Multi-language Suite" className="w-[42px] h-[42px] flex items-center justify-center rounded-xl bg-surface/40 hover:bg-brand-primary/10 text-text-muted hover:text-brand-primary transition-all border border-border">
                  <Translate size={20} />
               </button>

               <div className="scale-90 opacity-100 transition-opacity">
                  <ThemeToggle />
               </div>

               <button title="Notifications" className="w-[42px] h-[42px] flex items-center justify-center rounded-xl bg-surface/40 hover:bg-brand-primary/10 text-text-muted hover:text-brand-primary transition-all relative group border border-border">
                  <Bell size={20} />
                  <div className="absolute -top-1.5 -right-1.5 flex items-center justify-center min-w-[20px] h-[20px] px-1.5 bg-brand-accent text-white text-[10px] font-bold rounded-full border-2 border-surface shadow-glow-accent">
                     3
                  </div>
               </button>

               <button title="Messages" className="w-[42px] h-[42px] flex items-center justify-center rounded-xl bg-surface/40 hover:bg-brand-primary/10 text-text-muted hover:text-brand-primary transition-all border border-border">
                  <ChatTeardropText size={20} />
               </button>

               <button title="Help Center" className="w-[42px] h-[42px] flex items-center justify-center rounded-xl bg-surface/40 hover:bg-brand-primary/10 text-text-muted hover:text-brand-primary transition-all border border-border">
                  <Question size={20} />
               </button>

            </div>
         </div>

      </header>
   );
}
