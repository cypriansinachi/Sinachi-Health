"use client";

import * as React from 'react';
import { 
  Sparkle, 
  PaperPlaneRight, 
  X, 
  TrendUp,
  Pulse,
  Lightning,
  MagnifyingGlass,
  DotsThree,
  User
} from '@phosphor-icons/react';
import { Heading, Text, cn } from '@sinachi/ui';

/** ✨ Sinachi AI Logo: Premium Concave Star with Mesh Gradient */
function SinachiAILogo({ className, variant = "gradient" }: { className?: string, variant?: "gradient" | "white" }) {
  return (
    <div className={cn("relative flex items-center justify-center translate-y-[-1px]", className)}>
        {/* Glow Layer */}
        {variant === "gradient" && (
            <div className="absolute inset-0 bg-brand-primary/20 blur-[12px] rounded-full animate-pulse" />
        )}
        
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full relative z-10 drop-shadow-sm">
            <path 
                d="M12 3C12 7.97056 16.0294 12 21 12C16.0294 12 12 16.0294 12 21C12 16.0294 7.97056 12 3 12C7.97056 12 12 7.97056 12 3Z" 
                fill={variant === "white" ? "white" : "url(#ai-gradient)"}
                className="animate-in fade-in zoom-in duration-1000"
            />
            <defs>
                <linearGradient id="ai-gradient" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#006D77" />
                    <stop offset="0.5" stopColor="#83C5BE" />
                    <stop offset="1" stopColor="#FF6B6B" />
                </linearGradient>
            </defs>
        </svg>
    </div>
  );
}

