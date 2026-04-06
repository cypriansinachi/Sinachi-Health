'use client';

import { Pill, Package, ClockCounterClockwise, Warning, ArrowRight } from '@phosphor-icons/react';
import {
  Heading, Text, VStack, HStack, Grid, Box, Flex, Button,
} from '@sinachi/ui';

const sectionClass = 'bg-surface/40 border border-border/60 rounded-sm relative overflow-hidden';

const recentOrders = [
  { id: 'RX-4521', patient: 'Monica Geller', items: 3, status: 'Ready', time: '2 min ago' },
  { id: 'RX-4520', patient: 'Ross Geller', items: 1, status: 'Preparing', time: '8 min ago' },
  { id: 'RX-4519', patient: 'Chandler Bing', items: 2, status: 'Awaiting Stock', time: '15 min ago' },
  { id: 'RX-4518', patient: 'Rachel Green', items: 4, status: 'Dispensed', time: '1 hr ago' },
];

export function PharmacyDashboard() {
  return (
    <VStack gap={{ initial: 8, lg: 10 }} pb={20}>
      <HStack align="center" gap={3}>
        <Heading size="3" as="h1" className="font-extrabold tracking-tight text-foreground">
          Pharmacy Center
        </Heading>
      </HStack>

      <Grid cols={{ initial: 1, md: 2, lg: 4 }} gap={{ initial: 4, lg: 5 }}>
        {[
          { icon: Package, label: 'Pending Orders', value: '18', color: 'text-brand-primary', bg: 'bg-brand-primary/5' },
          { icon: Pill, label: 'Dispensed Today', value: '42', color: 'text-brand-secondary', bg: 'bg-brand-secondary/5' },
          { icon: Warning, label: 'Low Stock Items', value: '5', color: 'text-brand-accent', bg: 'bg-brand-accent/5' },
          { icon: ClockCounterClockwise, label: 'Avg. Fill Time', value: '12m', color: 'text-brand-primary', bg: 'bg-brand-primary/5' },
        ].map((stat) => (
          <Box key={stat.label} p={{ initial: 4, lg: 5 }} className={sectionClass}>
            <VStack gap={3}>
              <Flex align="center" justify="center" className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={22} weight="duotone" />
              </Flex>
              <VStack gap={1}>
                <Text variant="xs" className="text-text-muted/60 font-bold uppercase tracking-wider">{stat.label}</Text>
                <Heading size="4" className="font-black">{stat.value}</Heading>
              </VStack>
            </VStack>
          </Box>
        ))}
      </Grid>

      <Box p={{ initial: 4, lg: 6 }} className={sectionClass}>
        <VStack gap={5}>
          <HStack align="center" justify="between">
            <VStack gap={1.5}>
              <Text variant="label" className="leading-none">Recent Prescription Orders</Text>
              <Text variant="caption" className="text-text-muted/60 leading-none">Incoming and processed orders</Text>
            </VStack>
            <Button variant="link" size="xs">View All Orders</Button>
          </HStack>
          <VStack gap={3}>
            {recentOrders.map((order) => (
              <HStack
                key={order.id}
                align="center"
                justify="between"
                p={4}
                className="rounded-xl bg-surface border border-border/30 hover:border-brand-primary/20 transition-all cursor-pointer group"
              >
                <HStack align="center" gap={4}>
                  <Text variant="xs" className="font-black text-brand-primary/60 tracking-wider">{order.id}</Text>
                  <VStack gap={0}>
                    <Text variant="sm" className="font-bold">{order.patient}</Text>
                    <Text variant="xs" className="text-text-muted/50">{order.items} item{order.items > 1 ? 's' : ''}</Text>
                  </VStack>
                </HStack>
                <HStack align="center" gap={4}>
                  <Text variant="xs" className="text-text-muted/40">{order.time}</Text>
                  <Box className={`px-2 py-0.5 rounded-full text-micro font-black uppercase tracking-wider ${
                    order.status === 'Ready' ? 'bg-green-500/10 text-green-600' :
                    order.status === 'Dispensed' ? 'bg-blue-500/10 text-blue-600' :
                    order.status === 'Preparing' ? 'bg-amber-500/10 text-amber-600' :
                    'bg-red-500/10 text-red-600'
                  }`}>
                    {order.status}
                  </Box>
                  <ArrowRight size={14} className="text-text-muted/20 group-hover:text-brand-primary transition-colors" />
                </HStack>
              </HStack>
            ))}
          </VStack>
        </VStack>
      </Box>

      {/* TODO: Expand with inventory management, drug interaction checker, supplier integration */}
    </VStack>
  );
}
