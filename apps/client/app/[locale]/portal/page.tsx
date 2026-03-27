"use client";

import { Button, Heading, Text } from '@sinachi/ui';
import { TrendingUp, Activity, Users, ShieldCheck, ArrowUpRight, History, Plus } from 'lucide-react';
import { useQueryState } from 'nuqs';
import { modalParsers } from '../../../components/modals/config';

/**
 * 🧬 Component-Driven Sinachi Dashboard
 * -------------------------------------
 * All typography is now powered by Heading and Text components.
 * 1. font-heading: Plus Jakarta Sans
 * 2. font-sans: Inter
 */
export default function Home() {
  const [, setAppointment] = useQueryState('appointment', modalParsers.appointment);
  const [, setView] = useQueryState('view', modalParsers.view);

  const handleNewAppointment = () => setAppointment('new');
  const handleGenerateReport = () => setView('diagnostic');

  return (
    <div className="flex flex-col gap-6">
      
      {/* 🚀 Header: Semantic Heading Migration */}
      <div className="flex flex-col gap-1 border-b border-border/5 pb-6">
        <div className="flex items-center gap-3">
           <div className="w-8 h-8 rounded-full bg-brand-primary p-2 flex items-center justify-center shadow-lg">
              <Activity size={14} className="text-white" />
           </div>
           <Heading variant="h5" as="h1" className="uppercase tracking-tight text-foreground">
              Main Dashboard
           </Heading>
        </div>
        <Text variant="muted" className="text-[11px] font-bold opacity-60">
           Welcome back, Dr. Sinachi. <span className="text-brand-primary">12 Appointments</span> pending verification.
        </Text>
      </div>

      {/* 📊 Global Actions Cluster */}
      <div className="flex items-center justify-between px-1">
        <TypographyLabel>Global Analytics</TypographyLabel>
        <Button onClick={handleNewAppointment} size="sm" className="h-8 rounded-xl bg-brand-primary text-white text-[9px] font-black uppercase tracking-widest border-none shadow-premium hover:scale-105 transition-all">
          <Plus size={12} className="mr-2" /> New Appointment
        </Button>
      </div>

      {/* 🚀 Stats Cluster: High-Density Metric Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in duration-700">
        {[
          { label: 'Total Revenue', value: '$42,380', change: '+12.5%', icon: TrendingUp, color: 'text-brand-primary' },
          { label: 'Clinics Online', value: '154', change: '+4 Today', icon: Activity, color: 'text-brand-secondary' },
          { label: 'Registered Patients', value: '12,482', change: '+340', icon: Users, color: 'text-success' },
          { label: 'Verifications', value: '28', change: 'Urgent', icon: ShieldCheck, color: 'text-brand-accent' }
        ].map((metric) => (
          <div key={metric.label} className="bg-surface/50 border border-border/60 p-5 rounded-3xl group hover:shadow-premium hover:-translate-y-1 hover:border-brand-primary/40 transition-all cursor-pointer relative overflow-hidden">
             <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/5 rounded-full blur-2xl -translate-y-12 translate-x-12" />
             
             <div className="flex items-center justify-between mb-6 relative z-10">
                <div className={`p-2 rounded-xl bg-surface border border-border shadow-sm group-hover:scale-110 transition-transform ${metric.color}`}>
                   <metric.icon size={16} strokeWidth={2.5} />
                </div>
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface border border-border/60 shadow-sm">
                   <Text variant="tiny" className="text-brand-primary font-black uppercase">{metric.change}</Text>
                </div>
             </div>
             
             <div className="relative z-10">
                <TypographyLabel className="opacity-40">{metric.label}</TypographyLabel>
                <div className="flex items-baseline gap-2">
                   <Heading variant="h4" className="text-2xl font-black text-foreground tracking-tighter">{metric.value}</Heading>
                   <ArrowUpRight size={14} className="text-text-muted opacity-20" />
                </div>
             </div>
          </div>
        ))}
      </div>

      {/* 🏛️ Secondary Workspace: Border-Defined Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-2">
        
        {/* Practice Heartbeat (Industrial Panel) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
           <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-4">
                 <TypographyLabel>Practice Heartbeat</TypographyLabel>
                 <Text variant="tiny" className="opacity-30 uppercase tracking-widest">(Real-time)</Text>
              </div>
           </div>
           
           <div className="bg-surface/50 border border-border/60 rounded-3xl p-5 shadow-sm space-y-1">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between py-4 border-b border-border/20 last:border-0 hover:bg-surface/80 px-4 rounded-2xl transition-all cursor-pointer group">
                   <div className="flex items-center gap-5">
                      <div className="w-10 h-10 rounded-xl bg-surface border border-border flex items-center justify-center text-brand-primary shadow-sm group-hover:scale-105 transition-transform">
                         <span className="text-sm font-black tracking-tighter opacity-40">0{i}</span>
                      </div>
                      <div className="flex flex-col">
                         <Heading variant="h6" className="text-[13px] font-extrabold group-hover:text-brand-primary transition-colors">Consultation #{i}79</Heading>
                         <Text variant="body-small" className="opacity-60 font-bold">Dr. Connor Jacob</Text>
                      </div>
                   </div>
                   <div className="flex items-center gap-8">
                      <div className="text-right hidden sm:block">
                         <Text variant="tiny" className="font-black text-foreground uppercase tracking-widest">09:30 AM</Text>
                      </div>
                      <History size={16} className="text-text-muted/20" />
                   </div>
                </div>
              ))}
           </div>
        </div>

        {/* AI Action Panel (Gradients + Typography Components) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
           <div className="flex items-center justify-between px-2">
              <TypographyLabel>AI Diagnostics</TypographyLabel>
           </div>

           <div className="bg-gradient-to-br from-brand-primary via-brand-secondary to-brand-accent p-8 rounded-3xl text-white shadow-premium min-h-[420px] flex flex-col relative group overflow-hidden border border-white/20">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-[80px] -translate-y-24 translate-x-24" />
              
              <div className="relative z-10 flex flex-col gap-6 h-full">
                 <div className="flex flex-col gap-2">
                    <Text variant="tiny" className="font-black uppercase tracking-[0.3em] text-white/60">Insights Portal (V1)</Text>
                    <Heading variant="h4" className="text-2xl font-black tracking-tighter leading-tight uppercase text-white">Patient AI Diagnostics</Heading>
                 </div>

                 <div className="space-y-3">
                    {[
                      { name: 'Symptom Analyzer', value: '42 Requests', status: 'Active' },
                      { name: 'Risk Scoring', value: '12 Elevated', status: 'Alert' },
                      { name: 'Medication Check', value: '0 Conflicts', status: 'Clear' }
                    ].map((insight) => (
                      <div key={insight.name} className="bg-white/10 backdrop-blur-3xl border border-white/30 p-4 rounded-2xl hover:bg-white/20 transition-all cursor-pointer group/insight">
                         <div className="flex justify-between items-start mb-1">
                            <Heading variant="h6" className="text-[12px] uppercase tracking-tighter text-white">{insight.name}</Heading>
                            <span className="text-[8px] font-black uppercase tracking-widest bg-white/20 px-2 py-1 rounded-lg border border-white/10 text-white">{insight.status}</span>
                         </div>
                         <Text variant="tiny" className="text-white/60 font-bold uppercase">{insight.value}</Text>
                      </div>
                    ))}
                 </div>

                 <div className="mt-auto pt-6 border-t border-white/10">
                    <Button onClick={handleGenerateReport} size="lg" className="w-full bg-white text-brand-primary font-black py-4 rounded-2xl shadow-xl hover:scale-105 transition-all text-[9px] uppercase tracking-[0.2em] border-none">Generate Full Report</Button>
                 </div>
              </div>
           </div>
        </div>
      </div>

    </div>
  );
}

/** 🏷️ Inner Label Utility for Industrial Hierarchy */
function TypographyLabel({ children, className = "" }: { children: React.ReactNode, className?: string }) {
   return (
      <Text 
         variant="tiny" 
         className={`text-[11px] font-black text-foreground uppercase tracking-widest leading-none bg-surface/5 px-2 py-1 rounded-lg border border-border/10 ${className}`}
      >
         {children}
      </Text>
   );
}
