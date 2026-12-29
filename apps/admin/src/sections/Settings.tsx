import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { Grid, HStack, Input, Text, VStack } from '@sinachi/ui';
import { Page, PageHeader } from '../components/shared/Page';
import { SettingsBlock } from '../components/shared/SettingsBlock';
import { Field } from '../components/shared/Field';
import { Switch } from '../components/shared/Switch';
import { Avatar } from '../components/shared/Avatar';
import { FilterSelect, type SelectOption } from '../components/shared/FilterSelect';
import { useDraft } from '../hooks/useDraft';
import { CURRENT_ADMIN, TEAM_ROLES, type TeamRole } from '../data/team';
import { useAdminStore } from '../store/adminStore';
import { useSessionStore } from '../lib/session';
import { formatRelative } from '../lib/format';
import { controlInputClass } from '../lib/styles';

const ROLE_OPTIONS: SelectOption<TeamRole>[] = TEAM_ROLES.map((r) => ({ value: r, label: r }));

const NOTIFICATION_PREFS = [
  { id: 'applications', label: 'New provider applications', hint: 'When a doctor or facility submits documents for review.' },
  { id: 'flags', label: 'Flagged transactions', hint: 'When risk rules hold a payment for manual review.' },
  { id: 'incidents', label: 'Service incidents', hint: 'When a platform service is degraded or down.' },
  { id: 'digest', label: 'Weekly summary email', hint: 'GMV, consultations and verification throughput every Monday.' },
] as const;

type PrefId = (typeof NOTIFICATION_PREFS)[number]['id'];

type ThemeChoice = 'system' | 'light' | 'dark';
const THEME_OPTIONS: SelectOption<ThemeChoice>[] = [
  { value: 'system', label: 'Match system' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const subscribeNoop = () => () => {};

function ProfileSettings() {
  const user = useSessionStore((s) => s.session?.user);
  const { draft, setDraft, save, dirty, saved } = useDraft({
    name: user?.name ?? CURRENT_ADMIN.name,
    email: user?.email ?? CURRENT_ADMIN.email,
    phone: '0803 456 1290',
  });
  return (
    <SettingsBlock
      title="Profile"
      description="How you appear in the audit log and to teammates."
      onSave={save}
      dirty={dirty}
      saved={saved}
    >
      <Grid cols={{ initial: 1, md: 2 }} gap={4}>
        <Field htmlFor="profile-name" label="Full name">
          <Input
            id="profile-name"
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
            className={controlInputClass()}
          />
        </Field>
        <Field htmlFor="profile-phone" label="Phone">
          <Input
            id="profile-phone"
            value={draft.phone}
            onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
            className={controlInputClass()}
          />
        </Field>
        <Field htmlFor="profile-email" label="Work email" hint="Used for sign-in and alerts.">
          <Input
            id="profile-email"
            type="email"
            value={draft.email}
            onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
            className={controlInputClass()}
          />
        </Field>
      </Grid>
    </SettingsBlock>
  );
}

function TeamSettings() {
  const teamMembers = useAdminStore((s) => s.team);
  const selfEmail = useSessionStore((s) => s.session?.user.email);
  const { draft, setDraft, save, dirty, saved } = useDraft(
    Object.fromEntries(teamMembers.map((m) => [m.id, m.role])) as Record<string, TeamRole>,
  );
  return (
    <SettingsBlock
      title="Team"
      description="Who can act in the backoffice. Reviewers decide verifications; Finance handles refunds and flags."
      onSave={save}
      dirty={dirty}
      saved={saved}
    >
      <VStack gap={0} className="-my-2 divide-y divide-border/60">
        {teamMembers.map((member) => {
          const isSelf = member.email === selfEmail;
          return (
            <HStack key={member.id} gap={3} py={3} wrap="wrap">
              <Avatar name={member.name} />
              <VStack gap={0} className="min-w-0 flex-1">
                <Text as="span" variant="sm" className="truncate font-medium text-foreground">
                  {member.name}
                  {isSelf && <Text as="span" variant="xs" className="ml-1.5 text-text-muted">You</Text>}
                </Text>
                <Text as="span" variant="xs" className="truncate text-text-muted">
                  {member.email} · last seen {formatRelative(member.lastActive)}
                </Text>
              </VStack>
              {isSelf ? (
                <Text as="span" variant="sm" className="w-36 px-3 text-text-muted">
                  {draft[member.id]}
                </Text>
              ) : (
                <FilterSelect
                  label={`Role for ${member.name}`}
                  value={draft[member.id]}
                  options={ROLE_OPTIONS}
                  onChange={(role) => setDraft((d) => ({ ...d, [member.id]: role }))}
                  className="w-36 md:w-36"
                />
              )}
            </HStack>
          );
        })}
      </VStack>
    </SettingsBlock>
  );
}

function NotificationSettings() {
  const { draft, setDraft, save, dirty, saved } = useDraft<Record<PrefId, boolean>>({
    applications: true,
    flags: true,
    incidents: true,
    digest: false,
  });
  return (
    <SettingsBlock
      title="Notifications"
      description="Email and in-app alerts for your account."
      onSave={save}
      dirty={dirty}
      saved={saved}
    >
      <VStack gap={0} className="-my-2 divide-y divide-border/60">
        {NOTIFICATION_PREFS.map((pref) => (
          <HStack key={pref.id} gap={4} justify="between" py={3}>
            <VStack gap={0.5} className="min-w-0">
              <label htmlFor={`pref-${pref.id}`} className="text-sm font-medium text-foreground">
                {pref.label}
              </label>
              <Text variant="xs" className="text-text-muted">
                {pref.hint}
              </Text>
            </VStack>
            <Switch
              id={`pref-${pref.id}`}
              label={pref.label}
              checked={draft[pref.id]}
              onCheckedChange={(checked) => setDraft((d) => ({ ...d, [pref.id]: checked }))}
            />
          </HStack>
        ))}
      </VStack>
    </SettingsBlock>
  );
}

function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  // next-themes reads storage on the client only; render the select once mounted.
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const value = (theme ?? 'system') as ThemeChoice;
  return (
    <SettingsBlock title="Appearance" description="Applies immediately on this device.">
      <Field htmlFor="theme-select" label="Theme">
        {mounted && (
          <FilterSelect id="theme-select" label="Theme" value={value} options={THEME_OPTIONS} onChange={setTheme} className="md:w-56" />
        )}
      </Field>
    </SettingsBlock>
  );
}

export function SettingsSection() {
  return (
    <Page>
      <PageHeader title="Settings" description="Your profile, your team and how the backoffice notifies you." />
      <VStack gap={8}>
        <ProfileSettings />
        <TeamSettings />
        <NotificationSettings />
        <AppearanceSettings />
      </VStack>
    </Page>
  );
}
