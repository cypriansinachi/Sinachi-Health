'use client';

import * as React from 'react';
import Image from 'next/image';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import {
  Buildings,
  CheckCircle,
  Clock,
  FirstAidKit,
  Flask,
  IdentificationCard,
  PencilSimple,
  Phone,
  Pill,
  ShieldCheck,
  Stethoscope,
  User,
  UserCircle,
  Warning,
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
import { useRouter } from '@/i18n/routing';
import { useAllowedProfiles } from '@/lib/allowed-personas';
import { PERSONA_CONFIG, type Persona, type Profile } from '@/types/portal';
import {
  BLOOD_GROUPS,
  emergencyContact as initialEmergencyContact,
  GENDER_OPTIONS,
  GENOTYPES,
  insurancePlan,
  medicalBasics as initialMedicalBasics,
  personalDetails as initialPersonalDetails,
  verificationSteps,
  type BloodGroup,
  type EmergencyContact,
  type Gender,
  type Genotype,
  type MedicalBasics,
  type PersonalDetails,
  type VerificationState,
} from '@/lib/mocks/account';
import {
  Avatar,
  ListGroup,
  ListRow,
  PageHeader,
  PortalPage,
  ProgressBar,
  SectionCard,
  StatusBadge,
  surfaceClass,
  type Tone,
} from '../shared/PortalKit';
import { ChipListEditor, DetailItem, Field, SavedIndicator, selectTriggerClass, useSavedFlash } from './AccountKit';

// ─── Validation ──────────────────────────────────────────────────────────────

type Errors<T> = Partial<Record<keyof T, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9\s()-]{7,20}$/;

function validatePersonal(values: PersonalDetails): Errors<PersonalDetails> {
  const errors: Errors<PersonalDetails> = {};
  if (values.firstName.trim().length < 2) errors.firstName = 'Enter your first name.';
  if (values.lastName.trim().length < 2) errors.lastName = 'Enter your last name.';
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (!PHONE_RE.test(values.phone.trim())) errors.phone = 'Enter a valid phone number, e.g. +234 803 555 0142.';
  if (!values.dateOfBirth) {
    errors.dateOfBirth = 'Enter your date of birth.';
  } else {
    const dob = new Date(`${values.dateOfBirth}T00:00:00`);
    const now = new Date();
    const age = (now.getTime() - dob.getTime()) / (365.25 * 24 * 3600 * 1000);
    if (Number.isNaN(dob.getTime()) || dob > now) errors.dateOfBirth = 'Date of birth must be in the past.';
    else if (age > 120) errors.dateOfBirth = 'Please check the year.';
  }
  if (values.address.trim().length < 5) errors.address = 'Enter your street address.';
  if (values.city.trim().length < 2) errors.city = 'Enter your city.';
  if (values.country.trim().length < 2) errors.country = 'Enter your country.';
  return errors;
}

