import {
  ArrowRight,
  CalendarCheck,
  ChatCircleDots,
  Check,
  ClipboardText,
  Flask,
  Heartbeat,
  Hospital,
  LockKey,
  Pill,
  ShieldCheck,
  ShoppingCart,
  Sparkle,
  Stethoscope,
  UserCircle,
  Users,
  VideoCamera,
} from '@phosphor-icons/react/dist/ssr';
import type { Icon } from '@phosphor-icons/react';
import { Box, Container, Flex, Grid, Heading, HStack, Logo, Text, VStack, cn } from '@sinachi/ui';
import { Link } from '@/i18n/routing';

const NAV = [
  { label: 'Features', href: '#features' },
  { label: 'Workspaces', href: '#workspaces' },
  { label: 'Sinachi AI', href: '#ai' },
  { label: 'Security', href: '#security' },
];

const FEATURES: { icon: Icon; title: string; body: string }[] = [
  { icon: CalendarCheck, title: 'Appointments that run themselves', body: 'Book in-person or video visits, get reminders, and see every request, upcoming visit and result on one board.' },
  { icon: ClipboardText, title: 'One medical record', body: 'Lab results, imaging, prescriptions and clinician notes in a single timeline you can share with any provider.' },
  { icon: Heartbeat, title: 'Chronic care programmes', body: 'Structured plans for hypertension, diabetes and other NCDs with vitals tracking and care-team check-ins.' },
  { icon: Users, title: 'Sinachi Tribe', body: 'Moderated peer communities for people living with the same condition, with clinician-led sessions.' },
  { icon: ShoppingCart, title: 'Care Market', body: 'Order devices, medicines and recovery kits. Medicine orders are reviewed by a pharmacist before dispatch.' },
  { icon: VideoCamera, title: 'Voice & video consults', body: 'Join teleconsults from the browser, with an AI assistant that can take notes and answer follow-up questions.' },
];

const WORKSPACES: { icon: Icon; name: string; body: string; points: string[] }[] = [
  { icon: UserCircle, name: 'Patients', body: 'Your health, organised.', points: ['Records & results', 'Appointments', 'NCD programmes'] },
  { icon: Stethoscope, name: 'Doctors', body: 'A calmer clinical day.', points: ['Patient panel & charts', 'Schedule & teleconsults', 'Results inbox'] },
  { icon: Hospital, name: 'Hospitals', body: 'See the whole facility.', points: ['Beds & ER triage', 'Staff rosters', 'Billing & HMO claims'] },
  { icon: Pill, name: 'Pharmacies', body: 'Fill faster, safely.', points: ['Rx queue', 'Interaction checks', 'Inventory & expiry'] },
  { icon: Flask, name: 'Diagnostic centres', body: 'From order to release.', points: ['Test pipeline', 'Results entry', 'Equipment & QC'] },
];

// Shared link-button styles (server component, so no <Button> wrapper around <Link>).
const btnBase = 'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors';
const btnPrimary = cn(btnBase, 'bg-brand-primary text-text-light hover:bg-brand-primary-hover');
const btnOutline = cn(btnBase, 'border border-border bg-surface text-foreground hover:bg-surface-muted');
const footerLinkClass = 'inline-flex h-10 items-center text-sm text-text-muted transition-colors hover:text-foreground md:h-8';

export default function MarketingPage() {
  return (
    <VStack gap={0} className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <Box as="main" className="flex-1">
        <Hero />
        <Features />
        <Workspaces />
        <AiSection />
        <Security />
        <CallToAction />
      </Box>
      <SiteFooter />
    </VStack>
  );
}

/** One section rhythm for the whole page: same max width, gutters and vertical padding. */
function Section({
  id,
  muted,
  bordered,
  children,
}: {
  id?: string;
  muted?: boolean;
  bordered?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Box
      as="section"
      id={id}
      className={cn('scroll-mt-16', muted && 'border-y border-border/70 bg-surface-muted/40', bordered && !muted && 'border-t border-border/70')}
    >
      <Container className="max-w-7xl">
        <Box px={{ initial: 5, md: 8 }} py={{ initial: 16, lg: 24 }}>
          {children}
        </Box>
      </Container>
    </Box>
  );
}

