"use client";

import { Button, Heading, Text } from '@sinachi/ui';
import { 
  Activity, Users, ShieldCheck, 
  History, Plus, Heart, 
  Droplets, Zap, Eye, Pill, Clock, 
  Brain, Sparkles, Send, 
  Search, MoreHorizontal
} from 'lucide-react';
import { useQueryState } from 'nuqs';
import { modalParsers } from '../../../components/modals/config';

/**
 * 🩺 Refined Sinachi Diagnostic Dashboard
 * --------------------------------------------------
 * Clinical Layout + Jobber Style Maturity (16px/20px radius, subtle borders, workflow cards)
 */
export default function Home() {
  const [, setAppointment] = useQueryState('appointment', modalParsers.appointment);
  const [, setView] = useQueryState('view', modalParsers.view);

  const handleNewAppointment = () => setAppointment('new');

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 min-h-screen pb-20 max-w-[1680px] mx-auto">
      
      {/* 🏥 Left Perspective: Clinical Workspace (8/12) */}
      <div className="xl:col-span-8 flex flex-col gap-8">
        
        {/* 🏔️ Greeting Header */}
        <div className="flex items-center justify-between border-b border-border/10 pb-6">
          <div className="flex flex-col gap-1">
            <Text variant="tiny" className="font-bold uppercase tracking-widest text-text-muted opacity-60">Monday, July 28</Text>
            <Heading variant="h4" as="h1" className="font-extrabold tracking-tight text-foreground flex items-center gap-3">
               Good Morning, Monica! 👋
            </Heading>
          </div>
          <Button 
            onClick={handleNewAppointment} 
            size="sm" 
            className="rounded-xl h-10 px-6 bg-brand-primary text-white text-[11px] font-black uppercase tracking-widest border-none shadow-premium hover:scale-105 transition-all"
          >
            <Plus size={16} className="mr-2" /> New Appointment
          </Button>
        </div>

        {/* 🧬 History of Diagnosis (Mature Style) */}
        <div className="bg-surface/40 border border-border/60 rounded-[20px] p-10 relative overflow-hidden group shadow-sm hover:shadow-premium transition-all">
           <div className="absolute top-10 right-10 flex items-center gap-2 z-20">
              <Button variant="outline" size="sm" className="rounded-xl h-9 text-[11px] font-bold uppercase tracking-wider bg-surface/80 border-border/40 backdrop-blur-md">
                <Clock size={14} className="mr-2" /> Today
              </Button>
           </div>
           
           <div className="flex items-center justify-between mb-10 relative z-20">
              <Heading variant="h5" className="font-black tracking-tight text-foreground">History of Diagnosis</Heading>
              <button onClick={() => setView('diagnostic')} className="text-brand-primary text-[10px] font-black uppercase tracking-[0.2em] border-b border-brand-primary/20 hover:border-brand-primary transition-all">
                 Review All Lab Reports
              </button>
           </div>
           
           <div className="flex flex-col lg:flex-row items-center gap-12 relative z-10">
              {/* Body Placeholder */}
              <div className="relative w-full max-w-[340px] aspect-[1/1.5] flex items-center justify-center p-4">
                 <div className="absolute inset-0 bg-brand-primary/5 rounded-full blur-[100px] animate-pulse" />
                 <svg viewBox="0 0 200 300" className="w-full h-full text-text-muted/10 drop-shadow-2xl">
                    <path fill="currentColor" d="M100 10 C 80 10, 70 25, 70 45 C 70 65, 80 80, 100 80 C 120 80, 130 65, 130 45 C 130 25, 120 10, 100 10 M70 85 L130 85 L140 150 L120 280 L80 280 L60 150 Z" />
                 </svg>
                 <Hotspot x="50%" y="15%" color="bg-brand-accent" label="Brain Optimization" type="Good" />
                 <Hotspot x="50%" y="42%" color="bg-brand-primary" label="Heart Rhythm" type="Normal" active />
                 <Hotspot x="55%" y="62%" color="bg-brand-secondary" label="Digestive System" type="Normal" />
                 <Hotspot x="42%" y="85%" color="bg-brand-primary" label="Leg Stability" type="Normal" />
              </div>

              {/* Detail Card overlay */}
              <div className="flex-1 w-full max-w-md bg-surface/80 backdrop-blur-3xl border border-white/10 rounded-[20px] p-8 shadow-premium relative z-10 animate-in slide-in-from-right-8 duration-1000">
                 <div className="flex items-center gap-5 mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary shadow-inner">
                       <Heart size={28} />
                    </div>
                    <div>
                       <Heading variant="h6" className="font-bold text-lg text-foreground">Heart Condition</Heading>
                       <Text variant="tiny" className="opacity-60 font-medium uppercase tracking-widest mt-0.5">Cardiology • Dr. Ronald Richards</Text>
                    </div>
                 </div>
                 <Text variant="body-small" className="opacity-70 leading-relaxed mb-8 text-[13px] font-medium text-foreground">
                    Coronary artery disease is a common condition that affects the major blood vessels that supply the heart muscle. Early detection helps in maintaining optimal vascular health.
                 </Text>
                 <div className="flex gap-4">
                    <div className="flex-1 h-20 rounded-2xl overflow-hidden bg-brand-primary/5 border border-border/20 group/img cursor-pointer">
                       <img src="https://images.unsplash.com/photo-1628595351029-c2bf17511435?w=200&h=150&fit=crop" className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="flex-1 h-20 rounded-2xl overflow-hidden bg-brand-primary/5 border border-border/20 group/img cursor-pointer">
                       <img src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=200&h=150&fit=crop" className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-500" />
                    </div>
                 </div>
              </div>
           </div>
        </div>

        {/* 💓 Health Overview (Workflow Style) */}
        <div className="flex flex-col gap-6">
           <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <Heading variant="h5" className="font-black tracking-tight text-foreground">Health Overview</Heading>
              <div className="flex bg-surface/40 p-1.5 rounded-2xl border border-border/20 backdrop-blur-md overflow-x-auto no-scrollbar w-full sm:w-auto">
                 {['Heart', 'Lungs', 'Stomach', 'Body', 'Eye'].map((tab, i) => (
                    <button key={tab} className={`px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${i === 0 ? 'bg-brand-primary text-white shadow-lg' : 'text-text-muted/60 hover:text-foreground'}`}>
                      {tab}
                    </button>
                 ))}
              </div>
           </div>

           <div className="flex flex-col md:flex-row bg-surface border border-border/60 rounded-[16px] overflow-hidden shadow-sm">
              <WorkflowField 
                icon={Heart} 
                label="Heart Rate" 
                value="120" 
                status="Normal" 
                color="border-brand-accent" 
                details={["Resting: 64bpm", "Peak: 142bpm"]}
              />
              <WorkflowField 
                icon={Droplets} 
                label="Blood Count" 
                value="80-90" 
                status="Good" 
                color="border-brand-primary" 
                details={["WBC: 7.2 k/uL", "RBC: 4.8 m/uL"]}
              />
              <WorkflowField 
                icon={Zap} 
                label="Glucose" 
                value="229" 
                status="Normal" 
                color="border-brand-secondary" 
                details={["Fasting: 92mg/dL", "A1C: 5.4%"]}
              />
              <WorkflowField 
                icon={Eye} 
                label="Hemoglobin" 
                value="56" 
                status="Low" 
                color="border-brand-primary" 
                last
                details={["HGB: 12.4 g/dL", "HCT: 38%"]}
              />
           </div>
        </div>

        {/* 💊 Your Prescriptions (Mature Style) */}
        <div className="flex flex-col gap-6">
           <div className="flex items-center justify-between">
              <Heading variant="h5" className="font-black tracking-tight text-foreground">Your Prescriptions</Heading>
              <Button variant="ghost" size="sm" className="text-brand-primary font-bold text-xs hover:bg-brand-primary/5">View Full List</Button>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <PrescriptionCard 
                name="Paracetamol - 500mg" 
                instruction="1 tablet every day for 2 weeks" 
                times={{ morning: true, afternoon: true, evening: true }}
              />
              <PrescriptionCard 
                name="Liquifying - 450ml" 
                instruction="1 teaspoon every day for 2 weeks" 
                times={{ morning: true, afternoon: false, evening: true }}
              />
           </div>
        </div>

      </div>

      {/* 🔮 Right Perspective: Intelligence & Appointments (4/12) */}
      <div className="xl:col-span-4 flex flex-col gap-8 mt-14 xl:mt-0">
        
        {/* 📅 Upcoming Appointments (Mature Style) */}
        <div className="bg-surface/60 border border-border/60 rounded-[20px] p-8 flex flex-col gap-6 shadow-sm">
           <div className="flex items-center justify-between mb-2">
              <Heading variant="h6" className="font-black text-foreground">Upcoming Appointments</Heading>
              <div className="text-[10px] font-black uppercase text-text-muted/40 tracking-widest">Today</div>
           </div>
           
           {/* Mini Calendar strip */}
           <div className="flex justify-between items-center mb-6 bg-surface/40 p-2 rounded-[1.25rem] border border-border/10">
              {[8, 9, 10, 11, 12, 13, 14].map((d) => (
                <div key={d} className={`flex flex-col items-center gap-1.5 w-10 py-3 rounded-2xl transition-all ${d === 10 ? 'bg-brand-primary text-foreground shadow-glow-primary scale-110' : 'text-text-muted/60 hover:bg-surface/60 cursor-pointer'}`}>
                  <span className="text-[9px] font-bold opacity-60">Sun</span>
                  <span className="text-sm font-black">{d}</span>
                </div>
              ))}
           </div>

           <div className="flex flex-col gap-4">
             <AppointmentItem 
               title="MRI-Right thing" 
               doctor="Dr. Damian Lewis" 
               specialty="Cardiologist" 
               time="06:00PM" 
             />
             <AppointmentItem 
               title="Surgery preparation" 
               doctor="Dr. Dianne Russell" 
               specialty="Cardiologist" 
               time="08:00PM" 
             />
           </div>
        </div>

        {/* ✨ Ethereal Sinachi AI (Mature Style) */}
        <div className="bg-[#0A0C14] rounded-[24px] overflow-hidden border border-white/10 shadow-premium flex flex-col min-h-[640px] relative group">
           
           <div className="h-72 relative flex flex-col items-center justify-center p-8 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/20 via-brand-secondary/20 to-brand-accent/20 animate-pulse duration-[4000ms]" />
              
              <div className="relative w-48 h-48 flex items-center justify-center">
                 <div className="absolute inset-0 bg-gradient-to-br from-brand-primary via-brand-secondary to-brand-accent rounded-full blur-[60px] opacity-20 animate-pulse scale-150" />
                 
                 <div className="relative w-40 h-40 bg-surface/5 backdrop-blur-2xl rounded-full border border-white/20 flex items-center justify-center overflow-hidden shadow-2xl">
                    <div className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent,var(--brand-primary),transparent)] animate-spin-slow opacity-30" />
                    <div className="absolute w-3/4 h-3/4 bg-gradient-to-br from-brand-primary/40 via-brand-secondary/40 to-brand-accent/40 blur-3xl rounded-full animate-bounce duration-[3000ms]" />
                    
                    <Brain size={56} className="text-foreground relative z-10 drop-shadow-glow-primary opacity-90" />
                 </div>

                 <div className="absolute top-4 right-4 animate-bounce delay-75"><Sparkles size={16} className="text-brand-secondary" /></div>
                 <div className="absolute bottom-4 left-4 animate-bounce delay-500"><Sparkles size={14} className="text-brand-accent" /></div>
              </div>

              <div className="mt-8 text-center z-10">
                 <div className="flex items-center justify-center gap-3 mb-2">
                    <Heading variant="h6" className="font-black uppercase tracking-[0.3em] text-[11px] bg-clip-text text-transparent bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-accent">
                        Sinachi AI
                    </Heading>
                    <span className="text-[9px] font-black text-foreground bg-white/10 px-3 py-1 rounded-full border border-white/20">V1.4 BETA</span>
                 </div>
                 <Text className="text-white/50 text-[13px] font-medium tracking-tight">Unified Health Intelligence Hub</Text>
              </div>
           </div>

           <div className="px-8 pb-8 flex-1 flex flex-col bg-surface/5 backdrop-blur-2xl border-t border-white/5">
              <div className="grid grid-cols-3 gap-4 mb-10 mt-6 text-white/40">
                 {[
                   { label: 'Specialists', icon: Users, color: 'text-brand-primary' },
                   { label: 'History', icon: History, color: 'text-brand-secondary' },
                   { label: 'EHR Cloud', icon: ShieldCheck, color: 'text-success' },
                   { label: 'Diagnostics', icon: Activity, color: 'text-brand-accent' },
                   { label: 'Prescriptions', icon: Pill, color: 'text-brand-primary' },
                   { label: 'Consult', icon: Zap, color: 'text-brand-accent' }
                 ].map((act) => (
                   <button key={act.label} className="flex flex-col items-center justify-center gap-3 p-5 bg-surface/[0.04] border border-white/[0.08] rounded-[1.5rem] hover:bg-surface/[0.08] hover:border-white/20 transition-all group shadow-sm text-foreground">
                      <act.icon size={20} className={`${act.color} group-hover:scale-125 transition-all duration-300`} />
                      <span className="text-[10px] font-bold uppercase tracking-tighter text-center leading-tight">{act.label}</span>
                   </button>
                 ))}
              </div>

              <div className="mt-auto relative">
                 <div className="flex items-center bg-surface/[0.06] border border-white/[0.12] rounded-[1.25rem] px-5 py-4 group focus-within:border-brand-primary/50 focus-within:bg-surface/[0.08] shadow-inner transition-all">
                    <Search size={18} className="text-white/30 mr-4" />
                    <input 
                      type="text" 
                      placeholder="Ask patient records, trends..." 
                      className="bg-transparent border-none outline-none text-sm text-foreground placeholder:text-white/20 w-full font-medium" 
                    />
                    <div className="flex items-center gap-3 ml-2">
                       <button className="text-white/30 hover:text-foreground transition-colors">
                          <Plus size={18} />
                       </button>
                       <button className="bg-brand-primary p-2.5 rounded-xl text-foreground shadow-lg shadow-brand-primary/30 hover:scale-110 active:scale-95 transition-all">
                          <Send size={16} />
                       </button>
                    </div>
                 </div>
              </div>
           </div>

        </div>
      </div>

    </div>
  );
}

