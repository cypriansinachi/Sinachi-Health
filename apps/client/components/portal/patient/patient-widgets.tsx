'use client';

import { Clock, NoteIcon, X } from '@phosphor-icons/react';
import {
  Button,
  Heading,
  Text,
  cn,
  Badge,
  Box,
  Show,
  Flex,
  VStack,
  HStack,
} from '@sinachi/ui';

export interface HotspotProps {
  x: string;
  y: string;
  variant?: 'brand' | 'secondary' | 'accent';
  label: string;
  status: string;
  active?: boolean;
  onClick: () => void;
  onClose?: () => void;
}

export function Hotspot({
  x,
  y,
  variant = 'brand',
  label,
  status,
  active = false,
  onClick,
  onClose,
}: HotspotProps) {
  const colors: Record<string, string> = {
    brand: 'bg-brand-primary',
    secondary: 'bg-brand-secondary',
    accent: 'bg-brand-accent',
  };
  const colorClass = colors[variant] || colors.brand;

  return (
    <Flex
      align="center"
      justify="center"
      className="absolute z-20 -translate-x-1/2 -translate-y-1/2 w-3 h-3"
      style={{ left: x, top: y }}
    >
      <Show when={active}>
        <Box className={cn('w-full h-full rounded-full absolute opacity-40 animate-ping', colorClass)} />
      </Show>
      <Box
        as="button"
        onClick={onClick}
        onKeyDown={(e) => e.key === 'Enter' && onClick()}
        role="button"
        tabIndex={0}
        aria-label={`Diagnosis hotspot for ${label}`}
        className={cn(
          'w-3 h-3 rounded-full border-2 border-surface relative z-10 cursor-pointer shadow-sm hover:scale-150 transition-transform shrink-0',
          colorClass
        )}
      />
      <Show when={active && !!label}>
        <VStack
          p={2}
          gap={2}
          className="absolute left-6 top-1/2 -translate-y-1/2 whitespace-nowrap bg-zinc-900/95 backdrop-blur-md text-white rounded-xl shadow-premium animate-in fade-in zoom-in-95 slide-in-from-left-8 duration-500 z-100 border border-white/5 min-w-[140px]"
        >
          <HStack justify="between" align="center" gap={3}>
            <Text variant="xs" weight="black" color="text-white">
              {label}
            </Text>
            <button
              type="button"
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
            <Box className={cn('w-2 h-2 rounded-full shadow-glow animate-pulse', colorClass)} />
            <Badge
              variant={variant}
              className="bg-transparent border-none text-white/40 p-0 font-black uppercase tracking-widest text-xs"
            >
              {status}
            </Badge>
          </Flex>
          <Box className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-zinc-900/95 rotate-45 border-l border-b border-white/5" />
        </VStack>
      </Show>
    </Flex>
  );
}

export interface AppointmentItemProps {
  title: string;
  doctor: string;
  specialty: string;
  time: string;
  active?: boolean;
}

export function AppointmentItem({ title, doctor, specialty, time, active = false }: AppointmentItemProps) {
  return (
    <VStack
      p={5}
      gap={4}
      className={cn(
        'bg-surface border rounded-xl transition-all duration-500 group cursor-pointer shadow-sm relative overflow-hidden',
        active
          ? 'border-brand-primary/40 bg-brand-primary/2'
          : 'border-border/10 hover:border-border/30 hover:bg-surface-muted/30'
      )}
    >
      {active && <Box className="absolute left-0 top-0 bottom-0 w-1 bg-brand-primary" />}
      <HStack align="center" justify="between">
        <Heading size="6" className="font-black tracking-tight text-foreground">
          {title}
        </Heading>
        <Button
          size="sm"
          className={cn(
            'h-7 px-4 rounded-lg text-xs font-black uppercase border-none',
            active ? 'bg-brand-primary text-white' : 'bg-surface-muted text-text-muted'
          )}
        >
          Join Now
        </Button>
      </HStack>
      <HStack align="center" justify="between">
        <HStack align="center" gap={3}>
          <Flex
            align="center"
            justify="center"
            className="w-9 h-9 rounded-lg bg-surface border border-border overflow-hidden"
          >
            <img
              src="https://images.unsplash.com/photo-1559839734-2b71f1e194da?w=100"
              alt={doctor}
              className="w-full h-full object-cover"
            />
          </Flex>
          <VStack gap={0}>
            <Text variant="sm" weight="bold" color="text-foreground">
              {doctor}
            </Text>
            <Text variant="xs" color="text-foreground" className="opacity-40 uppercase tracking-tighter">
              {specialty}
            </Text>
          </VStack>
        </HStack>
        <HStack align="center" gap={1.5} px={2} py={1} className="rounded-full bg-surface border border-border/40">
          <Clock size={12} className="text-brand-primary/60" />
          <Text variant="xs" weight="bold" color="text-foreground" className="uppercase tracking-tight">
            {time}
          </Text>
        </HStack>
      </HStack>
    </VStack>
  );
}

export interface PrescriptionCardProps {
  name: string;
  instruction: string;
  times: {
    morning: boolean;
    afternoon: boolean;
    evening: boolean;
  };
}

export function PrescriptionCard({ name, instruction, times }: PrescriptionCardProps) {
  return (
    <HStack
      p={4}
      gap={2}
      align="start"
      className="bg-surface border border-border/60 rounded-xl border-l-3 border-l-brand-primary shadow-sm"
    >
      <Flex
        align="center"
        justify="center"
        p={1}
        className="rounded-full bg-brand-primary/5 border border-brand-primary/10 text-brand-primary shadow-inner"
      >
        <NoteIcon size={18} />
      </Flex>
      <VStack gap={1} className="flex-1">
        <HStack align="center" justify="between">
          <Heading size="6">{name}</Heading>
        </HStack>
        <Text variant="caption" className="opacity-60 italic leading-snug text-foreground">
          &quot;{instruction}&quot;
        </Text>
        <HStack gap={2} className="text-foreground">
          {(['Morning', 'Afternoon', 'Evening'] as const).map((t) => (
            <HStack
              key={t}
              align="center"
              gap={2}
              className={`transition-all duration-300 ${
                times[t.toLowerCase() as keyof typeof times] ? 'opacity-100' : 'opacity-15 grayscale'
              }`}
            >
              <Flex align="center" justify="center" className="w-4 h-4 rounded-full bg-brand-primary/10">
                <Box className="w-1.5 h-1.5 rounded-full bg-brand-primary shadow-glow-primary" />
              </Flex>
              <VStack gap={0}>
                <Text variant="xs" as="span">
                  {t}
                </Text>
                <Text variant="xs" as="span">
                  1 pill
                </Text>
              </VStack>
            </HStack>
          ))}
        </HStack>
      </VStack>
    </HStack>
  );
}
