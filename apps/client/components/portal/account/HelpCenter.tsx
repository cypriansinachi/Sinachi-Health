'use client';

import * as React from 'react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import {
  Brain,
  CalendarCheck,
  CaretDown,
  ChatsCircle,
  CheckCircle,
  EnvelopeSimple,
  Lifebuoy,
  LockKey,
  MagnifyingGlass,
  Paperclip,
  Phone,
  Pill,
  Siren,
  UserGear,
  Wallet,
  X,
} from '@phosphor-icons/react';
import {
  Box,
  Button,
  Flex,
  Grid,
  Heading,
  HStack,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  VStack,
  cn,
} from '@sinachi/ui';
import {
  HELP_ARTICLES,
  HELP_CATEGORIES,
  POPULAR_SEARCHES,
  SERVICE_STATUS,
  SUPPORT_CONTACTS,
  type HelpArticle,
  type HelpCategoryId,
} from '@/lib/mocks/help';
import {
  EmptyHint,
  FilterPills,
  ListGroup,
  PageHeader,
  PortalPage,
  SectionCard,
  StatusBadge,
  surfaceClass,
} from '../shared/PortalKit';
import { Field, selectTriggerClass, textareaClass } from './AccountKit';

const CATEGORY_ICONS: Record<HelpCategoryId, PhosphorIcon> = {
  appointments: CalendarCheck,
  prescriptions: Pill,
  records: LockKey,
  payments: Wallet,
  ai: Brain,
  account: UserGear,
};

const ALL = 'All topics';
const CATEGORY_LABELS = [ALL, ...HELP_CATEGORIES.map((c) => c.label)] as const;