/** 🩺 Sinachi AI Widget: High-Density Medical Companion */
export function SinachiAIWidget() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [showPreview, setShowPreview] = React.useState(false);

  return (
    <div className="fixed bottom-8 right-8 z-[100] flex flex-col items-end gap-5 pointer-events-none">
      
      {/* 🔮 Contextual Hover Card: "Medical Insight Discovery" */}
      {!isOpen && showPreview && (
        <div className="pointer-events-auto transform animate-in fade-in zoom-in-95 slide-in-from-bottom-6 duration-500 ease-out-quint origin-bottom-right">
          <div className="w-[340px] bg-zinc-900 border border-white/10 rounded-[32px] p-7 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/10 to-transparent opacity-50 transition-opacity group-hover:opacity-100" />
            
            <div className="flex items-center gap-3 mb-5 relative z-10">
              <div className="w-9 h-9 rounded-xl bg-brand-primary/20 flex items-center justify-center text-brand-primary shadow-glow-primary animate-pulse">
                <Sparkle size={20} weight="fill" />
              </div>
              <div>
                <Heading variant="h6" className="text-white text-sm font-black tracking-tight">Sinachi AI Advisor</Heading>
                <Text variant="tiny" className="text-white/30 font-black uppercase tracking-[0.2em] text-[8px]">Available Analysis</Text>
              </div>
            </div>
            
            <Text className="text-white/70 text-xs leading-relaxed mb-6 font-medium">
              I've summarized your latest diagnostic trends. Click to see the full correlation report.
            </Text>

            <div className="flex flex-col gap-2.5 mb-7 relative z-10">
              <QuickInsight icon={TrendUp} label="Risk assessment" value="Minimal" color="text-success" />
              <QuickInsight icon={Pulse} label="Organ efficiency" value="98%" color="text-brand-primary" />
              <QuickInsight icon={Lightning} label="Metabolic Peak" value="High" color="text-brand-accent" />
            </div>

            {/* Decorative arrow */}
            <div className="absolute bottom-[-6px] right-8 w-3 h-3 bg-zinc-900 rotate-45 border-r border-b border-white/10" />
          </div>
        </div>
      )}

      {/* 🚀 Main persistent drawer: "The Ledger" */}
      {isOpen && (
        <div className="pointer-events-auto w-[440px] max-w-[95vw] h-[680px] max-h-[85vh] bg-surface border border-border/80 rounded-[40px] shadow-premium flex flex-col overflow-hidden animate-in fade-in zoom-in-95 slide-in-from-bottom-12 duration-700 ease-out-quint ring-1 ring-black/5">
          <div className="p-7 border-b border-border/60 flex items-center justify-between bg-surface-muted/30 backdrop-blur-md">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 flex items-center justify-center shadow-inner overflow-hidden">
                <SinachiAILogo className="w-9 h-9" />
              </div>
              <div>
                <Heading variant="h6" className="text-base font-black text-foreground tracking-tight">Sinachi AI</Heading>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                  <Text variant="tiny" className="opacity-40 font-black uppercase tracking-widest text-[9px]">Medical Ledger Active</Text>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2.5 hover:bg-surface rounded-xl text-text-muted/40 transition-all"><MagnifyingGlass size={20} /></button>
              <button className="p-2.5 hover:bg-surface rounded-xl text-text-muted/40 transition-all"><DotsThree size={20} weight="bold" /></button>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2.5 hover:bg-surface rounded-xl text-text-muted/40 transition-all hover:text-error ml-2"
              >
                <X size={22} weight="bold" />
              </button>
            </div>
          </div>

          <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto custom-scrollbar bg-surface/50">
            {/* Message 1: Patient (You) */}
            <div className="flex gap-4 items-start max-w-[90%] animate-in fade-in slide-in-from-left-4 duration-500">
               <div className="w-8 h-8 rounded-lg bg-surface-muted border border-border flex items-center justify-center shrink-0">
                  <User size={16} weight="bold" className="text-text-muted/40" />
               </div>
               <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                     <Text variant="body-small" className="font-bold text-foreground text-[11px]">You</Text>
                     <Text variant="tiny" className="opacity-20">10:42 AM</Text>
                  </div>
                  <div className="bg-surface-muted/50 border border-border/40 p-4 rounded-2xl rounded-tl-none">
                     <Text variant="body-small" className="text-foreground/80 leading-relaxed font-semibold text-[12px]">
                        Can you analyze my recent brain records? I'm feeling some fatigue lately.
                     </Text>
                  </div>
               </div>
            </div>

            {/* Message 2: Sinachi AI */}
            <div className="flex gap-4 items-start max-w-[90%] ml-auto flex-row-reverse animate-in fade-in slide-in-from-right-4 duration-700 delay-300">
               <div className="w-9 h-9 rounded-xl bg-brand-primary/10 flex items-center justify-center shrink-0 overflow-hidden">
                  <SinachiAILogo className="w-6 h-6" />
               </div>
               <div className="flex flex-col gap-2 items-end text-right">
                  <div className="flex items-center gap-2">
                     <Text variant="tiny" className="opacity-20">10:43 AM</Text>
                     <Text variant="body-small" className="font-bold text-brand-primary text-[11px]">Sinachi AI</Text>
                  </div>
                  <div className="bg-brand-primary/5 border border-brand-primary/10 p-5 rounded-2xl rounded-tr-none flex flex-col gap-4">
                     <Text variant="body-small" className="text-foreground/80 leading-relaxed font-semibold text-[12px]">
                        Based on your latest MRI and metabolic trends, I've highlighted potential areas for optimization. Let's look at the cortical density.
                     </Text>
                     <div className="aspect-video w-full max-w-[280px] rounded-xl overflow-hidden border border-brand-primary/20 shadow-inner group/img relative cursor-pointer">
                        <img src="https://images.unsplash.com/photo-1559757175-5700dde675bc?w=400" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                        <div className="absolute inset-0 bg-brand-primary/10 mix-blend-overlay" />
                     </div>
                  </div>
               </div>
            </div>
          </div>

          <div className="p-7 pt-4 bg-surface/50 backdrop-blur-sm">
            <div className="flex items-center bg-surface border border-border-60 overflow-hidden rounded-[2rem] pl-6 pr-3 py-3 group focus-within:border-brand-primary/50 focus-within:ring-4 focus-within:ring-brand-primary/5 transition-all shadow-premium">
              <input 
                type="text" 
                placeholder="Ask Sinachi AI anything..." 
                className="bg-transparent border-none outline-none text-sm text-foreground placeholder:text-text-muted/30 w-full font-bold"
              />
              <button className="bg-brand-primary p-4 rounded-[1.25rem] text-white shadow-glow-primary hover:scale-[1.05] active:scale-95 transition-all">
                <PaperPlaneRight size={22} weight="fill" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🔘 The Premium Trigger: "Intelligence Hub" */}
      <button 
        className="pointer-events-auto"
        onMouseEnter={() => !isOpen && setShowPreview(true)}
        onMouseLeave={() => setShowPreview(false)}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className={cn(
          "w-16 h-16 rounded-[24px] flex items-center justify-center relative transition-all duration-700 hover:scale-110 active:scale-90 overflow-hidden group",
          isOpen ? "bg-surface shadow-premium rotate-90" : "bg-gradient-to-br from-[#006D77] via-[#83C5BE] to-[#FF6B6B] shadow-glow-primary animate-gradient"
        )}>
          {isOpen ? (
            <X size={26} weight="bold" className="text-brand-primary" />
          ) : (
            <>
              <SinachiAILogo variant="white" className="w-10 h-10 relative z-10 transition-transform duration-500 group-hover:scale-125" />
              <div className="absolute inset-0 bg-white/30 blur-[20px] animate-pulse rounded-[24px] transition-opacity group-hover:opacity-0" />
            </>
          )}
        </div>
      </button>

    </div>
  );
}

function QuickInsight({ icon: Icon, label, value, color }: any) {
  return (
    <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/5 border border-white/5 group hover:bg-white/10 transition-all">
      <div className="flex items-center gap-3">
        <div className={cn("p-1.5 rounded-lg bg-white/5", color)}>
           <Icon size={14} weight="bold" />
        </div>
        <span className="text-[9px] font-black uppercase text-white/40 tracking-[0.2em]">{label}</span>
      </div>
      <span className={cn("text-[10px] font-black uppercase tracking-widest", color)}>{value}</span>
    </div>
  );
}
