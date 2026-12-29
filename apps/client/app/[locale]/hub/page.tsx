'use client';

import * as React from 'react';
import { ArrowRight, MagnifyingGlass } from '@phosphor-icons/react';
import { Box, Container, Dialog, Grid, HStack, Heading, Input, Logo, Text, VStack, cn } from '@sinachi/ui';
import { Link } from '@/i18n/routing';
import { ModalAction, ModalShell } from '@/components/modals/ModalShell';

// ─── Content ─────────────────────────────────────────────────────────────────

const CATEGORIES = ['All', 'Healthy living', 'Chronic conditions', 'Medicines', 'Mental health', "Women's health", 'Sinachi news'] as const;
type Category = (typeof CATEGORIES)[number];

interface Article {
  id: string;
  title: string;
  excerpt: string;
  category: Exclude<Category, 'All'>;
  author: { name: string; role: string };
  /** `YYYY-MM-DD` */
  date: string;
  readMinutes: number;
  body: string[];
  featured?: boolean;
}

const ARTICLES: Article[] = [
  {
    id: 'bp-numbers',
    featured: true,
    title: 'What your blood pressure numbers are really telling you',
    excerpt:
      'One in three Nigerian adults has high blood pressure, and most do not know it. A cardiologist explains what the two numbers mean, when to worry and the small daily changes that make the biggest difference.',
    category: 'Chronic conditions',
    author: { name: 'Dr. Sarah Okonkwo', role: 'Cardiologist' },
    date: '2026-12-18',
    readMinutes: 7,
    body: [
      'A blood pressure reading has two numbers. The top one (systolic) is the pressure in your arteries when your heart beats; the bottom one (diastolic) is the pressure between beats. A reading under 120/80 mmHg is considered normal, while repeated readings of 140/90 or above usually mean hypertension.',
      'High blood pressure rarely causes symptoms, which is why it is often called the silent killer. Many people only find out after a stroke or kidney problems have started. Checking your pressure at least once a year — and more often if you have a family history — is the single most useful thing you can do.',
      'Lifestyle changes work. Cutting back on salt (including stock cubes), walking for 30 minutes most days, limiting alcohol and keeping a healthy weight can each lower your reading by 4–10 points. If your doctor prescribes medicine, take it every day, even when you feel well.',
      'If you track readings at home, log them in Sinachi so your doctor can see the trend rather than a single number taken in a busy clinic.',
    ],
  },
  {
    id: 'malaria-season',
    title: 'Malaria or something else? When a fever needs a test',
    excerpt: 'Not every fever is malaria. Why testing before treating protects you — and when to go straight to a clinic.',
    category: 'Healthy living',
    author: { name: 'Dr. Eleanor Pena', role: 'Family medicine' },
    date: '2026-12-15',
    readMinutes: 5,
    body: [
      'Self-treating every fever as malaria is common, but it can delay the right care for typhoid, dengue or a urinary infection — and overuse of antimalarials makes them less effective for everyone.',
      'A rapid diagnostic test takes about 15 minutes and is available at most pharmacies and labs. If it is negative and you still feel unwell after two days, see a doctor.',
      'Go to a clinic straight away for a fever with confusion, a stiff neck, difficulty breathing, or in a child under five who is not feeding.',
    ],
  },
  {
    id: 'metformin',
    title: 'Starting metformin: what to expect in the first month',
    excerpt: 'Stomach upset is common at first and usually settles. A pharmacist on how to take it, and what to avoid.',
    category: 'Medicines',
    author: { name: 'Amina Bello, PharmD', role: 'Clinical pharmacist' },
    date: '2026-12-10',
    readMinutes: 4,
    body: [
      'Metformin is usually the first medicine prescribed for type 2 diabetes. It lowers the amount of sugar your liver releases and helps your body respond to insulin.',
      'Nausea, bloating or loose stools affect about one in four people at first. Taking it with food and increasing the dose slowly — as your doctor advises — helps. Most side effects ease within a few weeks.',
      'Tell your doctor before any scan that uses contrast dye, and avoid heavy drinking. Never stop the medicine without speaking to your care team.',
    ],
  },
  {
    id: 'sleep-stress',
    title: 'Sleep, stress and your heart: breaking the cycle',
    excerpt: 'Poor sleep raises blood pressure and stress hormones. Five practical habits that help you rest.',
    category: 'Mental health',
    author: { name: 'Dr. Tunde Adeyemi', role: 'Psychiatrist' },
    date: '2026-12-04',
    readMinutes: 6,
    body: [
      'Adults need seven to nine hours of sleep. Regularly getting less is linked to higher blood pressure, weight gain and low mood — and stress makes it harder to sleep, which feeds the cycle.',
      'Keep a regular wake-up time, even at weekends. Put screens away 30 minutes before bed, keep the room cool and dark, and avoid caffeine after 2 pm.',
      'If worry keeps you awake most nights for more than a month, talk to a doctor. Short courses of talking therapy are often more effective than sleeping pills.',
    ],
  },
  {
    id: 'antenatal',
    title: 'Your antenatal visits, trimester by trimester',
    excerpt: 'What happens at each check-up, which tests matter, and the warning signs to never ignore.',
    category: "Women's health",
    author: { name: 'Dr. Ngozi Eze', role: 'Obstetrician' },
    date: '2026-11-28',
    readMinutes: 8,
    body: [
      'Book your first antenatal visit as soon as you know you are pregnant — ideally before 12 weeks. You will have blood tests for anaemia, blood group, HIV and hepatitis B, and an early scan to date the pregnancy.',
      'Between 20 and 28 weeks your midwife checks your baby’s growth and your blood pressure, and you may be screened for gestational diabetes. From 28 weeks visits become more frequent.',
      'Go to hospital immediately for heavy bleeding, severe headache with blurred vision, reduced baby movements or leaking fluid.',
    ],
  },
  {
    id: 'salt-swaps',
    title: 'Ten easy salt swaps for Nigerian kitchens',
    excerpt: 'Flavour without the sodium: herbs, spices and cooking tricks that keep jollof and soups tasting great.',
    category: 'Healthy living',
    author: { name: 'Chioma Obi', role: 'Dietitian' },
    date: '2026-11-21',
    readMinutes: 4,
    body: [
      'Stock cubes are the biggest hidden source of salt in many homes. Try halving them, then using ground crayfish, uziza, scent leaf or ginger to build flavour instead.',
      'Rinse canned beans and fish, choose fresh over smoked fish when you can, and taste food before adding salt at the table.',
      'Your taste buds adjust within three to four weeks — food that tasted bland at first will soon taste normal.',
    ],
  },
  {
    id: 'kidney-checks',
    title: 'Why people with diabetes need yearly kidney checks',
    excerpt: 'Kidney damage is silent until late. Two simple tests catch it early, when it is easiest to slow down.',
    category: 'Chronic conditions',
    author: { name: 'Dr. Ibrahim Musa', role: 'Nephrologist' },
    date: '2026-11-14',
    readMinutes: 5,
    body: [
      'Diabetes and high blood pressure are the two leading causes of kidney disease. Early damage causes no symptoms at all.',
      'A urine test (albumin-to-creatinine ratio) and a blood test (eGFR) once a year can pick up problems early. Keeping blood sugar and blood pressure in range slows kidney damage significantly.',
      'Avoid regular use of painkillers like ibuprofen and diclofenac without medical advice — they can strain the kidneys.',
    ],
  },
  {
    id: 'records-sharing',
    title: 'New: share your records with any provider in two taps',
    excerpt: 'Patients can now grant a doctor, lab or pharmacy time-limited access to their records — and revoke it at any time.',
    category: 'Sinachi news',
    author: { name: 'Sinachi product team', role: 'Product update' },
    date: '2026-11-06',
    readMinutes: 3,
    body: [
      'From today, you can share your medical record with any provider on Sinachi directly from the booking flow or from Settings.',
      'Access is limited to the records you choose and expires automatically after 30 days. Every view is recorded in your access log, so you always know who has seen what.',
      'You can revoke access at any time in Settings → Privacy.',
    ],
  },
  {
    id: 'antibiotics',
    title: 'Antibiotics: why finishing the course still matters',
    excerpt: 'And why they will not help a cold. A pharmacist explains resistance in plain language.',
    category: 'Medicines',
    author: { name: 'Amina Bello, PharmD', role: 'Clinical pharmacist' },
    date: '2026-10-30',
    readMinutes: 4,
    body: [
      'Antibiotics treat infections caused by bacteria. They do not work on viruses, which cause most colds, coughs and sore throats.',
      'Taking antibiotics you do not need, or stopping early, helps bacteria become resistant — so the medicine may not work when you really need it.',
      'Take them exactly as prescribed, never share them, and return leftovers to a pharmacy for safe disposal.',
    ],
  },
];

