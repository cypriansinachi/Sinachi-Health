"use client";

import { Button, Logo, Container, Flex, VStack, HStack, Grid, Heading, Text } from '@sinachi/ui';

export default function HubPage() {
  return (
    <VStack className="min-h-screen bg-background text-foreground animate-fade-in transition-colors duration-300" gap={0}>
      {/* Header */}
      <HStack as="header" align="center" justify="between" className="h-20 border-b border-border/10 px-8 bg-surface/40 backdrop-blur-xl fixed top-0 left-0 right-0 z-50">
        <HStack align="center" gap={3}>
          <Logo size={32} variant="icon" />
          <span className="text-lg font-bold tracking-tighter uppercase text-foreground">SINACHI <span className="text-brand-primary">HUB</span></span>
        </HStack>
        <HStack gap={4}>
          <Button variant="ghost" size="sm">Explore</Button>
          <Button variant="ghost" size="sm">Tribe</Button>
          <Button size="sm">Write Post</Button>
        </HStack>
      </HStack>

      <Container className="pt-32 pb-20 px-6 max-w-5xl">
        <VStack gap={12}>
            <VStack gap={4}>
            <Heading variant="h1" className="text-4xl font-bold tracking-tight">Public Feed</Heading>
            <Text className="text-text-medium">Welcome to the Hub—the central place for health knowledge and community stories.</Text>
            </VStack>

            {/* Categories/Tribe Picker */}
            <HStack gap={3} className="overflow-x-auto pb-4 no-scrollbar">
            {['All Posts', 'Healthy Living', 'Medical News', 'Tribe Discussions', 'Doctor Insights', 'Case Studies'].map((cat, i) => (
                <Button key={cat} variant={i === 0 ? 'primary' : 'outline'} size="sm" className="whitespace-nowrap px-6 rounded-full">{cat}</Button>
            ))}
            </HStack>

            <Grid cols={{ initial: 1, md: 2 }} gap={8}>
            {[
                { title: "Building a resilient health tribe: Why community matters", author: "Dr. Sinachi", date: "2 hours ago", color: "var(--brand-primary)" },
                { title: "The medical wallet: Security first for pharmaceutical shopping", author: "Wazima Team", date: "5 hours ago", color: "var(--success)" },
                { title: "Understanding NCDs: Prevention is always better than cure", author: "Prof. Carter", date: "1 day ago", color: "var(--brand-accent)" },
                { title: "Digital healthcare transformation in Western Africa", author: "Journal Med", date: "2 days ago", color: "var(--brand-secondary)" }
            ].map((post, k) => (
                <VStack key={k} className="group bg-surface hover:shadow-premium p-8 rounded-[2rem] border border-border/20 transition-all cursor-pointer shadow-sm" gap={6}>
                <HStack align="center" justify="between">
                    <span className="text-xs font-semibold uppercase tracking-widest px-3 py-1 bg-surface ring-1 ring-border rounded-lg text-text-muted">{post.date}</span>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: post.color }} />
                </HStack>
                <Heading variant="h3" className="text-2xl font-bold group-hover:text-brand-primary transition-colors leading-tight">{post.title}</Heading>
                <HStack align="center" justify="between" className="mt-auto pt-6 border-t border-border/10">
                    <HStack align="center" gap={2}>
                    <div className="w-8 h-8 rounded-full bg-brand-primary/10 flex items-center justify-center text-[10px] font-bold text-brand-primary">{post.author[0]}</div>
                    <span className="text-sm font-semibold opacity-80">{post.author}</span>
                    </HStack>
                    <Button variant="ghost" size="sm" className="text-xs font-bold uppercase group-hover:translate-x-1 transition-transform">Read More →</Button>
                </HStack>
                </VStack>
            ))}
            </Grid>
        </VStack>
      </Container>
    </VStack>
  );
}
