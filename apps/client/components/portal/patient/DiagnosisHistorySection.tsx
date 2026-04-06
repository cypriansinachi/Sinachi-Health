'use client';

import {
  Button,
  Heading,
  Text,
  DateSelect,
  Flex,
  VStack,
  HStack,
  Box,
  Show,
  cn,
} from '@sinachi/ui';
import { ChatCircleDots, Eye, ArrowRight } from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Hotspot } from './patient-widgets';
import type { DiagnosisDetail } from '@/lib/mocks/patient-dashboard';

const sectionsClass = 'bg-surface/40 border border-border/60 rounded-2xl relative overflow-hidden';

interface DiagnosisHistorySectionProps {
  diagnoses: Record<string, DiagnosisDetail>;
  activeDiagnosis: string;
  viewedDiagnosis: string;
  onHotspotSelect: (key: string) => void;
  onHotspotClose: () => void;
  onReviewLabs: () => void;
}

export function DiagnosisHistorySection({
  diagnoses,
  activeDiagnosis,
  viewedDiagnosis,
  onHotspotSelect,
  onHotspotClose,
  onReviewLabs,
}: DiagnosisHistorySectionProps) {
  const currentDiag = diagnoses[viewedDiagnosis] || diagnoses['Heart Rhythm'];
  const DiagnosisIcon = currentDiag.icon;
  const diagKeys = Object.keys(diagnoses);

  return (
    <Box p={{ initial: 4, lg: 6 }} className={sectionsClass}>
      <VStack gap={8}>
        {/* Header */}
        <HStack
          direction={{ initial: 'col', sm: 'row' }}
          align={{ initial: 'start', sm: 'center' }}
          justify="between"
          gap={6}
          className="relative z-20"
        >
          <VStack gap={1.5}>
            <Text variant="label" className="leading-none">
              History of Diagnosis
            </Text>
            <Text variant="caption" className="text-text-muted/60 leading-none">
              Review past medical assessments
            </Text>
          </VStack>
          <HStack align="center" gap={4} className="w-full sm:w-auto">
            <Button variant="link" size="xs" onClick={onReviewLabs} className="gap-1.5">
              Review All Lab Reports
              <ArrowRight size={12} />
            </Button>
            <Show when={true} className="hidden sm:flex">
              <DateSelect />
            </Show>
          </HStack>
        </HStack>

        {/* Diagnosis selector pills */}
        <HStack gap={2} className="flex-wrap relative z-20">
          {diagKeys.map((key) => {
            const isViewed = viewedDiagnosis === key;
            const DiagIcon = diagnoses[key]!.icon;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onHotspotSelect(key)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold tracking-tight transition-all border',
                  isViewed
                    ? 'bg-brand-primary/10 text-brand-primary border-brand-primary/20'
                    : 'bg-surface text-text-muted/60 border-border/30 hover:text-foreground hover:border-border/50'
                )}
              >
                <DiagIcon size={14} weight={isViewed ? 'fill' : 'regular'} />
                {key}
              </button>
            );
          })}
        </HStack>

        {/* Body + Detail layout */}
        <Flex
          direction={{ initial: 'col', md: 'row' }}
          align={{ initial: 'center', md: 'start' }}
          gap={{ initial: 8, lg: 10 }}
          className="relative z-10"
        >
          {/* Body diagram */}
          <Flex direction="col" align="center" justify="center" className="relative w-full max-w-[260px] aspect-[1/1.6] shrink-0">
            <Box className="absolute inset-0 bg-brand-primary/5 rounded-full blur-[80px] animate-pulse" />

            <svg
              viewBox="0 0 200 350"
              className="w-full h-full text-brand-primary/20 drop-shadow-2xl"
              aria-hidden
            >
              <path fill="currentColor" d="M100,5 C112,5 120,12 120,25 C120,38 112,45 100,45 C88,45 80,38 80,25 C80,12 88,5 100,5 Z" />
              <path fill="currentColor" d="M92,45 L108,45 L108,55 L92,55 Z" />
              <path
                fill="currentColor"
                d="M70,70 C70,60 85,55 100,55 C115,55 130,60 130,70 L145,85 L155,140 L162,185 L155,190 L148,160 C145,185 140,210 140,230 L130,340 L110,340 L105,210 L95,210 L90,340 L70,340 L60,230 C60,210 55,185 52,160 L45,190 L38,185 L45,140 L55,85 L70,70 Z"
              />
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
                strokeDasharray="2 2"
                className="opacity-20"
                d="M100,55 L100,210 M70,85 L130,85 M85,145 L115,145"
              />
            </svg>

            <Hotspot x="50%" y="8%" variant="accent" label="Brain Optimization" status="Good" active={activeDiagnosis === 'Brain Optimization'} onClick={() => onHotspotSelect('Brain Optimization')} onClose={onHotspotClose} />
            <Hotspot x="50%" y="30%" variant="brand" label="Heart Rhythm" status="Normal" active={activeDiagnosis === 'Heart Rhythm'} onClick={() => onHotspotSelect('Heart Rhythm')} onClose={onHotspotClose} />
            <Hotspot x="55%" y="45%" variant="secondary" label="Digestive System" status="Normal" active={activeDiagnosis === 'Digestive System'} onClick={() => onHotspotSelect('Digestive System')} onClose={onHotspotClose} />
            <Hotspot x="42%" y="85%" variant="brand" label="Leg Stability" status="Normal" active={activeDiagnosis === 'Leg Stability'} onClick={() => onHotspotSelect('Leg Stability')} onClose={onHotspotClose} />
          </Flex>

          {/* Detail panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={viewedDiagnosis}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              className="flex-1 w-full min-w-0"
            >
              <VStack gap={6} className="w-full">
                {/* Title card */}
                <HStack align="center" gap={3} p={4} className="bg-surface border border-border/40 rounded-xl">
                  <Flex
                    align="center"
                    justify="center"
                    className="w-11 h-11 rounded-lg bg-brand-primary/10 text-brand-primary shadow-sm shrink-0"
                  >
                    <DiagnosisIcon size={22} weight="fill" />
                  </Flex>
                  <VStack gap={0.5} className="flex-1">
                    <Heading size="6" className="font-bold text-foreground tracking-tight">
                      {currentDiag.title}
                    </Heading>
                    <Text variant="xs" className="text-text-muted/50">
                      {currentDiag.feedbacks.length} doctor{currentDiag.feedbacks.length > 1 ? 's' : ''} reviewed
                    </Text>
                  </VStack>
                  <Button variant="outline" size="sm" className="gap-1.5 h-8 rounded-lg text-2xs font-bold border-border/40">
                    <Eye size={13} />
                    Details
                  </Button>
                </HStack>

                {/* Doctor feedback cards */}
                <VStack gap={3}>
                  {currentDiag.feedbacks.map((fb, idx) => (
                    <VStack
                      key={fb.doctor + idx}
                      gap={4}
                      p={4}
                      className="bg-surface border border-border/30 rounded-xl hover:border-border/50 transition-all"
                    >
                      {/* Doctor identity */}
                      <HStack align="center" gap={3}>
                        <Box className="w-9 h-9 rounded-full overflow-hidden border-2 border-brand-primary/20 shrink-0">
                          <img src={fb.avatar} alt={fb.doctor} className="w-full h-full object-cover" />
                        </Box>
                        <VStack gap={0}>
                          <Text variant="sm" className="font-bold text-foreground">{fb.doctor}</Text>
                          <Text variant="xs" className="text-text-muted/40">Medical Assessment</Text>
                        </VStack>
                        <ChatCircleDots size={16} className="ml-auto text-text-muted/20" />
                      </HStack>

                      {/* Feedback text */}
                      <Text variant="caption" className="text-foreground/60 leading-relaxed">
                        {fb.desc}
                      </Text>
                    </VStack>
                  ))}
                </VStack>

                {/* Scan images */}
                <VStack gap={3}>
                  <Text variant="xs" className="font-black text-text-muted/40 uppercase tracking-[0.15em]">
                    Scan Images
                  </Text>
                  <HStack gap={3}>
                    {currentDiag.images.map((img, i) => (
                      <Box
                        key={img + i}
                        className="w-[120px] sm:w-[140px] aspect-4/5 rounded-xl overflow-hidden bg-surface-muted border border-border/20 group cursor-pointer relative shadow-sm hover:shadow-md transition-all"
                      >
                        <Image
                          src={img}
                          alt="Scan"
                          width={140}
                          height={175}
                          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700"
                        />
                        <Box className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
                        <Flex
                          align="center"
                          justify="center"
                          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 backdrop-blur-[1px]"
                        >
                          <Eye size={20} className="text-white drop-shadow-lg" />
                        </Flex>
                      </Box>
                    ))}
                  </HStack>
                </VStack>
              </VStack>
            </motion.div>
          </AnimatePresence>
        </Flex>
      </VStack>
    </Box>
  );
}