// ─── Formatting (deterministic, hydration-safe) ──────────────────────────────

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function formatDate(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function initials(name: string) {
  return name
    .replace(/^(Dr\.|Prof\.)\s*/i, '')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function HubPage() {
  const [category, setCategory] = React.useState<Category>('All');
  const [query, setQuery] = React.useState('');
  const [openId, setOpenId] = React.useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const matches = ARTICLES.filter(
    (a) =>
      (category === 'All' || a.category === category) &&
      (!q || a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q) || a.author.name.toLowerCase().includes(q)),
  );
  const showFeatured = category === 'All' && !q;
  const featured = ARTICLES.find((a) => a.featured) ?? ARTICLES[0];
  const list = showFeatured ? matches.filter((a) => a.id !== featured.id) : matches;
  const openArticle = ARTICLES.find((a) => a.id === openId) ?? null;

  return (
    <VStack gap={0} className="min-h-screen bg-background text-foreground">
      <SiteNav />

      <Box as="main" className="flex-1">
        <Container className="max-w-7xl">
          {/* Masthead */}
          <VStack gap={8} px={{ initial: 5, md: 8 }} pt={{ initial: 12, lg: 16 }} pb={8}>
            <VStack gap={4} className="max-w-2xl">
              <Text as="span" variant="sm" className="font-medium text-text-muted">
                Health hub
              </Text>
              <Heading as="h1" size="2" className="text-balance">
                Clear, trustworthy health guidance from the people who provide your care
              </Heading>
              <Text className="max-w-xl text-pretty text-base leading-relaxed text-text-muted md:text-lg">
                Articles written and reviewed by Sinachi doctors, pharmacists and dietitians — practical, local and free of jargon.
              </Text>
            </VStack>

            <HStack
              direction={{ initial: 'col-reverse', md: 'row' }}
              align={{ initial: 'stretch', md: 'end' }}
              justify="between"
              gap={4}
              className="border-b border-border/70"
            >
              <HStack
                as="nav"
                aria-label="Article categories"
                gap={6}
                className="-mx-5 -mb-px overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0"
              >
                {CATEGORIES.map((c) => {
                  const active = category === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategory(c)}
                      className={cn(
                        'inline-flex h-10 shrink-0 items-center whitespace-nowrap border-b-2 text-sm transition-colors',
                        active ? 'border-brand-primary font-medium text-foreground' : 'border-transparent text-text-muted hover:text-foreground',
                      )}
                    >
                      {c}
                    </button>
                  );
                })}
              </HStack>
              <Box className="relative w-full md:mb-1 md:w-64">
                <label htmlFor="hub-search" className="sr-only">
                  Search articles
                </label>
                <MagnifyingGlass size={16} aria-hidden className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-text-muted" />
                <Input
                  id="hub-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search articles"
                  className="h-10 rounded-lg pl-9 text-sm"
                />
              </Box>
            </HStack>
          </VStack>

          <VStack gap={{ initial: 10, lg: 14 }} px={{ initial: 5, md: 8 }} pb={{ initial: 16, lg: 24 }}>
            {/* Featured */}
            {showFeatured && (
              <Grid
                asChild
                cols={{ initial: 1, lg: 12 }}
                gap={{ initial: 6, lg: 10 }}
                p={{ initial: 5, lg: 8 }}
                className="w-full rounded-xl border border-border/70 bg-surface text-left transition-colors hover:border-brand-primary/40"
              >
                <button type="button" onClick={() => setOpenId(featured.id)}>
                  <VStack gap={4} className="lg:col-span-8">
                    <ArticleMeta article={featured} label="Featured" />
                    <Heading as="h2" size="3" className="text-balance">
                      {featured.title}
                    </Heading>
                    <Text variant="md" className="max-w-2xl text-pretty leading-relaxed text-text-muted">
                      {featured.excerpt}
                    </Text>
                  </VStack>
                  <VStack gap={4} justify="end" className="lg:col-span-4 lg:items-end">
                    <Byline article={featured} />
                    <HStack as="span" gap={1.5} className="text-sm font-medium text-brand-primary">
                      Read article <ArrowRight size={16} aria-hidden />
                    </HStack>
                  </VStack>
                </button>
              </Grid>
            )}

            {/* Grid */}
            <VStack gap={5}>
              <HStack justify="between" gap={3}>
                <Heading as="h2" size="5">
                  {q ? `Results for “${query.trim()}”` : category === 'All' ? 'Latest articles' : category}
                </Heading>
                <Text as="span" variant="sm" className="tabular-nums text-text-muted">
                  {list.length} {list.length === 1 ? 'article' : 'articles'}
                </Text>
              </HStack>

              {list.length ? (
                <Grid as="ul" cols={{ initial: 1, md: 2, lg: 3 }} gap={5}>
                  {list.map((article) => (
                    <Box as="li" key={article.id} className="h-full">
                      <VStack
                        asChild
                        gap={4}
                        p={{ initial: 5, lg: 6 }}
                        className="h-full w-full rounded-xl border border-border/70 bg-surface text-left transition-colors hover:border-brand-primary/40"
                      >
                        <button type="button" onClick={() => setOpenId(article.id)}>
                          <ArticleMeta article={article} />
                          <VStack gap={2} className="flex-1">
                            <Heading as="h3" size="6" className="text-[15px] leading-snug">
                              {article.title}
                            </Heading>
                            <Text variant="sm" className="line-clamp-3 leading-relaxed text-text-muted">
                              {article.excerpt}
                            </Text>
                          </VStack>
                          <Byline article={article} />
                        </button>
                      </VStack>
                    </Box>
                  ))}
                </Grid>
              ) : (
                <VStack gap={3} align="center" py={16} className="rounded-xl border border-dashed border-border text-center">
                  <Text variant="sm" className="text-text-muted">
                    No articles match{q ? ` “${query.trim()}”` : ''} in {category === 'All' ? 'any category' : category}.
                  </Text>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setCategory('All');
                    }}
                    className="text-sm font-medium text-brand-primary hover:underline"
                  >
                    Clear filters
                  </button>
                </VStack>
              )}
            </VStack>

            {/* CTA */}
            <HStack
              direction={{ initial: 'col', md: 'row' }}
              align={{ initial: 'start', md: 'center' }}
              justify="between"
              gap={6}
              p={{ initial: 5, lg: 8 }}
              className="rounded-xl border border-border/70 bg-surface"
            >
              <VStack gap={2} className="max-w-xl">
                <Heading as="h2" size="5">
                  Questions about your own health?
                </Heading>
                <Text variant="sm" className="text-text-muted">
                  Create a free Sinachi account to book a doctor, keep your records in one place and ask Sinachi AI about your results.
                </Text>
              </VStack>
              <HStack gap={3} wrap="wrap" className="shrink-0">
                <HStack
                  asChild
                  px={4}
                  className="h-10 rounded-lg border border-border bg-surface text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
                >
                  <Link href="/login">Log in</Link>
                </HStack>
                <HStack
                  asChild
                  gap={2}
                  px={4}
                  className="h-10 rounded-lg bg-brand-primary text-sm font-medium text-text-light transition-colors hover:bg-brand-primary-hover"
                >
                  <Link href="/login">
                    Create free account <ArrowRight size={16} aria-hidden />
                  </Link>
                </HStack>
              </HStack>
            </HStack>
          </VStack>
        </Container>
      </Box>

      <SiteFooter />

      <Dialog open={Boolean(openArticle)} onOpenChange={(open) => !open && setOpenId(null)}>
        {openArticle && (
          <ModalShell
            size="lg"
            title={openArticle.title}
            description={`${openArticle.author.name} · ${openArticle.author.role} · ${formatDate(openArticle.date)} · ${openArticle.readMinutes} min read`}
            footer={
              <>
                <ModalAction tone="secondary" onClick={() => setOpenId(null)}>
                  Close
                </ModalAction>
                <HStack
                  asChild
                  justify="center"
                  px={4}
                  className="h-10 rounded-lg bg-brand-primary text-sm font-medium text-text-light transition-colors hover:bg-brand-primary-hover"
                >
                  <Link href="/login">Discuss in Sinachi Tribe</Link>
                </HStack>
              </>
            }
          >
            <VStack as="article" gap={4} className="max-w-prose">
              <Text as="span" variant="sm" className="font-medium text-text-muted">
                {openArticle.category}
              </Text>
              {openArticle.body.map((paragraph) => (
                <Text key={paragraph.slice(0, 24)} variant="md" className="leading-relaxed text-text-medium">
                  {paragraph}
                </Text>
              ))}
              <Text variant="caption" className="border-t border-border/70 pt-4 font-normal text-text-muted">
                This article is general information and is not a substitute for advice from your own doctor. In an emergency, call 112.
              </Text>
            </VStack>
          </ModalShell>
        )}
      </Dialog>
    </VStack>
  );
}