/** 🏷️ Workflow Component (Inspired by Jobber) */
function WorkflowField({ icon: Icon, label, value, status, color, details, last = false }: any) {
  return (
    <div className={`flex-1 p-6 border-t-[5px] ${color} bg-surface group hover:bg-muted/5 transition-all relative ${!last ? 'border-r border-r-border/30' : ''}`}>
       <div className="flex items-center gap-2 mb-6">
          <Icon size={16} className="text-text-muted/60 group-hover:text-brand-primary transition-colors" />
          <Text variant="tiny" className="font-bold text-text-muted uppercase tracking-wider">{label}</Text>
       </div>
       
       <div className="flex flex-col gap-1 mb-6">
          <Heading variant="h4" className="text-2xl font-black text-foreground tracking-tight">{value}</Heading>
          <Text variant="body-small" className="font-bold text-foreground/80">{status}</Text>
       </div>

       <div className="flex flex-col gap-1">
          {details.map((d: string, i: number) => (
             <Text key={i} variant="tiny" className="opacity-40 font-medium whitespace-nowrap text-foreground">{d}</Text>
          ))}
       </div>
       
       {!last && (
          <div className="absolute right-[-8px] top-1/2 -translate-y-1/2 z-10 hidden md:block">
             <div className="w-4 h-4 bg-muted border-t border-r border-border/30 rotate-45" />
          </div>
       )}
    </div>
  );
}

