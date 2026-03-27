"use client";

import { 
  Search, 
  Bell, 
  HelpCircle, 
  MessageSquare,
  Languages,
  Sparkles
} from 'lucide-react';
import { Breadcrumbs } from './Breadcrumbs';
import { ThemeToggle } from '../theme/ThemeToggle';

/**
 * 🏛️ Solid-Locked Header (56px)
 * ------------------------------
 * Architectural Definition: Strong border-b border-border.
 * Refined search and actions with industrial spacing.
 */
export function Header() {
  return (
    <header className="h-[56px] min-h-[56px] border-b border-border bg-surface/30 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-[85] transition-all duration-300">
      
      {/* 🧭 Left: Structural Breadcrumbs */}
      <div className="flex items-center gap-4">
         <div className="flex items-center text-[10px] font-black tracking-widest uppercase text-text-muted/60 animate-in fade-in duration-700">
            <Breadcrumbs />
         </div>
      </div>

      {/* 🚀 Right: Compact Action Ecology */}
      <div className="flex items-center gap-2">
        
        {/* Global Search (Compact Precision) */}
        <div className="hidden xl:flex items-center bg-surface/30 hover:bg-surface/50 px-4 py-1.5 rounded-xl border border-border transition-all min-w-[320px] group mr-4">
           <Search size={14} className="mr-3 text-text-muted/60 group-focus-within:text-brand-primary transition-colors" />
           <input 
             type="text" 
             placeholder="Search with Sinachi AI..." 
             className="bg-transparent border-none outline-none w-full text-[11px] font-bold text-foreground placeholder:text-text-muted/20 tracking-tight" 
           />
           <Sparkles size={10} className="text-brand-accent ml-2 opacity-50" />
        </div>

        <div className="flex items-center gap-1.5 pl-6 border-l border-border">
           
           <button title="Multi-language Suite" className="w-9 h-9 flex items-center justify-center rounded-xl bg-surface/40 hover:bg-brand-primary/10 text-text-muted hover:text-brand-primary transition-all border border-border">
              <Languages size={15} />
           </button>

           <div className="scale-75 opacity-90 transition-opacity">
              <ThemeToggle />
           </div>

           <button title="Notifications" className="w-9 h-9 flex items-center justify-center rounded-full bg-surface/40 hover:bg-brand-primary/10 text-text-muted hover:text-brand-primary transition-all relative group border border-border">
              <Bell size={15} />
              <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-brand-accent rounded-full border-2 border-surface shadow-glow-accent" />
           </button>

           <button title="Messages" className="w-9 h-9 flex items-center justify-center rounded-full bg-surface/40 hover:bg-brand-primary/10 text-text-muted hover:text-brand-primary transition-all border border-border">
              <MessageSquare size={15} />
           </button>

           <button title="Help Center" className="w-9 h-9 flex items-center justify-center rounded-full bg-surface/40 hover:bg-brand-primary/10 text-text-muted hover:text-brand-primary transition-all border border-border">
              <HelpCircle size={15} />
           </button>

        </div>
      </div>

    </header>
  );
}
