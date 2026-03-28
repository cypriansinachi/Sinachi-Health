"use client";

import * as React from 'react';
import { Button, Heading, Text } from '@sinachi/ui';
import {
   Heart, Drop, Lightning, Eye, Clock,
   Pill, 
   DotsThree
 } from '@phosphor-icons/react';
import { useQueryState } from 'nuqs';
import { modalParsers } from '../../../components/modals/config';
import { 
   cn, 
   Tabs, 
   TabsList, 
   TabsTrigger, 
   DateSelect 
} from '@sinachi/ui';


export default function Home() {
   const [, setView] = useQueryState('view', modalParsers.view);
   const [activeDiagnosis, setActiveDiagnosis] = React.useState('Heart Rhythm');

   const diagnoses: any = {
      'Brain Optimization': {
        title: 'Neural Density',
        doctor: 'Dr. Sarah Connor',
        desc: 'Advanced neuro-imaging showing optimal cortical thickness with no significant deviations in the parietal lobe.',
        images: ['https://images.unsplash.com/photo-1559757175-5700dde675bc?w=300', 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=300']
      },
      'Heart Rhythm': {
        title: 'Cardiac Rhythm',
        doctor: 'Dr. Leslie Alexander',
        desc: 'Consistent heart rhythm with minor variations under stress. Sinus node function within expected range for age 30-35.',
        images: ['https://images.unsplash.com/photo-1628595351029-c2bf17511435?w=300', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=300']
      },
      'Digestive System': {
        title: 'GI Track Analysis',
        doctor: 'Dr. Michael Chen',
        desc: 'Microbiome diversity is high. Some sensitivity noted in the lower abdominal quad during metabolic peaks.',
        images: ['https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=300', 'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=300']
      },
      'Leg Stability': {
        title: 'Kinetic Chain',
        doctor: 'Dr. Anna Swift',
        desc: 'Symmetry is maintained at 98%. Minor calcification noted in the left patellar region, requiring light physiotherapy.',
        images: ['https://images.unsplash.com/photo-1617042375876-a13e36734a02?w=300', 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=300']
      }
    };
 
    const currentDiag = diagnoses[activeDiagnosis] || diagnoses['Heart Rhythm'];


   return (
      <div className="flex flex-col gap-6 lg:gap-8 min-h-screen pb-20 max-w-[1720px] mx-auto px-4 lg:px-0">

         {/* Greeting Header*/}
         <div className="flex items-center justify-between border-b border-border/10 pb-6">
            <div className="flex flex-col gap-1">
               <Heading variant="h4" as="h1" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                  Good Morning, Monica! 👋
               </Heading>
            </div>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">

            {/* 🏥 Left Perspective: Clinical Workspace (8/12) */}
            <div className="lg:col-span-8 flex flex-col gap-6 lg:gap-8">

               {/* 💓 Health Overview (Reference 2 Style) */}
               <div className="flex flex-col gap-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                     <Heading variant="h5" className="font-black tracking-tight text-foreground">Health Overview</Heading>
                     <div className="flex items-center gap-4 w-full sm:w-auto">
                        <Tabs defaultValue="Heart" className="w-full sm:w-auto">
                           <TabsList>
                              {['Heart', 'Lungs', 'Stomach', 'Body', 'Eye'].map((tab) => (
                                 <TabsTrigger key={tab} value={tab}>{tab}</TabsTrigger>
                              ))}
                           </TabsList>
                        </Tabs>
                        <DateSelect className="hidden sm:flex" />
                     </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
                     <MetricCard
                        icon={Heart}
                        label="Heart Rate"
                        value="120"
                        unit="bpm"
                        status="Normal"
                        color="text-brand-accent"
                        bg="bg-brand-accent/5"
                     />
                     <MetricCard
                        icon={Drop}
                        label="Blood Count"
                        value="80-90"
                        unit="ml"
                        status="Good"
                        color="text-brand-primary"
                        bg="bg-brand-primary/5"
                     />
                     <MetricCard
                        icon={Lightning}
                        label="Glucose"
                        value="230"
                        unit="/ml"
                        status="Normal"
                        color="text-brand-secondary"
                        bg="bg-brand-secondary/5"
                     />
                     <MetricCard
                        icon={Eye}
                        label="Hemoglobin"
                        value="56"
                        unit="/ml"
                        status="Low"
                        color="text-brand-primary"
                        bg="bg-brand-primary/5"
                     />
                  </div>
               </div>

               {/* 🧬 History of Diagnosis (Reference 2 Style) */}
               <div className="bg-surface/40 border border-border/60 rounded-[24px] p-6 lg:p-8 relative overflow-hidden group shadow-sm hover:shadow-premium transition-all">
                  
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8 relative z-20">
                     <Heading variant="h5" className="font-black tracking-tight text-foreground">History of Diagnosis</Heading>
                     <div className="flex items-center gap-4 w-full sm:w-auto">
                       <button onClick={() => setView('diagnostic')} className="text-brand-primary text-[10px] font-black uppercase tracking-[0.2em] border-b border-brand-primary/20 hover:border-brand-primary transition-all whitespace-nowrap">
                           Review All Lab Reports
                       </button>
                       <DateSelect className="hidden sm:flex" />
                     </div>
                  </div>

                  <div className="flex flex-col xl:flex-row items-center gap-10 lg:gap-12 relative z-10">
                     {/* Detailed Anatomical Body Placeholder */}
                     <div className="relative w-full max-w-[320px] aspect-[1/1.6] flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-brand-primary/5 rounded-full blur-[100px] animate-pulse" />
                        
                        {/* Anatomical Silhouette (Brand Primary Variant) */}
                        <svg viewBox="0 0 200 350" className="w-full h-full text-brand-primary/20 drop-shadow-2xl opacity-100">
                           {/* Head */}
                           <path fill="currentColor" d="M100,5 C112,5 120,12 120,25 C120,38 112,45 100,45 C88,45 80,38 80,25 C80,12 88,5 100,5 Z" />
                           {/* Neck */}
                           <path fill="currentColor" d="M92,45 L108,45 L108,55 L92,55 Z" />
                           {/* Body and Limbs */}
                           <path fill="currentColor" d="M70,70 C70,60 85,55 100,55 C115,55 130,60 130,70 L145,85 L155,140 L162,185 L155,190 L148,160 C145,185 140,210 140,230 L130,340 L110,340 L105,210 L95,210 L90,340 L70,340 L60,230 C60,210 55,185 52,160 L45,190 L38,185 L45,140 L55,85 L70,70 Z" />
                           {/* Musculature Hints */}
                           <path fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" className="opacity-20" d="M100,55 L100,210 M70,85 L130,85 M85,145 L115,145" />
                        </svg>

                        <Hotspot 
                            x="50%" y="8%" 
                            color="bg-brand-accent" 
                            label="Brain Optimization" 
                            type="Good" 
                            active={activeDiagnosis === 'Brain Optimization'} 
                            onClick={() => setActiveDiagnosis('Brain Optimization')}
                         />
                         <Hotspot 
                            x="50%" y="30%" 
                            color="bg-brand-primary" 
                            label="Heart Rhythm" 
                            type="Normal" 
                            active={activeDiagnosis === 'Heart Rhythm'} 
                            onClick={() => setActiveDiagnosis('Heart Rhythm')}
                         />
                         <Hotspot 
                            x="55%" y="45%" 
                            color="bg-brand-secondary" 
                            label="Digestive System" 
                            type="Normal" 
                            active={activeDiagnosis === 'Digestive System'} 
                            onClick={() => setActiveDiagnosis('Digestive System')}
                         />
                         <Hotspot 
                            x="42%" y="85%" 
                            color="bg-brand-primary" 
                            label="Leg Stability" 
                            type="Normal" 
                            active={activeDiagnosis === 'Leg Stability'} 
                            onClick={() => setActiveDiagnosis('Leg Stability')}
                         />
                     </div>

                      {/* Detail Card Overlay: Reference 2 Style */}
                      <div key={activeDiagnosis} className="flex-1 w-full max-w-md bg-surface border border-border/60 rounded-[32px] p-8 shadow-premium relative z-10 animate-in fade-in zoom-in-95 slide-in-from-right-12 duration-700 ease-out-quint">
                         <div className="flex justify-between items-start mb-8">
                           <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                                 <Heart size={24} weight="fill" />
                              </div>
                              <div>
                                 <Heading variant="h6" className="font-bold text-base text-foreground tracking-tight">{currentDiag.title}</Heading>
                                 <Text variant="tiny" className="opacity-40 font-bold uppercase tracking-widest mt-0.5">{currentDiag.doctor}</Text>
                              </div>
                           </div>
                           <button className="text-text-muted/20 hover:text-foreground transition-colors"><DotsThree size={20} weight="bold" /></button>
                        </div>

                        <Text variant="body-small" className="opacity-70 leading-relaxed mb-6 text-[12px] font-medium text-foreground h-[60px] overflow-hidden">
                           {currentDiag.desc}
                        </Text>

                        <div className="grid grid-cols-2 gap-3">
                           {currentDiag.images.map((img: string, i: number) => (
                              <div key={img + i} className={cn(
                                 "aspect-square rounded-2xl overflow-hidden bg-surface-muted border border-border/20 group cursor-pointer relative animate-in fade-in zoom-in-95 duration-700",
                                 i === 1 ? "delay-150" : "delay-75"
                              )}>
                                 <img src={img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                 <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                              </div>
                           ))}
                        </div>
                     </div>
                  </div>
               </div>

               {/* 💊 Your Prescriptions (Mature Style) */}
               <div className="flex flex-col gap-4 lg:gap-6">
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

            {/* 🔮 Right Perspective: Appointments (4/12) */}
            <div className="lg:col-span-4 flex flex-col gap-6 lg:gap-8 mt-4 lg:mt-0">

               {/* 📅 Upcoming Appointments (Mature Style) */}
               <div className="bg-surface/60 border border-border/60 rounded-[20px] p-8 flex flex-col gap-6 shadow-sm flex-1">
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
                        active={true}
                     />
                     <AppointmentItem
                        title="Surgery preparation"
                        doctor="Dr. Dianne Russell"
                        specialty="Cardiologist"
                        time="08:00PM"
                     />
                     <AppointmentItem
                        title="Metabolic Follow-up"
                        doctor="Dr. Michael Chen"
                        specialty="Internal Medicine"
                        time="10:00AM"
                     />
                  </div>
                  
                  <div className="mt-auto p-4 bg-brand-primary/5 rounded-2xl border border-brand-primary/10">
                    <Text variant="tiny" className="font-black text-brand-primary uppercase tracking-[0.2em] mb-2">Pro Tip</Text>
                    <Text variant="body-small" className="text-foreground/60 leading-relaxed italic">
                      "Remember to bring your latest EEG reports for the MRI preparation."
                    </Text>
                  </div>
               </div>
            </div>

         </div>
      </div>
   );
}

/** 💓 Metric Card Component (Reference 2 Style) */
function MetricCard({ icon: Icon, label, value, unit, status, color, bg }: any) {
   
   // Semantic coloring based on status
   const statusColors: any = {
      "Good": "text-success border-success/30 bg-success/15",
      "Healthy": "text-success border-success/30 bg-success/15",
      "Normal": "text-info border-info/30 bg-info/10",
      "Low": "text-error border-error/30 bg-error/15",
      "High": "text-error border-error/30 bg-error/15",
      "Risk": "text-error border-error/30 bg-error/15",
      "Warning": "text-warning border-warning/30 bg-warning/15"
   };

   const semanticStyle = statusColors[status] || "text-text-muted border-border/40 bg-surface-muted/50";

   return (
      <div className="bg-surface border border-border/60 p-6 rounded-[24px] hover:shadow-premium transition-all duration-500 group flex flex-col shadow-sm">
         <div className="flex items-center justify-between mb-4">
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-all group-hover:scale-110", bg, color)}>
               <Icon size={20} weight="fill" />
            </div>
            <div className={cn("px-3 py-1 rounded-full border text-[9px] font-black uppercase tracking-widest", semanticStyle)}>
               {status}
            </div>
         </div>
         <div className="flex flex-col gap-0.5 mt-auto">
            <Text variant="tiny" className="font-bold text-text-muted uppercase tracking-widest opacity-60 mb-2">{label}</Text>
            <div className="flex items-baseline gap-1">
               <Heading variant="h4" className="text-2xl font-black text-foreground tracking-tight">{value}</Heading>
               <span className="text-xs font-bold text-text-muted/40">{unit}</span>
            </div>
         </div>
      </div>
   );
}

/** 📍 Hotspot Utility */
function Hotspot({ x, y, color, label, type, active = false, onClick }: any) {
   return (
      <div className="absolute z-20" style={{ left: x, top: y }}>
         <div className={`w-3 h-3 rounded-full ${color} ${active ? 'animate-ping' : ''} absolute inset-0 opacity-40`} />
         <div 
            onClick={onClick}
            className={`w-3 h-3 rounded-full ${color} border-2 border-surface relative z-10 cursor-pointer shadow-sm hover:scale-150 transition-transform`} 
         />
         {active && label && (
            <div className="absolute left-10 top-1/2 -translate-y-1/2 whitespace-nowrap bg-zinc-900/95 backdrop-blur-md text-white p-4 rounded-2xl shadow-premium animate-in fade-in zoom-in-95 slide-in-from-left-8 duration-500 z-[100] border border-white/5">
               <Text variant="tiny" className="font-black text-white uppercase tracking-[0.25em] text-[8px]">{label}</Text>
               <div className="flex items-center gap-2.5 mt-2">
                  <div className={`w-2 h-2 rounded-full ${color} shadow-glow animate-pulse`} />
                  <Text className="text-[10px] font-black text-white/40 uppercase tracking-widest">{type}</Text>
               </div>
               <div className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-zinc-900/95 rotate-45 border-l border-b border-white/5" />
            </div>
         )}
      </div>
   );
}

/** 📅 Appointment Item Utility */
function AppointmentItem({ title, doctor, specialty, time, active = false }: any) {
   return (
      <div className={cn(
         "bg-surface border p-5 rounded-[20px] transition-all duration-500 group cursor-pointer shadow-sm relative overflow-hidden",
         active ? "border-brand-primary/40 bg-brand-primary/[0.02]" : "border-border/10 hover:border-border/30 hover:bg-surface-muted/30"
      )}>
         {active && <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-primary" />}
         <div className="flex items-center justify-between mb-4">
            <Heading variant="h6" className="text-[14px] font-black tracking-tight text-foreground">{title}</Heading>
            <Button size="sm" className={cn("h-7 px-4 rounded-lg text-[9px] font-black uppercase border-none", active ? "bg-brand-primary text-white" : "bg-surface-muted text-text-muted")}>Join Now</Button>
         </div>
         <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
               <div className="w-9 h-9 rounded-xl bg-surface border border-border flex items-center justify-center text-[10px] font-black text-foreground/40 overflow-hidden">
                  <img src="https://images.unsplash.com/photo-1559839734-2b71f1e194da?w=100" className="w-full h-full object-cover" />
               </div>
               <div>
                  <Text variant="body-small" className="text-foreground font-bold text-[12px]">{doctor}</Text>
                  <Text variant="tiny" className="opacity-40 uppercase tracking-tighter text-foreground text-[10px]">{specialty}</Text>
               </div>
            </div>
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-surface border border-border/40">
               <Clock size={12} className="text-brand-primary/60" />
               <span className="text-[10px] font-bold uppercase tracking-tight text-foreground">{time}</span>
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
               <DotsThree size={18} className="text-text-muted/20 cursor-pointer" />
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