function SiteNav() {
  return (
    <Box as="header" className="sticky top-0 z-50 border-b border-border/70 bg-background">
      <Container className="max-w-7xl">
        <HStack justify="between" gap={6} px={{ initial: 5, md: 8 }} className="h-16">
          <Link href="/" aria-label="Sinachi Health home" className="inline-flex h-10 items-center">
            <Logo size={28} variant="full" />
          </Link>
          <HStack as="nav" aria-label="Primary" gap={8} className="hidden md:flex">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="text-sm font-medium text-text-medium transition-colors hover:text-foreground">
                {item.label}
              </a>
            ))}
          </HStack>
          <HStack gap={2}>
            <Link href="/login" className={cn(btnBase, 'hidden h-9 text-text-medium hover:bg-surface-muted hover:text-foreground sm:inline-flex')}>
              Log in
            </Link>
            <Link href="/login" className={cn(btnPrimary, 'h-10 md:h-9')}>
              Get started
            </Link>
          </HStack>
        </HStack>
      </Container>
    </Box>
  );
}

function Hero() {
  return (
    <Box as="section">
      <Container className="max-w-7xl">
        <Grid cols={{ initial: 1, lg: 2 }} gap={{ initial: 12, lg: 16 }} px={{ initial: 5, md: 8 }} py={{ initial: 16, lg: 24 }} className="items-center">
          <VStack gap={8}>
            <HStack gap={2} px={3} className="h-7 w-fit rounded-full border border-border/80 bg-surface">
              <Sparkle size={14} className="text-text-muted" />
              <Text as="span" variant="xs" className="font-medium">
                Now with Sinachi AI voice consults
              </Text>
            </HStack>
            <VStack gap={5}>
              <Heading as="h1" size="1" className="max-w-xl text-balance leading-[1.1]">
                Care that connects everyone in your health journey.
              </Heading>
              <Text className="max-w-lg text-pretty text-base leading-relaxed text-text-medium md:text-lg">
                Sinachi Health brings patients, doctors, hospitals, pharmacies and labs onto one platform, so records,
                appointments, prescriptions and results move with you.
              </Text>
            </VStack>
            <HStack gap={3} wrap="wrap">
              <Link href="/login" className={cn(btnPrimary, 'h-10 px-5')}>
                Open the portal <ArrowRight size={16} />
              </Link>
              <a href="#workspaces" className={cn(btnOutline, 'h-10 px-5')}>
                See how it works
              </a>
            </HStack>
            <HStack direction={{ initial: 'col', sm: 'row' }} align={{ initial: 'start', sm: 'center' }} gap={{ initial: 2, sm: 6 }} wrap="wrap">
              {['Role-based workspaces', 'Audit-logged access', 'Works on any device'].map((point) => (
                <HStack key={point} gap={2}>
                  <Check size={16} className="shrink-0 text-text-muted" />
                  <Text as="span" variant="sm">
                    {point}
                  </Text>
                </HStack>
              ))}
            </HStack>
          </VStack>
          <ProductPreview />
        </Grid>
      </Container>
    </Box>
  );
}