function validateEmergency(values: EmergencyContact): Errors<EmergencyContact> {
  const errors: Errors<EmergencyContact> = {};
  if (values.name.trim().length < 2) errors.name = 'Enter a contact name.';
  if (values.relationship.trim().length < 2) errors.relationship = 'Enter the relationship.';
  if (!PHONE_RE.test(values.phone.trim())) errors.phone = 'Enter a valid phone number.';
  return errors;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Deterministic `YYYY-MM-DD` → `18 April 1992` (no Intl, so SSR and client always match). */
function formatDate(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const [, y, m, d] = match;
  const month = MONTHS[Number(m) - 1];
  return month ? `${Number(d)} ${month} ${y}` : iso;
}

// ─── Editable section hook ───────────────────────────────────────────────────

function useEditable<T extends object>(initial: T, validate: (values: T) => Errors<T>, onSaved: () => void) {
  const [saved, setSaved] = React.useState(initial);
  const [draft, setDraft] = React.useState(initial);
  const [editing, setEditing] = React.useState(false);
  const [errors, setErrors] = React.useState<Errors<T>>({});

  const update = <K extends keyof T>(key: K, value: T[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const start = () => {
    setDraft(saved);
    setErrors({});
    setEditing(true);
  };

  const cancel = () => {
    setDraft(saved);
    setErrors({});
    setEditing(false);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = validate(draft);
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    setSaved(draft);
    setEditing(false);
    onSaved();
  };

  return { saved, draft, editing, errors, update, start, cancel, submit };
}

function EditActions({ editing, onEdit, onCancel, formId }: { editing: boolean; onEdit: () => void; onCancel: () => void; formId: string }) {
  return editing ? (
    <HStack gap={2}>
      <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" form={formId} size="sm">
        Save
      </Button>
    </HStack>
  ) : (
    <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={onEdit}>
      <PencilSimple size={16} />
      Edit
    </Button>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export function ProfilePage() {
  const [saved, flashSaved] = useSavedFlash();
  const profiles = useAllowedProfiles();

  const personal = useEditable(initialPersonalDetails, validatePersonal, flashSaved);
  const emergency = useEditable(initialEmergencyContact, validateEmergency, flashSaved);
  const [medical, setMedical] = React.useState<MedicalBasics>(initialMedicalBasics);

  const updateMedical = <K extends keyof MedicalBasics>(key: K, value: MedicalBasics[K]) => {
    setMedical((m) => ({ ...m, [key]: value }));
    flashSaved();
  };

  const fullName = `${personal.saved.firstName} ${personal.saved.lastName}`.trim();

  const completeness = React.useMemo(() => {
    const p = personal.saved;
    const checks = [
      p.firstName,
      p.lastName,
      p.email,
      p.phone,
      p.dateOfBirth,
      p.address,
      emergency.saved.name,
      emergency.saved.phone,
      medical.bloodGroup,
      medical.genotype,
      verificationSteps.every((s) => s.state === 'verified') ? 'ok' : '',
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [personal.saved, emergency.saved, medical]);

  return (
    <PortalPage>
      <PageHeader
        eyebrow="Account"
        title="My profile"
        description="Your personal and medical details are shared securely with the providers you book."
        icon={UserCircle}
      />
      <SavedIndicator visible={saved} label="Profile updated" />

      <IdentityHeader
        name={fullName}
        email={personal.saved.email}
        phone={personal.saved.phone}
        city={`${personal.saved.city}, ${personal.saved.country}`}
        avatarUrl={profiles.find((p) => p.persona === 'patient')?.avatarUrl ?? null}
        completeness={completeness}
      />

      <Grid cols={{ initial: 1, xl: 3 }} gap={{ initial: 6, lg: 8 }} className="items-start">
        <VStack gap={{ initial: 6, lg: 8 }} className="min-w-0 xl:col-span-2">
          <PersonalDetailsCard state={personal} />
          <EmergencyContactCard state={emergency} />
          <MedicalBasicsCard medical={medical} onChange={updateMedical} />
        </VStack>

        <VStack gap={{ initial: 6, lg: 8 }} className="min-w-0">
          <VerificationCard />
          <InsuranceCard />
          <LinkedWorkspaces profiles={profiles} />
        </VStack>
      </Grid>
    </PortalPage>
  );
}

// ─── Identity header ─────────────────────────────────────────────────────────

interface IdentityHeaderProps {
  name: string;
  email: string;
  phone: string;
  city: string;
  avatarUrl: string | null;
  completeness: number;
}

function IdentityHeader({ name, email, phone, city, avatarUrl, completeness }: IdentityHeaderProps) {
  const verified = verificationSteps.every((s) => s.state === 'verified');
  return (
    <HStack
      direction={{ initial: 'col', md: 'row' }}
      align={{ initial: 'stretch', md: 'center' }}
      justify="between"
      gap={{ initial: 5, md: 8 }}
      p={{ initial: 5, lg: 6 }}
      className={surfaceClass}
    >
      <HStack gap={4} align={{ initial: 'start', sm: 'center' }} className="min-w-0">
        <Box className="relative size-16 shrink-0 overflow-hidden rounded-full border border-border/70 bg-surface-muted">
          {avatarUrl ? (
            <Image src={avatarUrl} alt={`${name}'s profile photo`} fill sizes="64px" className="object-cover" />
          ) : (
            <Avatar name={name} className="size-full text-base" />
          )}
        </Box>
        <VStack gap={1} className="min-w-0">
          <HStack gap={2} wrap="wrap">
            <Heading as="h2" size="5" className="truncate">
              {name}
            </Heading>
            {verified ? (
              <StatusBadge tone="success">Verified</StatusBadge>
            ) : (
              <StatusBadge tone="warning">Verification pending</StatusBadge>
            )}
          </HStack>
          <HStack gap={{ initial: 1, sm: 3 }} wrap="wrap" className="min-w-0">
            {[email, phone, city].map((value, i) => (
              <HStack as="span" key={value} gap={3} className="min-w-0">
                {i > 0 && (
                  <Text as="span" variant="sm" className="hidden text-text-muted/60 sm:inline" aria-hidden>
                    ·
                  </Text>
                )}
                <Text as="span" variant="sm" className="truncate text-text-muted">
                  {value}
                </Text>
              </HStack>
            ))}
          </HStack>
        </VStack>
      </HStack>

      <VStack gap={2} className="w-full shrink-0 md:w-56">
        <HStack justify="between">
          <Text as="span" variant="xs" className="text-text-muted">
            Profile completeness
          </Text>
          <Text as="span" variant="xs" className="font-medium tabular-nums text-foreground">
            {completeness}%
          </Text>
        </HStack>
        <ProgressBar value={completeness} tone={completeness === 100 ? 'success' : 'brand'} />
      </VStack>
    </HStack>
  );
}

// ─── Personal details ────────────────────────────────────────────────────────

function PersonalDetailsCard({ state }: { state: ReturnType<typeof useEditable<PersonalDetails>> }) {
  const { saved, draft, editing, errors, update, start, cancel, submit } = state;
  const genderLabel = GENDER_OPTIONS.find((g) => g.value === saved.gender)?.label;

  return (
    <SectionCard
      title="Personal details"
      description="Used on prescriptions, lab requests and invoices."
      action={<EditActions editing={editing} onEdit={start} onCancel={cancel} formId="personal-form" />}
    >
      {editing ? (
        <form id="personal-form" noValidate onSubmit={submit}>
          <Grid cols={{ initial: 1, md: 2 }} gap={4}>
            <Field id="pd-first" label="First name" required>
              <Input
                id="pd-first"
                autoComplete="given-name"
                value={draft.firstName}
                onChange={(e) => update('firstName', e.target.value)}
                errorMessage={errors.firstName}
                aria-invalid={Boolean(errors.firstName)}
              />
            </Field>
            <Field id="pd-last" label="Last name" required>
              <Input
                id="pd-last"
                autoComplete="family-name"
                value={draft.lastName}
                onChange={(e) => update('lastName', e.target.value)}
                errorMessage={errors.lastName}
                aria-invalid={Boolean(errors.lastName)}
              />
            </Field>
            <Field id="pd-email" label="Email" required>
              <Input
                id="pd-email"
                type="email"
                autoComplete="email"
                value={draft.email}
                onChange={(e) => update('email', e.target.value)}
                errorMessage={errors.email}
                aria-invalid={Boolean(errors.email)}
              />
            </Field>
            <Field id="pd-phone" label="Phone" required>
              <Input
                id="pd-phone"
                type="tel"
                autoComplete="tel"
                value={draft.phone}
                onChange={(e) => update('phone', e.target.value)}
                errorMessage={errors.phone}
                aria-invalid={Boolean(errors.phone)}
              />
            </Field>
            <Field id="pd-dob" label="Date of birth" required>
              <Input
                id="pd-dob"
                type="date"
                autoComplete="bday"
                value={draft.dateOfBirth}
                onChange={(e) => update('dateOfBirth', e.target.value)}
                errorMessage={errors.dateOfBirth}
                aria-invalid={Boolean(errors.dateOfBirth)}
              />
            </Field>
            <Field id="pd-gender" label="Gender">
              <Select value={draft.gender} onValueChange={(value) => update('gender', value as Gender)}>
                <SelectTrigger id="pd-gender" className={selectTriggerClass}>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  {GENDER_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field id="pd-address" label="Street address" required className="md:col-span-2">
              <Input
                id="pd-address"
                autoComplete="street-address"
                value={draft.address}
                onChange={(e) => update('address', e.target.value)}
                errorMessage={errors.address}
                aria-invalid={Boolean(errors.address)}
              />
            </Field>
            <Field id="pd-city" label="City" required>
              <Input
                id="pd-city"
                autoComplete="address-level2"
                value={draft.city}
                onChange={(e) => update('city', e.target.value)}
                errorMessage={errors.city}
                aria-invalid={Boolean(errors.city)}
              />
            </Field>
            <Field id="pd-country" label="Country" required>
              <Input
                id="pd-country"
                autoComplete="country-name"
                value={draft.country}
                onChange={(e) => update('country', e.target.value)}
                errorMessage={errors.country}
                aria-invalid={Boolean(errors.country)}
              />
            </Field>
          </Grid>
        </form>
      ) : (
        <Grid cols={{ initial: 1, sm: 2, lg: 3 }} gap={{ initial: 4, lg: 6 }}>
          <DetailItem label="Full name" value={`${saved.firstName} ${saved.lastName}`} />
          <DetailItem label="Email" value={saved.email} />
          <DetailItem label="Phone" value={saved.phone} />
          <DetailItem label="Date of birth" value={formatDate(saved.dateOfBirth)} />
          <DetailItem label="Gender" value={genderLabel} />
          <DetailItem label="Address" value={`${saved.address}, ${saved.city}, ${saved.country}`} />
        </Grid>
      )}
    </SectionCard>
  );
}

// ─── Emergency contact ───────────────────────────────────────────────────────

function EmergencyContactCard({ state }: { state: ReturnType<typeof useEditable<EmergencyContact>> }) {
  const { saved, draft, editing, errors, update, start, cancel, submit } = state;
  return (
    <SectionCard
      title="Emergency contact"
      description="Who we call if you can't speak for yourself."
      action={<EditActions editing={editing} onEdit={start} onCancel={cancel} formId="emergency-form" />}
    >
      {editing ? (
        <form id="emergency-form" noValidate onSubmit={submit}>
          <Grid cols={{ initial: 1, md: 3 }} gap={4}>
            <Field id="ec-name" label="Full name" required>
              <Input
                id="ec-name"
                value={draft.name}
                onChange={(e) => update('name', e.target.value)}
                errorMessage={errors.name}
                aria-invalid={Boolean(errors.name)}
              />
            </Field>
            <Field id="ec-relationship" label="Relationship" required>
              <Input
                id="ec-relationship"
                value={draft.relationship}
                onChange={(e) => update('relationship', e.target.value)}
                errorMessage={errors.relationship}
                aria-invalid={Boolean(errors.relationship)}
              />
            </Field>
            <Field id="ec-phone" label="Phone" required>
              <Input
                id="ec-phone"
                type="tel"
                value={draft.phone}
                onChange={(e) => update('phone', e.target.value)}
                errorMessage={errors.phone}
                aria-invalid={Boolean(errors.phone)}
              />
            </Field>
          </Grid>
        </form>
      ) : (
        <HStack gap={3}>
          <Avatar name={saved.name} className="size-10 text-xs" />
          <VStack gap={0.5} className="min-w-0 flex-1">
            <Text variant="sm" className="truncate font-medium text-foreground">
              {saved.name}
            </Text>
            <Text variant="xs" className="truncate text-text-muted">
              {saved.relationship}
            </Text>
          </VStack>
          <HStack
            asChild
            gap={2}
            px={3}
            className="h-9 shrink-0 rounded-lg border border-border bg-surface text-sm font-medium tabular-nums text-foreground transition-colors hover:bg-surface-muted"
          >
            <a href={`tel:${saved.phone.replace(/\s/g, '')}`} aria-label={`Call ${saved.name}`}>
              <Phone size={16} className="text-text-muted" />
              <Text as="span" variant="sm" className="hidden font-medium text-foreground sm:inline">
                {saved.phone}
              </Text>
            </a>
          </HStack>
        </HStack>
      )}
    </SectionCard>
  );
}

// ─── Medical basics ──────────────────────────────────────────────────────────

function MedicalBasicsCard({
  medical,
  onChange,
}: {
  medical: MedicalBasics;
  onChange: <K extends keyof MedicalBasics>(key: K, value: MedicalBasics[K]) => void;
}) {
  return (
    <SectionCard title="Medical basics" description="Visible to clinicians you book with. Changes save automatically.">
      <VStack gap={6}>
        <Grid cols={{ initial: 1, sm: 2 }} gap={4}>
          <Field id="mb-blood" label="Blood group">
            <Select value={medical.bloodGroup} onValueChange={(v) => onChange('bloodGroup', v as BloodGroup)}>
              <SelectTrigger id="mb-blood" className={selectTriggerClass}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BLOOD_GROUPS.map((group) => (
                  <SelectItem key={group} value={group}>
                    {group}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field id="mb-genotype" label="Genotype">
            <Select value={medical.genotype} onValueChange={(v) => onChange('genotype', v as Genotype)}>
              <SelectTrigger id="mb-genotype" className={selectTriggerClass}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {GENOTYPES.map((genotype) => (
                  <SelectItem key={genotype} value={genotype}>
                    {genotype}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </Grid>

        <Grid cols={{ initial: 1, md: 2 }} gap={4}>
          <VStack gap={3} p={4} className="rounded-lg border border-border/70">
            <HStack gap={2}>
              <Warning size={16} className="shrink-0 text-text-muted" />
              <Text variant="sm" className="font-medium text-foreground">
                Allergies
              </Text>
            </HStack>
            <ChipListEditor
              id="mb-allergies"
              label="Allergies"
              tone="error"
              items={medical.allergies}
              onChange={(items) => onChange('allergies', items)}
              placeholder="e.g. Sulfa drugs"
              emptyLabel="No known allergies"
            />
          </VStack>
          <VStack gap={3} p={4} className="rounded-lg border border-border/70">
            <HStack gap={2}>
              <FirstAidKit size={16} className="shrink-0 text-text-muted" />
              <Text variant="sm" className="font-medium text-foreground">
                Chronic conditions
              </Text>
            </HStack>
            <ChipListEditor
              id="mb-conditions"
              label="Conditions"
              items={medical.conditions}
              onChange={(items) => onChange('conditions', items)}
              placeholder="e.g. Hypertension"
              emptyLabel="No chronic conditions recorded"
            />
          </VStack>
        </Grid>
      </VStack>
    </SectionCard>
  );
}

// ─── Verification ────────────────────────────────────────────────────────────

const VERIFICATION_META: Record<VerificationState, { tone: Tone; label: string; icon: PhosphorIcon }> = {
  verified: { tone: 'success', label: 'Verified', icon: CheckCircle },
  pending: { tone: 'info', label: 'In review', icon: Clock },
  'action-required': { tone: 'warning', label: 'Action needed', icon: Warning },
};

function VerificationCard() {
  const done = verificationSteps.filter((s) => s.state === 'verified').length;
  const percent = Math.round((done / verificationSteps.length) * 100);
  const [started, setStarted] = React.useState(false);

  return (
    <SectionCard
      flush
      title="Identity verification"
      description={`${done} of ${verificationSteps.length} checks complete`}
      action={<IdentificationCard size={18} className="text-text-muted" aria-hidden />}
    >
      <Box px={{ initial: 5, lg: 6 }} pt={4}>
        <ProgressBar value={percent} tone={percent === 100 ? 'success' : 'brand'} />
      </Box>
      <ListGroup>
        {verificationSteps.map((step) => {
          const meta = VERIFICATION_META[step.state];
          const Icon = meta.icon;
          return (
            <ListRow
              key={step.id}
              leading={
                <Icon
                  size={18}
                  weight="fill"
                  className={cn('shrink-0', step.state === 'verified' ? 'text-success' : 'text-warning')}
                />
              }
              title={step.label}
              subtitle={step.detail}
              trailing={<StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>}
            />
          );
        })}
      </ListGroup>
      {percent < 100 && (
        <Box px={{ initial: 5, lg: 6 }} py={4} className="border-t border-border/70">
          {started ? (
            <HStack gap={2} align="start" role="status">
              <Clock size={16} className="mt-0.5 shrink-0 text-text-muted" />
              <Text as="span" variant="xs" className="leading-relaxed text-text-muted">
                We&apos;ve sent a secure link to your phone to finish the selfie check.
              </Text>
            </HStack>
          ) : (
            <Button size="sm" className="w-full gap-1.5" onClick={() => setStarted(true)}>
              <ShieldCheck size={16} />
              Complete verification
            </Button>
          )}
        </Box>
      )}
    </SectionCard>
  );
}

// ─── Insurance ───────────────────────────────────────────────────────────────

function InsuranceCard() {
  const plan = insurancePlan;
  return (
    <SectionCard title="Insurance / HMO" action={<StatusBadge tone="success">Active</StatusBadge>}>
      <VStack gap={5}>
        <VStack gap={4} p={4} className="rounded-lg border border-border/70 bg-surface-muted/40">
          <HStack justify="between" align="start" gap={3}>
            <VStack gap={0.5} className="min-w-0">
              <Text as="span" variant="xs" className="truncate text-text-muted">
                {plan.provider}
              </Text>
              <Text as="span" variant="sm" className="truncate font-medium text-foreground">
                {plan.plan}
              </Text>
            </VStack>
            <ShieldCheck size={18} className="shrink-0 text-text-muted" aria-hidden />
          </HStack>
          <VStack gap={0.5}>
            <Text as="span" variant="xs" className="text-text-muted">
              Member ID
            </Text>
            <Text as="span" className="font-mono text-base font-medium tabular-nums text-foreground">
              {plan.memberId}
            </Text>
          </VStack>
          <Grid cols={2} gap={3}>
            <VStack gap={0.5} className="min-w-0">
              <Text as="span" variant="xs" className="text-text-muted">
                Holder
              </Text>
              <Text as="span" variant="sm" className="truncate font-medium text-foreground">
                {plan.holder}
              </Text>
            </VStack>
            <VStack gap={0.5} className="min-w-0">
              <Text as="span" variant="xs" className="text-text-muted">
                Valid until
              </Text>
              <Text as="span" variant="sm" className="truncate font-medium tabular-nums text-foreground">
                {formatDate(plan.validUntil)}
              </Text>
            </VStack>
          </Grid>
        </VStack>

        <HStack gap={2} align="start">
          <Stethoscope size={16} className="mt-0.5 shrink-0 text-text-muted" />
          <Text as="span" variant="xs" className="leading-relaxed text-text-muted">
            Primary care: {plan.primaryCareProvider}
          </Text>
        </HStack>

        <VStack as="ul" gap={0} className="divide-y divide-border/70 border-t border-border/70">
          {plan.coverage.map((item) => (
            <HStack as="li" key={item.label} gap={4} justify="between" align="start" py={2.5}>
              <Text as="span" variant="xs" className="text-text-muted">
                {item.label}
              </Text>
              <Text as="span" variant="xs" className="text-right font-medium text-foreground">
                {item.detail}
              </Text>
            </HStack>
          ))}
        </VStack>
      </VStack>
    </SectionCard>
  );
}

// ─── Linked workspaces ───────────────────────────────────────────────────────

const PERSONA_ICONS: Record<Persona, PhosphorIcon> = {
  patient: User,
  doctor: Stethoscope,
  hospital: Buildings,
  pharmacy: Pill,
  diagnostic: Flask,
};

function WorkspaceAvatar({ profile }: { profile: Profile }) {
  if (profile.avatarUrl) {
    return (
      <Box className="relative size-9 shrink-0 overflow-hidden rounded-full">
        <Image src={profile.avatarUrl} alt="" fill sizes="36px" className="object-cover" />
      </Box>
    );
  }
  const Icon = PERSONA_ICONS[profile.persona];
  return (
    <Flex align="center" justify="center" className="size-9 shrink-0 rounded-full bg-surface-muted text-text-medium">
      <Icon size={18} />
    </Flex>
  );
}

function LinkedWorkspaces({ profiles }: { profiles: Profile[] }) {
  const router = useRouter();
  return (
    <SectionCard flush title="Linked workspaces" description="Profiles connected to this account.">
      <ListGroup>
        {profiles.map((profile) => (
          <ListRow
            key={profile.id}
            leading={<WorkspaceAvatar profile={profile} />}
            title={profile.displayName}
            subtitle={profile.typeLabel}
            trailing={profile.isPrimary ? <StatusBadge tone="brand">Primary</StatusBadge> : undefined}
            onClick={() => router.push(PERSONA_CONFIG[profile.persona].defaultPath)}
          />
        ))}
      </ListGroup>
    </SectionCard>
  );
}