/** 📍 Hotspot Utility */
function Hotspot({ x, y, color, label, type, active = false }: any) {
  return (
    <div className="absolute z-20" style={{ left: x, top: y }}>
       <div className={`w-3 h-3 rounded-full ${color} ${active ? 'animate-ping' : ''} absolute inset-0 opacity-40`} />
       <div className={`w-3 h-3 rounded-full ${color} border-2 border-surface relative z-10 cursor-pointer shadow-sm`} />
       {active && label && (
         <div className="absolute left-8 top-1/2 -translate-y-1/2 whitespace-nowrap bg-surface/90 backdrop-blur-xl border border-white/10 p-4 rounded-[1.25rem] shadow-premium animate-in fade-in zoom-in-90 slide-in-from-left-4 duration-700">
            <Text variant="tiny" className="font-black text-foreground uppercase tracking-[0.2em]">{label}</Text>
            <div className="flex items-center gap-3 mt-1.5">
               <div className={`w-2 h-2 rounded-full ${color} shadow-glow`} />
               <Text className="text-[10px] font-black text-brand-primary uppercase tracking-widest">{type}</Text>
            </div>
         </div>
       )}
    </div>
  );
}

/** 📅 Appointment Item Utility */
function AppointmentItem({ title, doctor, specialty, time }: any) {
  return (
    <div className="bg-surface/40 hover:bg-surface/60 border border-border/10 p-5 rounded-[16px] transition-all duration-500 group cursor-pointer shadow-sm">
       <div className="flex items-center justify-between mb-4">
          <Heading variant="h6" className="text-[14px] font-black tracking-tight text-foreground">{title}</Heading>
          <Button size="sm" className="h-7 px-4 rounded-lg bg-brand-primary text-foreground text-[9px] font-black uppercase border-none">Join</Button>
       </div>
       <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-9 h-9 rounded-xl bg-surface border border-border flex items-center justify-center text-[10px] font-black opacity-40 text-foreground">DR</div>
             <div>
                <Text variant="body-small" className="text-foreground font-bold text-[12px]">{doctor}</Text>
                <Text variant="tiny" className="opacity-40 uppercase tracking-tighter text-foreground text-[10px]">{specialty}</Text>
             </div>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-surface/80 border border-border/40">
             <Clock size={12} className="text-brand-primary/60" />
             <span className="text-[10px] font-extrabold uppercase tracking-tight text-foreground">{time}</span>
          </div>
       </div>
    </div>
  );
}

