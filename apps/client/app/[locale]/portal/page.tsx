"use client";

import * as React from 'react';
import {
   Button,
   Heading,
   Text,
   cn,
   Select,
   SelectTrigger,
   SelectValue,
   SelectContent,
   SelectItem,
   DateSelect,
   Flex,
   Stack,
   Grid,
   MetricCard as UICard,
   Badge,
   Show,
   Hide
} from '@sinachi/ui';
import {
   Heart, Drop, Lightning, Eye, Clock,
   Pill,
   DotsThree
} from '@phosphor-icons/react';
import { useQueryState } from 'nuqs';
import { modalParsers } from '../../../components/modals/config';

interface DiagnosisDetail {
   title: string;
   doctor: string;
   desc: string;
   images: string[];
}

export default function Home() {
   const [, setView] = useQueryState('view', modalParsers.view);
   const [category, setCategory] = useQueryState('category', modalParsers.category);
   const [activeDiagnosis, setActiveDiagnosis] = React.useState('Heart Rhythm');

   const diagnoses: Record<string, DiagnosisDetail> = {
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
      <Stack gap={{ initial: 6, lg: 8 }} className="pb-20">
         {/* Greeting Header*/}
            <Flex align="center" justify="between" className="border-b border-border/10 pb-6">
               <Stack gap={1}>
                  <Heading variant="h4" as="h1" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                     Good Morning, Monica! 👋
                  </Heading>
               </Stack>
            </Flex>

            <Grid cols={{ initial: 1, lg: 12 }} gap={{ initial: 6, lg: 8 }}>
               {/* 🏥 Left Perspective: Clinical Workspace (8/12) */}
               <Stack className="lg:col-span-8" gap={{ initial: 6, lg: 8 }}>

                  {/* 💓 Health Overview (Reference 2 Style) */}
                  <Stack gap={6}>
                     <Flex direction={{ initial: 'col', sm: 'row' }} align={{ initial: 'start', sm: 'center' }} justify="between" gap={4}>
                        <Heading variant="h5" className="font-black tracking-tight text-foreground">Health Overview</Heading>
                        <Flex align="center" gap={4} className="w-full sm:w-auto">
                           <Select value={category || 'Heart'} onValueChange={setCategory}>
                              <SelectTrigger className="w-[140px]">
                                 <SelectValue placeholder="Category" />
                              </SelectTrigger>
                              <SelectContent>
                                 {['Heart', 'Lungs', 'Stomach', 'Body', 'Eye'].map((tab) => (
                                    <SelectItem key={tab} value={tab}>{tab}</SelectItem>
                                 ))}
                              </SelectContent>
                           </Select>
                           <Show when={true} className="hidden sm:flex">
                              <DateSelect />
                           </Show>
                        </Flex>
                     </Flex>

                     <Grid cols={{ initial: 1, sm: 2, lg: 4 }} gap={{ initial: 4, lg: 5 }}>
                        <UICard
                           icon={Heart}
                           label="Heart Rate"
                           value="120"
                           unit="bpm"
                           status="Normal"
                           color="text-brand-accent"
                           bg="bg-brand-accent/5"
                        />
                        <UICard
                           icon={Drop}
                           label="Blood Count"
                           value="80-90"
                           unit="ml"
                           status="Good"
                           color="text-brand-primary"
                           bg="bg-brand-primary/5"
                        />
                        <UICard
                           icon={Lightning}
                           label="Glucose"
                           value="230"
                           unit="/ml"
                           status="Normal"
                           color="text-brand-secondary"
                           bg="bg-brand-secondary/5"
                        />
                        <UICard
                           icon={Eye}
                           label="Hemoglobin"
                           value="56"
                           unit="/ml"
                           status="Low"
                           color="text-brand-primary"
                           bg="bg-brand-primary/5"
                        />
                     </Grid>
                  </Stack>

                  {/* 🧬 History of Diagnosis (Reference 2 Style) */}
                  <Stack className="bg-surface/40 border border-border/60 rounded-[24px] p-6 lg:p-8 relative overflow-hidden group shadow-sm hover:shadow-premium transition-all" gap={8}>
                     <Flex direction={{ initial: 'col', sm: 'row' }} align={{ initial: 'start', sm: 'center' }} justify="between" gap={6} className="relative z-20">
                        <Heading variant="h5" className="font-black tracking-tight text-foreground">History of Diagnosis</Heading>
                        <Flex align="center" gap={4} className="w-full sm:w-auto">
                           <Button 
                              variant="ghost" 
                              onClick={() => setView('diagnostic')} 
                              className="text-brand-primary text-[10px] font-black uppercase tracking-[0.2em] border-b border-brand-primary/20 hover:border-brand-primary px-0 h-auto rounded-none transition-all whitespace-nowrap"
                           >
                              Review All Lab Reports
                           </Button>
                           <Show when={true} className="hidden sm:flex">
                              <DateSelect />
                           </Show>
                        </Flex>
                     </Flex>

                     <Flex direction={{ initial: 'col', xl: 'row' }} align="center" gap={{ initial: 10, lg: 12 }} className="relative z-10">
                        {/* Detailed Anatomical Body Placeholder */}
                        <Flex direction="col" align="center" justify="center" className="relative w-full max-w-[320px] aspect-[1/1.6] p-4">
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
                              variant="accent"
                              label="Brain Optimization"
                              status="Good"
                              active={activeDiagnosis === 'Brain Optimization'}
                              onClick={() => setActiveDiagnosis('Brain Optimization')}
                           />
                           <Hotspot
                              x="50%" y="30%"
                              variant="brand"
                              label="Heart Rhythm"
                              status="Normal"
                              active={activeDiagnosis === 'Heart Rhythm'}
                              onClick={() => setActiveDiagnosis('Heart Rhythm')}
                           />
                           <Hotspot
                              x="55%" y="45%"
                              variant="secondary"
                              label="Digestive System"
                              status="Normal"
                              active={activeDiagnosis === 'Digestive System'}
                              onClick={() => setActiveDiagnosis('Digestive System')}
                           />
                           <Hotspot
                              x="42%" y="85%"
                              variant="brand"
                              label="Leg Stability"
                              status="Normal"
                              active={activeDiagnosis === 'Leg Stability'}
                              onClick={() => setActiveDiagnosis('Leg Stability')}
                           />
                        </div>

                        {/* Detail Card Overlay: Reference 2 Style */}
                        <Stack key={activeDiagnosis} gap={8} className="flex-1 w-full max-w-md bg-surface border border-border/60 rounded-[32px] p-8 shadow-premium relative z-10 animate-in fade-in zoom-in-95 slide-in-from-right-12 duration-700 ease-out-quint">
                           <Flex align="start" justify="between">
                              <Flex align="center" gap={4}>
                                 <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                                    <Heart size={24} weight="fill" />
                                 </div>
                                 <Stack gap={0.5}>
                                    <Heading variant="h6" className="font-bold text-base text-foreground tracking-tight">{currentDiag.title}</Heading>
                                    <Text variant="tiny" className="opacity-40 font-bold uppercase tracking-widest mt-0.5">{currentDiag.doctor}</Text>
                                 </Stack>
                              </Flex>
                              <Button variant="ghost" size="sm" className="text-text-muted/20 hover:text-foreground transition-colors p-0 h-auto"><DotsThree size={20} weight="bold" /></Button>
                           </Flex>

                           <Text variant="body-small" className="opacity-70 leading-relaxed text-[12px] font-medium text-foreground h-[60px] overflow-hidden">
                              {currentDiag.desc}
                           </Text>

                           <Grid cols={2} gap={3}>
                              {currentDiag.images.map((img: string, i: number) => (
                                 <div key={img + i} className={cn(
                                    "aspect-square rounded-2xl overflow-hidden bg-surface-muted border border-border/20 group cursor-pointer relative animate-in fade-in zoom-in-95 duration-700",
                                    i === 1 ? "delay-150" : "delay-75"
                                 )}>
                                    <img src={img} alt="Diagnostic scan" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                                 </div>
                              ))}
                           </Grid>
                        </Stack>
                     </Flex>
                  </Stack>

                  {/* 💊 Your Prescriptions (Mature Style) */}
                  <Stack gap={{ initial: 4, lg: 6 }}>
                     <Flex align="center" justify="between">
                        <Heading variant="h5" className="font-black tracking-tight text-foreground">Your Prescriptions</Heading>
                        <Button variant="ghost" size="sm" className="text-brand-primary font-bold text-xs hover:bg-brand-primary/5">View Full List</Button>
                     </Flex>

                     <Grid cols={{ initial: 1, md: 2 }} gap={5}>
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
                     </Grid>
                  </Stack>
               </Stack>

               {/* 🔮 Right Perspective: Appointments (4/12) */}
               <Stack className="lg:col-span-4 mt-4 lg:mt-0" gap={{ initial: 6, lg: 8 }}>
                  {/* 📅 Upcoming Appointments (Mature Style) */}
                  <Stack className="bg-surface/60 border border-border/60 rounded-[20px] p-8 shadow-sm flex-1" gap={6}>
                     <Flex align="center" justify="between" className="mb-2">
                        <Heading variant="h6" className="font-black text-foreground">Upcoming Appointments</Heading>
                        <Hide when={false} className="text-[10px] font-black uppercase text-text-muted/40 tracking-widest">Today</Hide>
                     </Flex>

                     {/* Mini Calendar strip */}
                     <Flex justify="between" align="center" className="mb-6 bg-surface/40 p-2 rounded-[1.25rem] border border-border/10">
                        {[8, 9, 10, 11, 12, 13, 14].map((d) => (
                           <Stack key={d} align="center" gap={1} className={`w-10 py-3 rounded-2xl transition-all ${d === 10 ? 'bg-brand-primary text-foreground shadow-glow-primary scale-110' : 'text-text-muted/60 hover:bg-surface/60 cursor-pointer'}`}>
                              <span className="text-[9px] font-bold opacity-60">Sun</span>
                              <span className="text-sm font-black">{d}</span>
                           </Stack>
                        ))}
                     </Flex>

                     <Stack gap={4}>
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
                     </Stack>

                     <Stack className="mt-auto p-4 bg-brand-primary/5 rounded-2xl border border-brand-primary/10" gap={2}>
                        <Text variant="tiny" className="font-black text-brand-primary uppercase tracking-[0.2em]">Pro Tip</Text>
                        <Text variant="body-small" className="text-foreground/60 leading-relaxed italic">
                           &quot;Remember to bring your latest EEG reports for the MRI preparation.&quot;
                        </Text>
                     </Stack>
                  </Stack>
               </Stack>
            </Grid>
         </Stack>
   );
}