/** A static, illustrative composition of real portal widgets — no screenshots needed. */
function ProductPreview() {
  return (
    <VStack gap={4} p={5} className="mx-auto w-full max-w-lg rounded-xl border border-border/80 bg-surface" aria-hidden>
      <HStack justify="between">
        <VStack gap={0.5}>
          <Text as="span" variant="xs" className="text-text-muted">
            Good morning
          </Text>
          <Text as="span" className="font-heading text-lg font-semibold text-foreground">
            Ashley&apos;s health
          </Text>
        </VStack>
        <Flex align="center" justify="center" className="size-9 rounded-full bg-surface-muted text-xs font-semibold text-text-medium">
          AC
        </Flex>
      </HStack>
      <Grid cols={3} gap={3}>
        {[
          { label: 'Heart rate', value: '72', unit: 'bpm' },
          { label: 'BP', value: '118/76', unit: 'mmHg' },
          { label: 'Glucose', value: '5.4', unit: 'mmol/L' },
        ].map((m) => (
          <VStack key={m.label} gap={1} p={3} className="rounded-lg border border-border/70">
            <Text as="span" variant="xs" className="text-text-muted">
              {m.label}
            </Text>
            <Text as="span" className="font-heading text-lg font-semibold leading-tight tabular-nums text-foreground">
              {m.value}
            </Text>
            <Text as="span" variant="xs" className="text-text-muted">
              {m.unit}
            </Text>
          </VStack>
        ))}
      </Grid>
      <VStack gap={0} className="divide-y divide-border/70 rounded-lg border border-border/70">
        <HStack gap={3} px={4} py={3}>
          <Flex align="center" justify="center" className="size-9 shrink-0 rounded-lg bg-surface-muted text-text-medium">
            <VideoCamera size={18} />
          </Flex>
          <VStack gap={0.5} className="min-w-0 flex-1">
            <Text as="span" variant="sm" className="truncate font-medium text-foreground">
              Cardiology follow-up
            </Text>
            <Text as="span" variant="xs" className="truncate text-text-muted">
              Dr. Maya Okafor · Today, 10:30
            </Text>
          </VStack>
          <Flex align="center" px={3} className="h-8 shrink-0 rounded-lg bg-brand-primary text-xs font-medium text-text-light">
            Join
          </Flex>
        </HStack>
        <HStack gap={3} px={4} py={3}>
          <Flex align="center" justify="center" className="size-9 shrink-0 rounded-lg bg-surface-muted text-text-medium">
            <Pill size={18} />
          </Flex>
          <VStack gap={0.5} className="min-w-0 flex-1">
            <Text as="span" variant="sm" className="truncate font-medium text-foreground">
              Refill ready for pickup
            </Text>
            <Text as="span" variant="xs" className="truncate text-text-muted">
              Amlodipine 5 mg · HealthPlus Lekki
            </Text>
          </VStack>
        </HStack>
      </VStack>
      <HStack gap={3} align="start" p={4} className="rounded-lg bg-surface-muted/60">
        <Flex align="center" justify="center" className="size-8 shrink-0 rounded-full border border-border/80 bg-surface text-text-medium">
          <Sparkle size={16} />
        </Flex>
        <Text variant="sm" className="leading-relaxed">
          Your glucose readings are steady this week. Want me to share them with Dr. Okafor before your visit?
        </Text>
      </HStack>
    </VStack>
  );
}

function SectionIntro({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <VStack gap={3} align="center" className="mx-auto max-w-2xl text-center">
      <Text as="span" variant="sm" className="font-medium text-text-muted">
        {eyebrow}
      </Text>
      <Heading as="h2" size="2" className="max-w-xl text-balance">
        {title}
      </Heading>
      <Text className="max-w-xl text-pretty text-base text-text-medium md:text-lg">{body}</Text>
    </VStack>
  );
}

function IconTile({ icon: TileIcon }: { icon: Icon }) {
  return (
    <Flex align="center" justify="center" className="size-9 shrink-0 rounded-lg border border-border/80 bg-surface text-text-medium">
      <TileIcon size={18} />
    </Flex>
  );
}

function Features() {
  return (
    <Section id="features" bordered>
      <VStack gap={{ initial: 12, lg: 16 }}>
        <SectionIntro
          eyebrow="For patients"
          title="Everything about your care, in one place"
          body="Stop carrying folders between clinics. Sinachi keeps your history, your providers and your next steps together."
        />
        <Grid as="ul" cols={{ initial: 1, sm: 2, lg: 3 }} gapX={8} gapY={{ initial: 8, lg: 12 }}>
          {FEATURES.map((f) => (
            <VStack as="li" key={f.title} gap={4}>
              <IconTile icon={f.icon} />
              <VStack gap={2}>
                <Heading as="h3" size="6" className="text-[15px]">
                  {f.title}
                </Heading>
                <Text variant="sm" className="max-w-sm leading-relaxed text-text-muted">
                  {f.body}
                </Text>
              </VStack>
            </VStack>
          ))}
        </Grid>
      </VStack>
    </Section>
  );
}

