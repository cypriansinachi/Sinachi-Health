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
   VStack,
   HStack,
   Grid,
   MetricCard as UICard,
   Badge,
   Box,
   Show,
   Hide,
   Spacer
} from '@sinachi/ui';
import {
   Heart, Drop, Lightning, Eye, Clock,
   Pill,
   DotsThree,
   Brain,
   Stethoscope,
   Bone,
   X,
   NoteIcon
} from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQueryState } from 'nuqs';
import { modalParsers } from '../../../components/modals/config';
import Image from 'next/image';

interface Feedback {
   doctor: string;
   avatar: string;
   desc: string;
}

interface DiagnosisDetail {
   title: string;
   icon: React.ElementType;
   feedbacks: Feedback[];
   images: string[];
}

export default function Home() {
   const [, setView] = useQueryState('view', modalParsers.view);
   const [category, setCategory] = useQueryState('category', modalParsers.category);
   const [activeDiagnosis, setActiveDiagnosis] = React.useState('Heart Rhythm');
   const [viewedDiagnosis, setViewedDiagnosis] = React.useState('Heart Rhythm');

   const handleHotspotClick = (diag: string) => {
      setActiveDiagnosis(diag);
      setViewedDiagnosis(diag);
   };

   const diagnoses: Record<string, DiagnosisDetail> = {
      'Brain Optimization': {
         title: 'Brain Problem',
         icon: Brain,
         images: ['https://images.unsplash.com/photo-1559757175-5700dde675bc?w=300', 'https://images.unsplash.com/photo-1544367567-0f239282009d?w=300'],
         feedbacks: [
            {
               doctor: 'Dr. Sarah Connor',
               avatar: 'https://i.pravatar.cc/150?u=sarah',
               desc: 'Advanced neuro-imaging showing optimal cortical thickness with no significant deviations in the parietal lobe.'
            },
            {
               doctor: 'Dr. Michael Chen',
               avatar: 'https://i.pravatar.cc/150?u=michael',
               desc: 'Secondary analysis confirms high neural density. Suggesting 8 weeks of cognitive training for further optimization.'
            }
         ]
      },
      'Heart Rhythm': {
         title: 'Heart Problem',
         icon: Heart,
         images: ['https://images.unsplash.com/photo-1628595351029-c2bf17511435?w=300', 'https://images.unsplash.com/photo-1460672503848-8981f73ee19c?w=300'],
         feedbacks: [
            {
               doctor: 'Dr. Ronald Richards',
               avatar: 'https://i.pravatar.cc/150?u=ronald',
               desc: 'Consistent heart rhythm with minor variations under stress. Sinus node function within expected range for age.'
            }
         ]
      },
      'Digestive System': {
         title: 'Kidney Problem',
         icon: Stethoscope,
         images: ['https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=300', 'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=300'],
         feedbacks: [
            {
               doctor: 'Dr. Leslie Alexander',
               avatar: 'https://i.pravatar.cc/150?u=leslie',
               desc: 'Kidney function is within optimal parameters. Minor metabolic fluctuations noted during peak activity cycles.'
            }
         ]
      },
      'Leg Stability': {
         title: 'Knee Problem',
         icon: Bone,
         images: ['https://images.unsplash.com/photo-1617042375876-a13e36734a02?w=300', 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=300'],
         feedbacks: [
            {
               doctor: 'Dr. Robert Fox',
               avatar: 'https://i.pravatar.cc/150?u=robert',
               desc: 'Symmetry is maintained at 98%. Minor calcification noted in the left patellar region, requiring light physiotherapy.'
            }
         ]
      }
   };

   const currentDiag = diagnoses[viewedDiagnosis] || diagnoses['Heart Rhythm'];

   const sectionsClass = 'bg-surface/40 border border-border/60 rounded-sm relative overflow-hidden'

   return (
      <VStack gap={{ initial: 8, lg: 10 }} pb={20}>
         {/* Greeting Header*/}
         <HStack align="center" gap={3}>
            <Heading size="3" as="h1" className="font-extrabold tracking-tight text-foreground">
               Good Morning, Monica! 👋
            </Heading>
         </HStack>

         <Grid cols={{ initial: 1, md: 12 }} gap={{ initial: 6, md: 8 }}>
            {/* Left Perspective: Clinical Workspace (8/12) */}
            <VStack className="md:col-span-8" gap={{ initial: 6, md: 8 }}>

               {/* Health Overview */}
               <Box p={{ initial: 4, lg: 6 }} className={sectionsClass}>
                  <VStack gap={6}>
                     <HStack direction={{ initial: 'col', sm: 'row' }} align={{ initial: 'start', sm: 'center' }} justify="between" gap={4}>
                        <VStack gap={1.5}>
                           <Text variant="label" className="leading-none">Health Overview</Text>
                           <Text variant="caption" className="text-text-muted/60 leading-none">Your daily physiological metrics</Text>
                        </VStack>
                        <HStack align="center" gap={4} className="w-full sm:w-auto">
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
                        </HStack>
                     </HStack>

                     <Grid cols={{ initial: 1, md: 2, lg: 4 }} gap={{ initial: 4, lg: 5 }}>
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
                  </VStack>
               </Box>

               {/*  History of Diagnosis (Reference 2 Style) */}
               <Box p={{ initial: 4, lg: 6 }} className={sectionsClass}>
                  <VStack gap={8}>
                     <HStack direction={{ initial: 'col', sm: 'row' }} align={{ initial: 'start', sm: 'center' }} justify="between" gap={6} className="relative z-20">
                        <VStack gap={1.5}>
                           <Text variant="label" className="leading-none">History of Diagnosis</Text>
                           <Text variant="caption" className="text-text-muted/60 leading-none">Review past medical assessments</Text>
                        </VStack>
                        <HStack align="center" gap={4} className="w-full sm:w-auto">
                           <Button
                              variant="link"
                              size="xs"
                              onClick={() => setView('diagnostic')}
                           >
                              Review All Lab Reports
                           </Button>
                           <Show when={true} className="hidden sm:flex">
                              <DateSelect />
                           </Show>
                        </HStack>
                     </HStack>

                     <Flex direction={{ initial: 'row', md: 'col' }} align="center" gap={{ initial: 10, lg: 12 }} className="relative z-10">
                        {/* Detailed Anatomical Body Placeholder */}
                        <Flex direction="col" align="center" justify="center" className="relative w-full max-w-[320px] aspect-[1/1.6]">
                           <Box className="absolute inset-0 bg-brand-primary/5 rounded-full blur-[100px] animate-pulse" />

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
                              onClick={() => handleHotspotClick('Brain Optimization')}
                              onClose={() => setActiveDiagnosis('')}
                           />
                           <Hotspot
                              x="50%" y="30%"
                              variant="brand"
                              label="Heart Rhythm"
                              status="Normal"
                              active={activeDiagnosis === 'Heart Rhythm'}
                              onClick={() => handleHotspotClick('Heart Rhythm')}
                              onClose={() => setActiveDiagnosis('')}
                           />
                           <Hotspot
                              x="55%" y="45%"
                              variant="secondary"
                              label="Digestive System"
                              status="Normal"
                              active={activeDiagnosis === 'Digestive System'}
                              onClick={() => handleHotspotClick('Digestive System')}
                              onClose={() => setActiveDiagnosis('')}
                           />
                           <Hotspot
                              x="42%" y="85%"
                              variant="brand"
                              label="Leg Stability"
                              status="Normal"
                              active={activeDiagnosis === 'Leg Stability'}
                              onClick={() => handleHotspotClick('Leg Stability')}
                              onClose={() => setActiveDiagnosis('')}
                           />
                        </Flex>

                        {/* Detail Card Overlay: Reference 2 Style */}
                        <AnimatePresence mode="wait">
                           <motion.div
                              key={viewedDiagnosis}
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                              transition={{ type: "spring", stiffness: 300, damping: 30 }}
                              className="flex-1 w-full"
                           >
                              <Box p={{ initial: 6, sm: 8 }} className="bg-surface border border-border/60 rounded-[32px] shadow-premium relative z-10 overflow-hidden w-full h-full min-h-[400px]">
                                 <HStack align="stretch" gap={8} className="h-full">
                                    {/* Left Column: Diagnostics Text */}
                                    <VStack gap={6} className="h-full flex-1">
                                       {/* 1. Problem Header */}
                                       <HStack align="center" gap={3}>
                                          <Flex align="center" justify="center" p={2} className="w-10 h-10 rounded-xl bg-surface border border-border/40 text-brand-primary shadow-sm">
                                             <currentDiag.icon size={24} weight="fill" />
                                          </Flex>
                                          <Heading size="6" className="font-bold text-foreground tracking-tight">{currentDiag.title}</Heading>
                                       </HStack>

                                       {/* 2. Scrollable Feedback */}
                                       <Box className="flex-1 overflow-y-auto pr-2 custom-scrollbar max-h-[250px]">
                                          <VStack gap={8}>
                                             {currentDiag.feedbacks.map((fb, idx) => (
                                                <VStack key={fb.doctor + idx} gap={4}>
                                                   <Text variant="caption" className="opacity-70 leading-relaxed text-foreground">
                                                      {fb.desc}
                                                   </Text>
                                                   <HStack align="center" gap={3}>
                                                      <Box className="w-9 h-9 rounded-full overflow-hidden border border-border/40">
                                                         <img src={fb.avatar} alt={fb.doctor} className="w-full h-full object-cover" />
                                                      </Box>
                                                      <Text variant="xs" weight="bold" color="text-foreground">{fb.doctor}</Text>
                                                   </HStack>
                                                </VStack>
                                             ))}
                                          </VStack>
                                       </Box>
                                    </VStack>

                                    {/* Right Column: Scans/Images */}
                                    <HStack gap={3} align="center" className="shrink-0">
                                       {currentDiag.images.map((img, i) => (
                                          <Box key={img + i} className="w-[120px] sm:w-[150px] aspect-4/5 rounded-sm overflow-hidden bg-surface-muted border border-border/20 group cursor-pointer relative">
                                             <Image src={img} alt="Scan" width={150} height={150} className="object-cover group-hover:scale-105 transition-transform duration-700" />
                                             <Box className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
                                          </Box>
                                       ))}
                                    </HStack>
                                 </HStack>
                              </Box>
                           </motion.div>
                        </AnimatePresence>
                     </Flex>
                  </VStack>
               </Box>

               {/*  Your Prescriptions (Mature Style) */}
               <Box p={{ initial: 4, lg: 6 }} className={sectionsClass}>
                  <VStack gap={6}>
                     <Flex align="center" justify="between">
                        <VStack gap={1.5}>
                           <Text variant="label" className="leading-none">Your Prescriptions</Text>
                           <Text variant="caption" className="text-text-muted/60 leading-none">Active medications to take</Text>
                        </VStack>
                        <Button
                           variant="link"
                           size="xs"
                        >
                           View Full List
                        </Button>
                     </Flex>

                     <Grid cols={{ initial: 1, md: 3 }} gap={{ initial: 4, lg: 5 }}>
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
                  </VStack>
               </Box>

            </VStack>
            {/* Right Perspective: Appointments (4/12) */}
            <VStack className="md:col-span-4 mt-8 md:mt-0" gap={{ initial: 6, md: 8 }}>
               {/*  Upcoming Appointments (Mature Style) */}
               <Box p={{ initial: 4, lg: 6 }} className={sectionsClass}>
                  <VStack gap={6}>
                     <Flex align="start" justify="between" className="mb-2">
                        <VStack gap={1.5}>
                           <Text variant="label" className="leading-none">Upcoming Appointments</Text>
                           <Text variant="caption" className="text-text-muted/60 leading-none">Scheduled visits and procedures</Text>
                        </VStack>
                        <Hide when={false} className="text-xs font-black uppercase text-text-muted/40 tracking-widest mt-1">Today</Hide>
                     </Flex>

                     {/* Mini Calendar strip */}
                     <Flex justify="between" align="center" p={2} className="mb-6 bg-surface/40 rounded-lg border border-border/10">
                        {[8, 9, 10, 11, 12, 13, 14].map((d) => (
                           <VStack key={d} align="center" gap={1} py={3} className={cn(
                              "w-10 rounded-2xl transition-all cursor-pointer",
                              d === 10 ? 'bg-brand-primary text-foreground shadow-glow-primary scale-110' : 'text-text-muted/60 hover:bg-surface/60'
                           )}>
                              <Text variant="xs" className="font-bold opacity-60">Sun</Text>
                              <Text variant="sm" className="font-black">{d}</Text>
                           </VStack>
                        ))}
                     </Flex>

                     <VStack gap={4}>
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
                           active={false}
                        />
                        <AppointmentItem
                           title="Metabolic Follow-up"
                           doctor="Dr. Michael Chen"
                           specialty="Internal Medicine"
                           time="10:00AM"
                           active={false}
                        />
                     </VStack>

                     <Spacer flex />

                     <VStack p={4} gap={2} className="bg-brand-primary/5 rounded-2xl border border-brand-primary/10">
                        <Text variant="xs" weight="black" color="text-brand-primary" className="uppercase tracking-[0.2em]">Pro Tip</Text>
                        <Text variant="sm" className="text-foreground/60 leading-relaxed italic">
                           &quot;Remember to bring your latest EEG reports for the MRI preparation.&quot;
                        </Text>
                     </VStack>
                  </VStack>
               </Box>
            </VStack>
         </Grid>
      </VStack>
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
   onClose?: () => void;
}

/** Hotspot Utility */
function Hotspot({ x, y, variant = "brand", label, status, active = false, onClick, onClose }: HotspotProps) {
   const colors: Record<string, string> = {
      brand: "bg-brand-primary",
      secondary: "bg-brand-secondary",
      accent: "bg-brand-accent",
   }
   const colorClass = colors[variant] || colors.brand

   return (
      <Flex align="center" justify="center" className="absolute z-20 -translate-x-1/2 -translate-y-1/2 w-3 h-3" style={{ left: x, top: y }}>
         <Show when={active}>
            <Box className={cn("w-full h-full rounded-full absolute opacity-40 animate-ping", colorClass)} />
         </Show>
         <Box
            as="button"
            onClick={onClick}
            onKeyDown={(e) => e.key === 'Enter' && onClick()}
            role="button"
            tabIndex={0}
            aria-label={`Diagnosis hotspot for ${label}`}
            className={cn("w-3 h-3 rounded-full border-2 border-surface relative z-10 cursor-pointer shadow-sm hover:scale-150 transition-transform shrink-0", colorClass)}
         />
         <Show when={active && !!label}>
            <VStack p={2} gap={2} className="absolute left-6 top-1/2 -translate-y-1/2 whitespace-nowrap bg-zinc-900/95 backdrop-blur-md text-white rounded-2xl shadow-premium animate-in fade-in zoom-in-95 slide-in-from-left-8 duration-500 z-100 border border-white/5 min-w-[140px]">
               <HStack justify="between" align="center" gap={3}>
                  <Text variant="xs" weight="black" color="text-white">{label}</Text>
                  <button
                     onClick={(e) => {
                        e.stopPropagation();
                        onClose?.();
                     }}
                     className="p-1 hover:bg-white/10 rounded-md transition-colors"
                  >
                     <X size={12} weight="bold" className="text-white/40 hover:text-white" />
                  </button>
               </HStack>
               <Flex align="center" gap={2.5}>
                  <Box className={cn("w-2 h-2 rounded-full shadow-glow animate-pulse", colorClass)} />
                  <Badge variant={variant} className="bg-transparent border-none text-white/40 p-0 font-black uppercase tracking-widest text-xs">{status}</Badge>
               </Flex>
               <Box className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-zinc-900/95 rotate-45 border-l border-b border-white/5" />
            </VStack>
         </Show>
      </Flex>
   );
}

interface AppointmentItemProps {
   title: string;
   doctor: string;
   specialty: string;
   time: string;
   active?: boolean;
}

/**  Appointment Item Utility */
function AppointmentItem({ title, doctor, specialty, time, active = false }: AppointmentItemProps) {
   return (
      <VStack p={5} gap={4} className={cn(
         "bg-surface border rounded-[20px] transition-all duration-500 group cursor-pointer shadow-sm relative overflow-hidden",
         active ? "border-brand-primary/40 bg-brand-primary/2" : "border-border/10 hover:border-border/30 hover:bg-surface-muted/30"
      )}>
         {active && <Box className="absolute left-0 top-0 bottom-0 w-1 bg-brand-primary" />}
         <HStack align="center" justify="between">
            <Heading size="6" className="font-black tracking-tight text-foreground">{title}</Heading>
            <Button size="sm" className={cn("h-7 px-4 rounded-lg text-xs font-black uppercase border-none", active ? "bg-brand-primary text-white" : "bg-surface-muted text-text-muted")}>Join Now</Button>
         </HStack>
         <HStack align="center" justify="between">
            <HStack align="center" gap={3}>
               <Flex align="center" justify="center" className="w-9 h-9 rounded-xl bg-surface border border-border overflow-hidden">
                  <img src="https://images.unsplash.com/photo-1559839734-2b71f1e194da?w=100" alt={doctor} className="w-full h-full object-cover" />
               </Flex>
               <VStack gap={0}>
                  <Text variant="sm" weight="bold" color="text-foreground">{doctor}</Text>
                  <Text variant="xs" color="text-foreground" className="opacity-40 uppercase tracking-tighter">{specialty}</Text>
               </VStack>
            </HStack>
            <HStack align="center" gap={1.5} px={2} py={1} className="rounded-full bg-surface border border-border/40">
               <Clock size={12} className="text-brand-primary/60" />
               <Text variant="xs" weight="bold" color="text-foreground" className="uppercase tracking-tight">{time}</Text>
            </HStack>
         </HStack>
      </VStack>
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

/** Prescription Card Component */
function PrescriptionCard({ name, instruction, times }: PrescriptionCardProps) {
   return (
      <HStack p={4} gap={2} align="start" className="bg-surface border border-border/60 rounded-sm border-l-3 border-l-brand-primary shadow-sm">
         <Flex align="center" justify="center" p={1} className="rounded-full bg-brand-primary/5 border border-brand-primary/10 text-brand-primary shadow-inner">
            <NoteIcon size={18} />
         </Flex>
         <VStack gap={1} className="flex-1">
            <HStack align="center" justify="between">
               <Heading size="6">{name}</Heading>
            </HStack>
            <Text variant="caption" className="opacity-60 italic leading-snug text-foreground">&quot;{instruction}&quot;</Text>
            <HStack gap={2} className="text-foreground">
               {['Morning', 'Afternoon', 'Evening'].map((t) => (
                  <HStack key={t} align="center" gap={2} className={`transition-all duration-300 ${times[t.toLowerCase() as keyof typeof times] ? 'opacity-100' : 'opacity-15 grayscale'}`}>
                     <Flex align="center" justify="center" className="w-4 h-4 rounded-full bg-brand-primary/10">
                        <Box className="w-1.5 h-1.5 rounded-full bg-brand-primary shadow-glow-primary" />
                     </Flex>
                     <VStack gap={0}>
                        <Text variant="xs" as="span">{t}</Text>
                        <Text variant="xs" as="span">1 pill</Text>
                     </VStack>

                  </HStack>
               ))}
            </HStack>
         </VStack>
      </HStack>
   );
}