interface HotspotProps {
   x: string;
   y: string;
   variant?: "brand" | "secondary" | "accent";
   label: string;
   status: string;
   active?: boolean;
   onClick: () => void;
}

/** 📍 Hotspot Utility */
function Hotspot({ x, y, variant = "brand", label, status, active = false, onClick }: HotspotProps) {
   const colors: Record<string, string> = {
      brand: "bg-brand-primary",
      secondary: "bg-brand-secondary",
      accent: "bg-brand-accent",
   }
   const colorClass = colors[variant] || colors.brand

   return (
      <div className="absolute z-20" style={{ left: x, top: y }}>
         <div className={`w-3 h-3 rounded-full ${colorClass} ${active ? 'animate-ping' : ''} absolute inset-0 opacity-40`} />
         <div
            onClick={onClick}
            onKeyDown={(e) => e.key === 'Enter' && onClick()}
            role="button"
            tabIndex={0}
            aria-label={`Diagnosis hotspot for ${label}`}
            className={`w-3 h-3 rounded-full ${colorClass} border-2 border-surface relative z-10 cursor-pointer shadow-sm hover:scale-150 transition-transform`}
         />
         {active && label && (
            <Stack gap={2} className="absolute left-10 top-1/2 -translate-y-1/2 whitespace-nowrap bg-zinc-900/95 backdrop-blur-md text-white p-4 rounded-2xl shadow-premium animate-in fade-in zoom-in-95 slide-in-from-left-8 duration-500 z-[100] border border-white/5">
               <Text variant="tiny" className="font-black text-white uppercase tracking-[0.25em] text-[8px]">{label}</Text>
               <Flex align="center" gap={2.5}>
                  <div className={`w-2 h-2 rounded-full ${colorClass} shadow-glow animate-pulse`} />
                  <Badge variant={variant} className="bg-transparent border-none text-white/40 p-0 font-black uppercase tracking-widest text-[8px]">{status}</Badge>
               </Flex>
               <div className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-zinc-900/95 rotate-45 border-l border-b border-white/5" />
            </Stack>
         )}
      </div>
   );
}