function Workspaces() {
  return (
    <Section id="workspaces" muted>
      <VStack gap={{ initial: 12, lg: 16 }}>
        <SectionIntro
          eyebrow="One account, five workspaces"
          title="Built for everyone who delivers care"
          body="Switch between workspaces from the same login. Each role sees only the tools and records it is authorised for."
        />
        <VStack as="ul" gap={0} className="divide-y divide-border/70 rounded-xl border border-border/80 bg-surface">
          {WORKSPACES.map((w) => (
            <Grid as="li" key={w.name} cols={{ initial: 1, lg: 12 }} gap={{ initial: 3, lg: 6 }} px={{ initial: 5, lg: 6 }} py={{ initial: 4, lg: 5 }} className="items-center">
              <HStack gap={3} className="lg:col-span-3">
                <IconTile icon={w.icon} />
                <Heading as="h3" size="6" className="text-[15px]">
                  {w.name}
                </Heading>
              </HStack>
              <Text variant="sm" className="text-text-medium lg:col-span-3">
                {w.body}
              </Text>
              <Text variant="sm" className="text-text-muted lg:col-span-6">
                {w.points.join(' · ')}
              </Text>
            </Grid>
          ))}
        </VStack>
      </VStack>
    </Section>
  );
}

function AiSection() {
  return (
    <Section id="ai">
      <Grid cols={{ initial: 1, lg: 2 }} gap={{ initial: 12, lg: 16 }} className="items-center">
        <VStack gap={6}>
          <VStack gap={3}>
            <Text as="span" variant="sm" className="font-medium text-text-muted">
              Sinachi AI
            </Text>
            <Heading as="h2" size="2" className="max-w-md text-balance">
              An assistant that knows your context, and its limits.
            </Heading>
          </VStack>
          <Text className="max-w-xl text-pretty text-base text-text-medium md:text-lg">
            Ask about a result, prepare for a visit, or find the right specialist. Sinachi AI uses your records to
            personalise answers and always points you to a clinician for diagnosis.
          </Text>
          <VStack as="ul" gap={3}>
            {[
              'Explains lab results in plain language',
              'Books and reschedules appointments for you',
              'Talks with you by voice during a consult',
            ].map((item) => (
              <HStack as="li" key={item} gap={3}>
                <Check size={16} className="shrink-0 text-text-muted" />
                <Text as="span" variant="sm" className="text-foreground">
                  {item}
                </Text>
              </HStack>
            ))}
          </VStack>
        </VStack>
        <VStack gap={3} p={{ initial: 5, lg: 6 }} className="rounded-xl border border-border/80 bg-surface" aria-hidden>
          <HStack gap={2} pb={4} className="border-b border-border/70">
            <ChatCircleDots size={18} className="text-text-medium" />
            <Text as="span" variant="sm" className="font-medium text-foreground">
              Sinachi AI
            </Text>
          </HStack>
          <Box px={4} py={3} className="ml-auto max-w-[80%] rounded-lg bg-brand-primary text-sm text-text-light">
            My haemoglobin came back as 10.4. Is that bad?
          </Box>
          <Box px={4} py={3} className="max-w-[85%] rounded-lg bg-surface-muted/70 text-sm leading-relaxed text-foreground">
            It&apos;s a little below the usual range for adults (about 12–15.5 g/dL), which can mean mild anaemia. Your
            doctor has already started iron and booked a repeat test on 19 Jan. Would you like tips on iron-rich foods?
          </Box>
          <Box px={4} py={3} className="ml-auto max-w-[80%] rounded-lg bg-brand-primary text-sm text-text-light">
            Yes please.
          </Box>
        </VStack>
      </Grid>
    </Section>
  );
}