function matches(article: HelpArticle, query: string) {
  if (!query) return true;
  const haystack = `${article.question} ${article.answer} ${article.tags.join(' ')}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export function HelpCenter() {
  const [query, setQuery] = React.useState('');
  const [categoryLabel, setCategoryLabel] = React.useState<string>(ALL);
  const [openId, setOpenId] = React.useState<string | null>(HELP_ARTICLES[0]?.id ?? null);
  const faqRef = React.useRef<HTMLDivElement>(null);

  const category = HELP_CATEGORIES.find((c) => c.label === categoryLabel)?.id ?? null;
  const trimmed = query.trim();

  const searchResults = HELP_ARTICLES.filter((a) => matches(a, trimmed));
  const visible = searchResults.filter((a) => !category || a.category === category);

  const counts: Record<string, number> = { [ALL]: searchResults.length };
  for (const c of HELP_CATEGORIES) counts[c.label] = searchResults.filter((a) => a.category === c.id).length;

  const selectCategory = (id: HelpCategoryId) => {
    const label = HELP_CATEGORIES.find((c) => c.id === id)?.label ?? ALL;
    setCategoryLabel((current) => (current === label ? ALL : label));
    faqRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const reset = () => {
    setQuery('');
    setCategoryLabel(ALL);
  };

  return (
    <PortalPage>
      <PageHeader
        eyebrow="Support"
        title="Help center"
        description="Answers to common questions, plus real people when you need them."
        icon={Lifebuoy}
        actions={<SystemStatusPill />}
      />

      {/* Search */}
      <VStack gap={5} p={{ initial: 5, lg: 8 }} className={surfaceClass}>
        <VStack gap={1}>
          <Heading as="h2" size="5">
            How can we help, Ashley?
          </Heading>
          <Text variant="sm" className="text-text-muted">
            Search {HELP_ARTICLES.length} articles on appointments, prescriptions, payments and more.
          </Text>
        </VStack>
        <form role="search" onSubmit={(e) => e.preventDefault()} className="w-full max-w-2xl">
          <label htmlFor="help-search" className="sr-only">
            Search help articles
          </label>
          <Box className="relative">
            <MagnifyingGlass
              size={16}
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-text-muted"
            />
            <Input
              id="help-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search help articles"
              className="pl-9 pr-10"
              autoComplete="off"
            />
            {query && (
              <Flex
                asChild
                align="center"
                justify="center"
                className="absolute right-1 top-1/2 size-8 -translate-y-1/2 rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              >
                <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
                  <X size={16} />
                </button>
              </Flex>
            )}
          </Box>
        </form>
        <HStack gap={2} wrap="wrap">
          <Text as="span" variant="xs" className="text-text-muted">
            Popular
          </Text>
          {POPULAR_SEARCHES.map((term) => (
            <HStack
              asChild
              key={term}
              px={2.5}
              className="h-8 rounded-lg border border-border/80 bg-surface text-xs font-medium text-text-medium transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              <button type="button" onClick={() => setQuery(term)}>
                {term}
              </button>
            </HStack>
          ))}
        </HStack>
      </VStack>

      {/* Categories */}
      <VStack gap={4} as="section" aria-labelledby="help-categories">
        <Heading as="h2" size="6" id="help-categories" className="text-[15px]">
          Browse by topic
        </Heading>
        <Grid cols={{ initial: 1, sm: 2, lg: 3 }} gap={4}>
          {HELP_CATEGORIES.map((c) => {
            const Icon = CATEGORY_ICONS[c.id];
            const active = category === c.id;
            const total = HELP_ARTICLES.filter((a) => a.category === c.id).length;
            return (
              <HStack
                asChild
                key={c.id}
                gap={3}
                align="start"
                p={5}
                className={cn(
                  surfaceClass,
                  'h-full w-full text-left transition-colors outline-none hover:bg-surface-muted/40 focus-visible:ring-2 focus-visible:ring-brand-primary/30',
                  active && 'border-brand-primary ring-1 ring-brand-primary',
                )}
              >
                <button type="button" aria-pressed={active} onClick={() => selectCategory(c.id)}>
                  <Flex
                    align="center"
                    justify="center"
                    className="size-9 shrink-0 rounded-lg border border-border/70 bg-surface-muted/60 text-text-medium"
                  >
                    <Icon size={18} weight={active ? 'fill' : 'regular'} />
                  </Flex>
                  <VStack gap={0.5} className="min-w-0 flex-1">
                    <HStack gap={2} justify="between">
                      <Text as="span" variant="sm" className="truncate font-medium text-foreground">
                        {c.label}
                      </Text>
                      <Text as="span" variant="xs" className="shrink-0 tabular-nums text-text-muted">
                        {total}
                      </Text>
                    </HStack>
                    <Text as="span" variant="xs" className="text-text-muted">
                      {c.description}
                    </Text>
                  </VStack>
                </button>
              </HStack>
            );
          })}
        </Grid>
      </VStack>

      <Grid cols={{ initial: 1, xl: 3 }} gap={{ initial: 6, lg: 8 }} className="items-start">
        {/* FAQ + ticket */}
        <VStack gap={{ initial: 6, lg: 8 }} className="min-w-0 xl:col-span-2">
          <Box ref={faqRef} className="scroll-mt-4">
            <SectionCard
              flush
              title="Frequently asked questions"
              description={
                trimmed
                  ? `${visible.length} result${visible.length === 1 ? '' : 's'} for “${trimmed}”`
                  : `${visible.length} article${visible.length === 1 ? '' : 's'}`
              }
              action={
                trimmed || category ? (
                  <Button variant="ghost" size="sm" onClick={reset}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            >
              <Box px={{ initial: 5, lg: 6 }} py={3} className="border-b border-border/70">
                <FilterPills
                  label="Filter by topic"
                  options={CATEGORY_LABELS}
                  value={categoryLabel}
                  onChange={setCategoryLabel}
                  counts={counts}
                />
              </Box>
              {visible.length === 0 ? (
                <VStack gap={3} align="center" pb={8}>
                  <EmptyHint>No articles match your search. Try different words or send us a ticket below.</EmptyHint>
                  <Button variant="outline" size="sm" onClick={reset}>
                    Show all articles
                  </Button>
                </VStack>
              ) : (
                <ListGroup>
                  {visible.map((article) => (
                    <FaqItem
                      key={article.id}
                      article={article}
                      open={openId === article.id}
                      onToggle={() => setOpenId((id) => (id === article.id ? null : article.id))}
                    />
                  ))}
                </ListGroup>
              )}
            </SectionCard>
          </Box>

          <TicketForm />
        </VStack>

        {/* Contact + status */}
        <VStack gap={{ initial: 6, lg: 8 }} className="min-w-0">
          <EmergencyNotice />
          <ContactOptions />
          <SystemStatusCard />
        </VStack>
      </Grid>
    </PortalPage>
  );
}

// ─── FAQ accordion item ──────────────────────────────────────────────────────

function FaqItem({ article, open, onToggle }: { article: HelpArticle; open: boolean; onToggle: () => void }) {
  const category = HELP_CATEGORIES.find((c) => c.id === article.category);
  const panelId = `${article.id}-panel`;
  const buttonId = `${article.id}-button`;
  return (
    <VStack gap={0}>
      <Heading as="h3" size="6">
        <HStack
          asChild
          gap={4}
          justify="between"
          px={{ initial: 5, lg: 6 }}
          py={4}
          className="w-full text-left transition-colors hover:bg-surface-muted/60 focus-visible:bg-surface-muted/60 focus-visible:outline-none"
        >
          <button id={buttonId} type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
            <Text as="span" variant="sm" className="font-medium text-foreground">
              {article.question}
            </Text>
            <CaretDown
              size={16}
              aria-hidden
              className={cn('shrink-0 text-text-muted transition-transform duration-200', open && 'rotate-180')}
            />
          </button>
        </HStack>
      </Heading>
      {open && (
        <VStack
          id={panelId}
          role="region"
          aria-labelledby={buttonId}
          gap={3}
          px={{ initial: 5, lg: 6 }}
          pb={5}
          className="animate-fade-in"
        >
          <Text variant="sm" className="max-w-3xl leading-relaxed text-text-medium">
            {article.answer}
          </Text>
          {category && (
            <Box>
              <StatusBadge tone="neutral">{category.label}</StatusBadge>
            </Box>
          )}
        </VStack>
      )}
    </VStack>
  );
}

// ─── Contact ─────────────────────────────────────────────────────────────────

function EmergencyNotice() {
  return (
    <HStack gap={3} align="start" p={{ initial: 5, lg: 6 }} role="note" className="rounded-xl border border-error/30 bg-surface">
      <Siren size={18} className="mt-px shrink-0 text-error" aria-hidden />
      <VStack gap={1} className="min-w-0">
        <Text variant="sm" className="font-medium text-foreground">
          Is this a medical emergency?
        </Text>
        <Text variant="xs" className="leading-relaxed text-text-muted">
          Don&apos;t wait for support. Call <strong className="font-medium text-foreground">112</strong> or your local
          emergency number, or go to the nearest emergency department.
        </Text>
        <HStack asChild gap={1.5} mt={1} className="h-9 w-fit text-sm font-medium text-error hover:underline">
          <a href="tel:112">
            <Phone size={16} />
            Call 112
          </a>
        </HStack>
      </VStack>
    </HStack>
  );
}

interface ContactOption {
  id: string;
  icon: PhosphorIcon;
  title: string;
  detail: string;
  meta: string;
  href?: string;
  cta: string;
  badge?: React.ReactNode;
}

function ContactOptions() {
  const [chatRequested, setChatRequested] = React.useState(false);

  const options: ContactOption[] = [
    {
      id: 'chat',
      icon: ChatsCircle,
      title: 'Live chat',
      detail: chatRequested ? 'You’re in the queue — an agent will join shortly.' : 'Chat with a care support agent.',
      meta: SUPPORT_CONTACTS.chatWait,
      cta: chatRequested ? 'Requested' : 'Start chat',
      badge: <StatusBadge tone="success">Online</StatusBadge>,
    },
    {
      id: 'phone',
      icon: Phone,
      title: 'Call us',
      detail: SUPPORT_CONTACTS.phone,
      meta: SUPPORT_CONTACTS.phoneHours,
      href: `tel:${SUPPORT_CONTACTS.phone.replace(/\s/g, '')}`,
      cta: 'Call',
    },
    {
      id: 'email',
      icon: EnvelopeSimple,
      title: 'Email',
      detail: SUPPORT_CONTACTS.email,
      meta: SUPPORT_CONTACTS.emailSla,
      href: `mailto:${SUPPORT_CONTACTS.email}`,
      cta: 'Email',
    },
  ];

  return (
    <SectionCard flush title="Contact support" description="Real people, seven days a week.">
      <ListGroup>
        {options.map(({ id, icon: Icon, title, detail, meta, href, cta, badge }) => (
          <HStack key={id} gap={3} align="start" px={{ initial: 5, lg: 6 }} py={4}>
            <Icon size={18} className="mt-px shrink-0 text-text-muted" aria-hidden />
            <VStack gap={0.5} className="min-w-0 flex-1">
              <HStack gap={2} wrap="wrap">
                <Text as="span" variant="sm" className="font-medium text-foreground">
                  {title}
                </Text>
                {badge}
              </HStack>
              <Text as="span" variant="xs" className="break-words text-text-medium">
                {detail}
              </Text>
              <Text as="span" variant="xs" className="text-text-muted">
                {meta}
              </Text>
            </VStack>
            {href ? (
              <HStack
                asChild
                justify="center"
                px={3}
                className="h-9 shrink-0 rounded-lg border border-border bg-surface text-sm font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30"
              >
                <a href={href}>{cta}</a>
              </HStack>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="shrink-0"
                disabled={chatRequested}
                onClick={() => setChatRequested(true)}
              >
                {cta}
              </Button>
            )}
          </HStack>
        ))}
      </ListGroup>
    </SectionCard>
  );
}

// ─── System status ───────────────────────────────────────────────────────────

const allOperational = SERVICE_STATUS.every((s) => s.status === 'operational');

function SystemStatusPill() {
  return (
    <StatusBadge tone={allOperational ? 'success' : 'warning'}>
      {allOperational ? 'All systems operational' : 'Some services degraded'}
    </StatusBadge>
  );
}

const STATUS_LABEL = { operational: 'Operational', degraded: 'Degraded', outage: 'Outage' } as const;
const STATUS_TONE = { operational: 'success', degraded: 'warning', outage: 'error' } as const;

function SystemStatusCard() {
  return (
    <SectionCard
      flush
      title="System status"
      description="Uptime over the last 90 days"
    >
      <ListGroup>
        {SERVICE_STATUS.map((service) => (
          <HStack key={service.id} gap={3} justify="between" px={{ initial: 5, lg: 6 }} py={3}>
            <HStack gap={2.5} className="min-w-0">
              <Box
                as="span"
                aria-hidden
                className={cn(
                  'size-2 shrink-0 rounded-full',
                  service.status === 'operational' ? 'bg-success' : service.status === 'degraded' ? 'bg-warning' : 'bg-error',
                )}
              />
              <Text as="span" variant="sm" className="truncate text-foreground">
                {service.name}
              </Text>
            </HStack>
            <HStack gap={3} className="shrink-0">
              <Text as="span" variant="xs" className="w-14 text-right tabular-nums text-text-muted">
                {service.uptime}
              </Text>
              <StatusBadge tone={STATUS_TONE[service.status]}>{STATUS_LABEL[service.status]}</StatusBadge>
            </HStack>
          </HStack>
        ))}
      </ListGroup>
    </SectionCard>
  );
}

// ─── Ticket form ─────────────────────────────────────────────────────────────

interface TicketValues {
  subject: string;
  category: HelpCategoryId | '';
  description: string;
}

type TicketErrors = Partial<Record<keyof TicketValues | 'files', string>>;

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'application/pdf'];
const EMPTY_TICKET: TicketValues = { subject: '', category: '', description: '' };

function validateTicket(values: TicketValues, files: File[]): TicketErrors {
  const errors: TicketErrors = {};
  if (values.subject.trim().length < 5) errors.subject = 'Add a short subject (at least 5 characters).';
  if (!values.category) errors.category = 'Choose the topic that fits best.';
  if (values.description.trim().length < 20) errors.description = 'Tell us a bit more — at least 20 characters.';
  if (files.length > 3) errors.files = 'Attach up to 3 files.';
  else if (files.some((f) => f.size > MAX_FILE_BYTES)) errors.files = 'Each file must be 10 MB or smaller.';
  else if (files.some((f) => !ACCEPTED_TYPES.includes(f.type))) errors.files = 'Only PNG, JPG or PDF files are supported.';
  return errors;
}

function TicketForm() {
  const [values, setValues] = React.useState<TicketValues>(EMPTY_TICKET);
  const [files, setFiles] = React.useState<File[]>([]);
  const [errors, setErrors] = React.useState<TicketErrors>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [ticketId, setTicketId] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const update = <K extends keyof TicketValues>(key: K, value: TicketValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = validateTicket(values, files);
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setTicketId(`SH-${Math.floor(10000 + Math.random() * 90000)}`);
    }, 900);
  };

  const resetForm = () => {
    setValues(EMPTY_TICKET);
    setFiles([]);
    setErrors({});
    setTicketId(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (ticketId) {
    return (
      <SectionCard>
        <VStack gap={4} align="center" py={6} role="status" className="text-center">
          <CheckCircle size={24} weight="fill" className="text-success" aria-hidden />
          <VStack gap={1.5} align="center">
            <Heading as="h2" size="5">
              Ticket {ticketId} received
            </Heading>
            <Text variant="sm" className="max-w-md text-text-muted">
              Thanks, Ashley. We&apos;ve emailed a copy to ashley@sinachi.com and a support specialist will reply within
              24 hours.
            </Text>
          </VStack>
          <Button variant="outline" size="sm" onClick={resetForm}>
            Submit another ticket
          </Button>
        </VStack>
      </SectionCard>
    );
  }

  return (
    <SectionCard title="Submit a ticket" description="Can’t find what you need? Send us the details and we’ll get back to you.">
      <form noValidate onSubmit={submit}>
        <VStack gap={5}>
          <Grid cols={{ initial: 1, md: 2 }} gap={4}>
            <Field id="ticket-subject" label="Subject" required>
              <Input
                id="ticket-subject"
                value={values.subject}
                onChange={(e) => update('subject', e.target.value)}
                placeholder="e.g. Refund for cancelled visit"
                maxLength={120}
                errorMessage={errors.subject}
                aria-invalid={Boolean(errors.subject)}
              />
            </Field>
            <Field id="ticket-category" label="Topic" required error={errors.category}>
              <Select value={values.category} onValueChange={(v) => update('category', v as HelpCategoryId)}>
                <SelectTrigger
                  id="ticket-category"
                  aria-invalid={Boolean(errors.category)}
                  className={cn(selectTriggerClass, errors.category && 'border-error')}
                >
                  <SelectValue placeholder="Choose a topic" />
                </SelectTrigger>
                <SelectContent>
                  {HELP_CATEGORIES.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </Grid>

          <Field
            id="ticket-description"
            label="Description"
            required
            error={errors.description}
            hint={`${values.description.trim().length}/2000 · Include dates, amounts or reference numbers if you have them.`}
          >
            <textarea
              id="ticket-description"
              value={values.description}
              maxLength={2000}
              onChange={(e) => update('description', e.target.value)}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'ticket-description-error' : 'ticket-description-hint'}
              placeholder="Describe what happened and what you expected…"
              className={cn(textareaClass, errors.description && 'border-error focus:border-error focus:ring-error/10')}
            />
          </Field>

          <Field id="ticket-files" label="Attachments (optional)" error={errors.files} hint="PNG, JPG or PDF · up to 3 files, 10 MB each. Never attach card details.">
            <VStack
              asChild
              gap={2}
              align="center"
              p={5}
              className={cn(
                'cursor-pointer rounded-lg border border-dashed text-center transition-colors focus-within:border-brand-primary hover:bg-surface-muted/50',
                errors.files ? 'border-error/50' : 'border-border',
              )}
            >
              <label htmlFor="ticket-files">
                <Paperclip size={18} className="text-text-muted" />
                <Text as="span" variant="xs" className="font-medium text-foreground">
                  Click to attach screenshots or documents
                </Text>
                <input
                  ref={fileInputRef}
                  id="ticket-files"
                  type="file"
                  multiple
                  accept=".png,.jpg,.jpeg,.pdf"
                  className="sr-only"
                  onChange={(e) => {
                    setFiles(Array.from(e.target.files ?? []));
                    if (errors.files) setErrors((er) => ({ ...er, files: undefined }));
                  }}
                />
              </label>
            </VStack>
            {files.length > 0 && (
              <HStack gap={2} wrap="wrap">
                {files.map((file) => (
                  <HStack key={file.name} gap={1.5} px={2.5} className="h-7 max-w-full rounded-lg border border-border/70 bg-surface-muted/60 text-xs text-text-medium">
                    <Paperclip size={12} className="shrink-0" />
                    {file.name}
                  </HStack>
                ))}
              </HStack>
            )}
          </Field>

          <HStack justify="between" gap={4} wrap="wrap">
            <Text variant="xs" className="text-text-muted">
              Replies go to ashley@sinachi.com
            </Text>
            <Button type="submit" disabled={submitting} className="gap-2">
              {submitting ? 'Sending…' : 'Submit ticket'}
            </Button>
          </HStack>
        </VStack>
      </form>
    </SectionCard>
  );
}