function ArticleMeta({ article, label }: { article: Article; label?: string }) {
  return (
    <HStack gap={2} wrap="wrap">
      {label && (
        <>
          <Text as="span" variant="sm" className="font-medium text-foreground">
            {label}
          </Text>
          <Text as="span" variant="sm" className="text-text-muted" aria-hidden>
            ·
          </Text>
        </>
      )}
      <Text as="span" variant="sm" className="font-medium text-text-medium">
        {article.category}
      </Text>
      <Text as="span" variant="sm" className="text-text-muted" aria-hidden>
        ·
      </Text>
      <Text as="span" variant="sm" className="text-text-muted">
        {article.readMinutes} min read
      </Text>
    </HStack>
  );
}

function Byline({ article }: { article: Article }) {
  return (
    <HStack gap={3}>
      <HStack justify="center" aria-hidden className="size-9 shrink-0 rounded-full bg-surface-muted text-xs font-semibold text-text-medium">
        {initials(article.author.name)}
      </HStack>
      <VStack gap={0} className="min-w-0 text-left">
        <Text as="span" variant="sm" className="truncate font-medium text-foreground">
          {article.author.name}
        </Text>
        <Text as="span" variant="caption" className="font-normal text-text-muted">
          {article.author.role} · {formatDate(article.date)}
        </Text>
      </VStack>
    </HStack>
  );
}