function Security() {
  const items: { icon: Icon; title: string; body: string }[] = [
    { icon: LockKey, title: 'Least-privilege access', body: 'Every workspace and API call is checked against your role and your relationship to the record.' },
    { icon: ClipboardText, title: 'Audit trail', body: 'Access to records is logged with who, what and when — never with the medical content itself.' },
    { icon: ShieldCheck, title: 'You stay in control', body: 'Choose which providers can see your records, and download or delete your data from settings.' },
  ];
  return (
    <Section id="security" muted>
      <VStack gap={{ initial: 12, lg: 16 }}>
        <VStack gap={3} className="max-w-2xl">
          <Text as="span" variant="sm" className="font-medium text-text-muted">
            Security & privacy
          </Text>
          <Heading as="h2" size="2" className="text-balance">
            Your records are yours.
          </Heading>
        </VStack>
        <Grid as="ul" cols={{ initial: 1, md: 3 }} gap={8}>
          {items.map((item) => (
            <VStack as="li" key={item.title} gap={4}>
              <IconTile icon={item.icon} />
              <VStack gap={2}>
                <Heading as="h3" size="6" className="text-[15px]">
                  {item.title}
                </Heading>
                <Text variant="sm" className="max-w-sm leading-relaxed text-text-muted">
                  {item.body}
                </Text>
              </VStack>
            </VStack>
          ))}
        </Grid>
      </VStack>
    </Section>
  );
}

function CallToAction() {
  return (
    <Section>
      <VStack gap={6} align="center" className="text-center">
        <VStack gap={3} align="center">
          <Heading as="h2" size="2" className="max-w-xl text-balance">
            Bring your care team together today.
          </Heading>
          <Text className="max-w-xl text-pretty text-base text-text-medium md:text-lg">
            Create your patient account in minutes, or add your practice, hospital, pharmacy or lab as a workspace.
          </Text>
        </VStack>
        <HStack gap={3} wrap="wrap" justify="center">
          <Link href="/login" className={cn(btnPrimary, 'h-10 px-5')}>
            Get started <ArrowRight size={16} />
          </Link>
          <Link href="/hub" className={cn(btnOutline, 'h-10 px-5')}>
            Read the health hub
          </Link>
        </HStack>
      </VStack>
    </Section>
  );
}

function SiteFooter() {
  const columns = [
    { title: 'Product', links: [{ label: 'Features', href: '#features' }, { label: 'Workspaces', href: '#workspaces' }, { label: 'Sinachi AI', href: '#ai' }] },
    { title: 'Resources', links: [{ label: 'Health hub', href: '/hub' }, { label: 'Help centre', href: '/portal/help' }] },
    { title: 'Account', links: [{ label: 'Log in', href: '/login' }, { label: 'Settings', href: '/portal/settings' }] },
  ];
  return (
    <Box as="footer" className="border-t border-border/70">
      <Container className="max-w-7xl">
        <Box px={{ initial: 5, md: 8 }}>
          <Grid cols={{ initial: 2, md: 4 }} gapX={8} gapY={10} py={{ initial: 12, lg: 16 }}>
            <VStack gap={4} className="col-span-2 md:col-span-1">
              <Logo size={28} variant="full" />
              <Text variant="sm" className="max-w-xs text-text-muted">
                Connected care for patients and providers.
              </Text>
            </VStack>
            {columns.map((col) => (
              <VStack key={col.title} gap={{ initial: 1, md: 2 }}>
                <Text as="span" variant="sm" className="font-medium text-foreground">
                  {col.title}
                </Text>
                <VStack as="ul" gap={{ initial: 0, md: 1 }}>
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.href.startsWith('#') ? (
                        <a href={link.href} className={footerLinkClass}>
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className={footerLinkClass}>
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </VStack>
              </VStack>
            ))}
          </Grid>
          <HStack
            direction={{ initial: 'col', sm: 'row' }}
            align={{ initial: 'start', sm: 'center' }}
            justify="between"
            gap={2}
            py={6}
            className="border-t border-border/70"
          >
            <Text variant="xs" className="text-text-muted">
              © 2026 Sinachi Health. Not for emergencies — call your local emergency number.
            </Text>
            <Text variant="xs" className="text-text-muted">
              Demo build · fictional data
            </Text>
          </HStack>
        </Box>
      </Container>
    </Box>
  );
}