interface AppointmentItemProps {
   title: string;
   doctor: string;
   specialty: string;
   time: string;
   active?: boolean;
}

/** 📅 Appointment Item Utility */
function AppointmentItem({ title, doctor, specialty, time, active = false }: AppointmentItemProps) {
   return (
      <Stack gap={4} className={cn(
         "bg-surface border p-5 rounded-[20px] transition-all duration-500 group cursor-pointer shadow-sm relative overflow-hidden",
         active ? "border-brand-primary/40 bg-brand-primary/[0.02]" : "border-border/10 hover:border-border/30 hover:bg-surface-muted/30"
      )}>
         {active && <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-primary" />}
         <Flex align="center" justify="between">
            <Heading variant="h6" className="text-[14px] font-black tracking-tight text-foreground">{title}</Heading>
            <Button size="sm" className={cn("h-7 px-4 rounded-lg text-[9px] font-black uppercase border-none", active ? "bg-brand-primary text-white" : "bg-surface-muted text-text-muted")}>Join Now</Button>
         </Flex>
         <Flex align="center" justify="between">
            <Flex align="center" gap={3}>
               <div className="w-9 h-9 rounded-xl bg-surface border border-border flex items-center justify-center overflow-hidden">
                  <img src="https://images.unsplash.com/photo-1559839734-2b71f1e194da?w=100" alt={doctor} className="w-full h-full object-cover" />
               </div>
               <Stack gap={0}>
                  <Text variant="body-small" className="text-foreground font-bold text-[12px]">{doctor}</Text>
                  <Text variant="tiny" className="opacity-40 uppercase tracking-tighter text-foreground text-[10px]">{specialty}</Text>
               </Stack>
            </Flex>
            <Flex align="center" gap={1.5} className="px-2 py-1 rounded-full bg-surface border border-border/40">
               <Clock size={12} className="text-brand-primary/60" />
               <span className="text-[10px] font-bold uppercase tracking-tight text-foreground">{time}</span>
            </Flex>
         </Flex>
      </Stack>
   );
}

interface PrescriptionCardProps {
   name: string;
   instruction: string;
   times: {
      morning: boolean;
      afternoon: boolean;
      evening: boolean;
   }
}

/** 💊 Prescription Card Component */
function PrescriptionCard({ name, instruction, times }: PrescriptionCardProps) {
   return (
      <Flex className="bg-surface border border-border/60 p-8 rounded-[20px] hover:shadow-premium transition-all duration-500 group border-l-4 border-l-brand-primary shadow-sm" gap={6} align="start">
         <div className="w-14 h-14 rounded-2xl bg-brand-primary/5 border border-brand-primary/10 flex items-center justify-center text-brand-primary shadow-inner">
            <Pill size={28} />
         </div>
         <Stack gap={2} className="flex-1">
            <Flex align="center" justify="between">
               <Heading variant="h6" className="text-[16px] font-extrabold tracking-tight text-foreground">{name}</Heading>
               <DotsThree size={18} className="text-text-muted/20 cursor-pointer" />
            </Flex>
            <Text variant="body-small" className="opacity-60 font-medium mb-4 text-[13px] italic leading-snug text-foreground">&quot;{instruction}&quot;</Text>
            <Flex gap={5} className="font-black uppercase tracking-widest text-[9px] text-foreground">
               {['Morning', 'Afternoon', 'Evening'].map((t) => (
                  <Flex key={t} align="center" gap={2} className={`transition-all duration-300 ${times[t.toLowerCase() as keyof typeof times] ? 'opacity-100' : 'opacity-15 grayscale'}`}>
                     <div className="w-4 h-4 rounded-full bg-brand-primary/10 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-primary shadow-glow-primary" />
                     </div>
                     <span>{t}</span>
                  </Flex>
               ))}
            </Flex>
         </Stack>
      </Flex>
   );
}
