"use client";

import { 
  Heading, 
  Text, 
  VStack, 
  HStack, 
  Grid, 
  Container, 
  Badge,
  cn
} from '@sinachi/ui';
import { 
  Pulse
} from '@phosphor-icons/react';

export default function KitchenSinkPage() {
  return (
    <Container className="py-12 pb-32">
      <VStack gap={16}>
        
        {/* 🚀 Header */}
        <VStack gap={4} className="border-b border-border/10 pb-12">
          <HStack gap={3} align="center">
            <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
              <Pulse size={28} weight="fill" />
            </div>
            <Heading variant="h2" className="text-4xl font-black tracking-tight">System Primitives</Heading>
          </HStack>
          <Text className="text-text-muted max-w-2xl text-lg opacity-60">
            A centralized architectural reference for the Sinachi Health UI suite. 
            Use these primitives to maintain 100% design fidelity and JIT-safe responsiveness.
          </Text>
        </VStack>

        {/* 🧱 Section: Typography */}
        <VStack gap={8}>
          <HStack gap={3} align="center">
            <Text className="text-brand-primary font-black uppercase tracking-widest text-sm">01</Text>
            <Heading variant="h4" className="font-extrabold">Typography Scale</Heading>
          </HStack>
          
          <VStack gap={6} className="bg-surface/30 border border-border/50 rounded-[32px] p-8">
            <VStack gap={2}>
               <Text variant="tiny" className="opacity-30 font-black uppercase tracking-widest">Variant: h1</Text>
               <Heading variant="h1">The Future of Health</Heading>
            </VStack>
            <VStack gap={2}>
               <Text variant="tiny" className="opacity-30 font-black uppercase tracking-widest">Variant: h2</Text>
               <Heading variant="h2">The Future of Health</Heading>
            </VStack>
            <VStack gap={2}>
               <Text variant="tiny" className="opacity-30 font-black uppercase tracking-widest">Variant: body</Text>
               <Text>Standard body text for descriptions and general content. High readability optimized for medical records.</Text>
            </VStack>
            <VStack gap={2}>
               <Text variant="tiny" className="opacity-30 font-black uppercase tracking-widest">Variant: tiny</Text>
               <Text variant="tiny" className="font-black uppercase tracking-[0.3em]">System Authentication Active</Text>
            </VStack>
          </VStack>
        </VStack>

        {/* 🧊 Section: Layout Primitives */}
        <VStack gap={8}>
          <HStack gap={3} align="center">
            <Text className="text-brand-primary font-black uppercase tracking-widest text-sm">02</Text>
            <Heading variant="h4" className="font-extrabold">Layout Primitives</Heading>
          </HStack>

          <Grid cols={{ initial: 1, lg: 2 }} gap={8}>
            <VStack gap={4} className="bg-surface/30 border border-border/50 rounded-[32px] p-8">
              <Heading variant="h6" className="font-black opacity-40 mb-4">VStack (Vertical Stack)</Heading>
              <VStack gap={4} className="p-4 bg-brand-primary/5 border border-dashed border-brand-primary/20 rounded-xl text-center">
                 <div className="bg-brand-primary text-white p-2 rounded-lg font-bold">Item 1</div>
                 <div className="bg-brand-primary text-white p-2 rounded-lg font-bold">Item 2</div>
                 <div className="bg-brand-primary text-white p-2 rounded-lg font-bold">Item 3</div>
              </VStack>
            </VStack>

            <VStack gap={4} className="bg-surface/30 border border-border/50 rounded-[32px] p-8">
              <Heading variant="h6" className="font-black opacity-40 mb-4">HStack (Horizontal Stack)</Heading>
              <HStack gap={4} justify="center" className="p-4 bg-brand-secondary/5 border border-dashed border-brand-secondary/20 rounded-xl">
                 <div className="bg-brand-secondary text-white p-2 rounded-lg font-bold">Item 1</div>
                 <div className="bg-brand-secondary text-white p-2 rounded-lg font-bold">Item 2</div>
                 <div className="bg-brand-secondary text-white p-2 rounded-lg font-bold">Item 3</div>
              </HStack>
            </VStack>
          </Grid>
        </VStack>

        {/* 🏷️ Section: Feedback & Indicators */}
        <VStack gap={8}>
          <HStack gap={3} align="center">
            <Text className="text-brand-primary font-black uppercase tracking-widest text-sm">03</Text>
            <Heading variant="h4" className="font-extrabold">Badges & Status</Heading>
          </HStack>

          <HStack gap={4} wrap="wrap" className="bg-surface/30 border border-border/50 rounded-[32px] p-8">
             <Badge variant="brand">Active User</Badge>
             <Badge variant="secondary">In Progress</Badge>
             <Badge variant="accent">New Update</Badge>
             <Badge variant="success">Completed</Badge>
             <Badge variant="error">System Failure</Badge>
             <Badge variant="outline">Secondary View</Badge>
          </HStack>
        </VStack>

        {/* 🎨 Section: Color Intelligence */}
        <VStack gap={8}>
          <HStack gap={3} align="center">
            <Text className="text-brand-primary font-black uppercase tracking-widest text-sm">04</Text>
            <Heading variant="h4" className="font-extrabold">Brand Identity (OKLCH)</Heading>
          </HStack>

          <Grid cols={{ initial: 2, md: 3, lg: 5 }} gap={4}>
            {[
              { label: 'Primary', color: 'bg-brand-primary', desc: 'Medical Core' },
              { label: 'Secondary', color: 'bg-brand-secondary', desc: 'Intelligence' },
              { label: 'Accent', color: 'bg-brand-accent', desc: 'Attention' },
              { label: 'Success', color: 'bg-success', desc: 'Resolution' },
              { label: 'Error', color: 'bg-error', desc: 'Critical Path' },
            ].map((token) => (
              <VStack key={token.label} gap={4} className="bg-surface/30 border border-border/50 rounded-3xl p-6 text-center">
                 <div className={cn("aspect-square w-full rounded-2xl shadow-premium", token.color)} />
                 <VStack gap={1}>
                    <Text className="font-black text-sm">{token.label}</Text>
                    <Text variant="tiny" className="opacity-40">{token.desc}</Text>
                 </VStack>
              </VStack>
            ))}
          </Grid>
        </VStack>

      </VStack>
    </Container>
  );
}