// ─── Site chrome (matches the landing page) ──────────────────────────────────

const navLinkClass = 'text-sm font-medium text-text-medium transition-colors hover:text-foreground';
const footerLinkClass = 'inline-flex h-10 items-center text-sm text-text-muted transition-colors hover:text-foreground md:h-8';

function SiteNav() {
  return (
    <Box as="header" className="sticky top-0 z-50 border-b border-border/70 bg-background">
      <Container className="max-w-7xl">
        <HStack justify="between" gap={6} px={{ initial: 5, md: 8 }} className="h-16">
          <Link href="/" aria-label="Sinachi Health home" className="inline-flex h-10 items-center">
            <Logo size={28} variant="full" />
          </Link>
          <HStack as="nav" aria-label="Primary" gap={8} className="hidden md:flex">
            <Link href="/" className={navLinkClass}>
              Home
            </Link>
            <Link href="/hub" aria-current="page" className="text-sm font-medium text-foreground">
              Health hub
            </Link>
            <Link href="/#ai" className={navLinkClass}>
              Sinachi AI
            </Link>
          </HStack>
          <HStack gap={2}>
            <HStack
              asChild
              px={4}
              className="hidden h-9 rounded-lg text-sm font-medium text-text-medium transition-colors hover:bg-surface-muted hover:text-foreground sm:inline-flex"
            >
              <Link href="/login">Log in</Link>
            </HStack>
            <HStack
              asChild
              justify="center"
              px={4}
              className="h-10 rounded-lg bg-brand-primary text-sm font-medium text-text-light transition-colors hover:bg-brand-primary-hover md:h-9"
            >
              <Link href="/login">Get started</Link>
            </HStack>
          </HStack>
        </HStack>
      </Container>
    </Box>
  );
}

function SiteFooter() {
  const columns = [
    { title: 'Product', links: [{ label: 'Features', href: '/#features' }, { label: 'Workspaces', href: '/#workspaces' }, { label: 'Sinachi AI', href: '/#ai' }] },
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
                      <Link href={link.href} className={footerLinkClass}>
                        {link.label}
                      </Link>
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