/** 💊 Prescription Card Component */
function PrescriptionCard({ name, instruction, times }: any) {
  return (
    <div className="bg-surface border border-border/60 p-8 rounded-[20px] hover:shadow-premium transition-all duration-500 group flex items-start gap-6 border-l-4 border-l-brand-primary shadow-sm">
       <div className="w-14 h-14 rounded-2xl bg-brand-primary/5 border border-brand-primary/10 flex items-center justify-center text-brand-primary shadow-inner">
          <Pill size={28} />
       </div>
       <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
             <Heading variant="h6" className="text-[16px] font-extrabold tracking-tight text-foreground">{name}</Heading>
             <MoreHorizontal size={18} className="text-text-muted/20 cursor-pointer" />
          </div>
          <Text variant="body-small" className="opacity-60 font-medium mb-6 text-[13px] italic leading-snug text-foreground">"{instruction}"</Text>
          <div className="flex gap-5 font-black uppercase tracking-widest text-[9px] text-foreground">
             {['Morning', 'Afternoon', 'Evening'].map((t) => (
                <div key={t} className={`flex items-center gap-2 transition-all duration-300 ${times[t.toLowerCase()] ? 'opacity-100' : 'opacity-15 grayscale'}`}>
                   <div className="w-4 h-4 rounded-full bg-brand-primary/10 flex items-center justify-center">
                     <div className="w-1.5 h-1.5 rounded-full bg-brand-primary shadow-glow-primary" />
                   </div>
                   <span>{t}</span>
                </div>
             ))}
          </div>
       </div>
    </div>
  );
}
