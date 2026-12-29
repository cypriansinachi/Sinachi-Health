'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import {
  Bell,
  ChatCircleText,
  CheckCircle,
  Desktop,
  DeviceMobile,
  DeviceTablet,
  DownloadSimple,
  EnvelopeSimple,
  Fingerprint,
  GearSix,
  HandHeart,
  Moon,
  Palette,
  ShieldCheck,
  SignOut,
  Spinner,
  Sun,
  Warning,
  WarningOctagon,
} from '@phosphor-icons/react';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Flex,
  Grid,
  HStack,
  Input,
  Text,
  VStack,
  cn,
} from '@sinachi/ui';
import { useThemeStore } from '@/store/themeStore';
import { useSettingsStore } from '@/store/settingsStore';
import {
  activeSessions,
  emergencyContact,
  insurancePlan,
  medicalBasics,
  NOTIFICATION_CHANNELS,
  NOTIFICATION_TOPICS,
  personalDetails,
  type DeviceKind,
  type NotificationChannel,
} from '@/lib/mocks/account';
import {
  EmptyHint,
  ListGroup,
  ListRow,
  PageHeader,
  PortalPage,
  SectionCard,
  StatusBadge,
  surfaceClass,
} from '../shared/PortalKit';
import { AnchorNav, SavedIndicator, ToggleRow, useIsClient, useSavedFlash, type AnchorNavItem } from './AccountKit';

const SECTIONS: AnchorNavItem[] = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'privacy', label: 'Privacy & security', icon: ShieldCheck },
  { id: 'danger', label: 'Danger zone', icon: WarningOctagon },
];

type ThemeChoice = 'light' | 'dark' | 'system';

const THEME_OPTIONS: { value: ThemeChoice; label: string; description: string; icon: PhosphorIcon }[] = [
  { value: 'light', label: 'Light', description: 'Bright and crisp', icon: Sun },
  { value: 'dark', label: 'Dark', description: 'Easy on the eyes', icon: Moon },
  { value: 'system', label: 'System', description: 'Match your device', icon: Desktop },
];

const CHANNEL_ICONS: Record<NotificationChannel, PhosphorIcon> = {
  email: EnvelopeSimple,
  sms: ChatCircleText,
  push: DeviceMobile,
};

const DEVICE_ICONS: Record<DeviceKind, PhosphorIcon> = {
  desktop: Desktop,
  mobile: DeviceMobile,
  tablet: DeviceTablet,
};

/** Shared visual for the theme radio-card choices. */
function choiceClass(active: boolean) {
  return cn(
    'w-full rounded-lg border text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30',
    active ? 'border-brand-primary bg-surface ring-1 ring-brand-primary' : 'border-border bg-surface hover:bg-surface-muted/60',
  );
}

export function SettingsPage() {
  const isClient = useIsClient();
  const [saved, flashSaved] = useSavedFlash();

  // Persisted settings are rehydrated after mount so SSR markup matches the first client render.
  React.useEffect(() => {
    void useSettingsStore.persist.rehydrate();
  }, []);

  return (
    <PortalPage>
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description="Preferences here apply to every workspace on your Sinachi account."
        icon={GearSix}
      />
      <SavedIndicator visible={saved} label="Changes saved" />

      <Grid cols={{ initial: 1, lg: 12 }} gap={{ initial: 4, lg: 8 }} className="items-start">
        <Box className="min-w-0 lg:col-span-3 xl:col-span-2">
          <AnchorNav items={SECTIONS} label="Settings sections" />
        </Box>

        <VStack gap={{ initial: 6, lg: 8 }} className="min-w-0 lg:col-span-9 xl:col-span-10">
          <AppearanceSection isClient={isClient} onSaved={flashSaved} />
          <NotificationsSection onSaved={flashSaved} />
          <PrivacySection onSaved={flashSaved} />
          <DangerZone />
        </VStack>
      </Grid>
    </PortalPage>
  );
}

// ─── Appearance ──────────────────────────────────────────────────────────────

function AppearanceSection({ isClient, onSaved }: { isClient: boolean; onSaved: () => void }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const setStoreTheme = useThemeStore((s) => s.setTheme);
  const current = isClient ? ((theme as ThemeChoice | undefined) ?? 'system') : undefined;

  const choose = (value: ThemeChoice) => {
    if (value === current) return;
    setTheme(value);
    setStoreTheme(value);
    onSaved();
  };

  return (
    <Box id="appearance" className="scroll-mt-6">
      <SectionCard
        title="Appearance"
        description={
          isClient && current === 'system'
            ? `Following your device — currently ${resolvedTheme === 'dark' ? 'dark' : 'light'}.`
            : 'Choose how Sinachi looks on this device.'
        }
      >
        <Grid role="radiogroup" aria-label="Colour theme" cols={{ initial: 1, sm: 3 }} gap={3}>
          {THEME_OPTIONS.map(({ value, label, description, icon: Icon }) => {
            const active = current === value;
            return (
              <HStack asChild key={value} gap={3} p={4} className={choiceClass(active)}>
                <button type="button" role="radio" aria-checked={active} onClick={() => choose(value)}>
                  <Flex
                    align="center"
                    justify="center"
                    className="size-9 shrink-0 rounded-lg border border-border/70 bg-surface-muted/60 text-text-medium"
                  >
                    <Icon size={18} weight={active ? 'fill' : 'regular'} />
                  </Flex>
                  <VStack gap={0.5} className="min-w-0 flex-1">
                    <Text as="span" variant="sm" className="font-medium text-foreground">
                      {label}
                    </Text>
                    <Text as="span" variant="xs" className="truncate text-text-muted">
                      {description}
                    </Text>
                  </VStack>
                  {active && <CheckCircle size={16} weight="fill" className="shrink-0 text-brand-primary" />}
                </button>
              </HStack>
            );
          })}
        </Grid>
      </SectionCard>
    </Box>
  );
}

// ─── Notifications ───────────────────────────────────────────────────────────

function NotificationsSection({ onSaved }: { onSaved: () => void }) {
  const notifications = useSettingsStore((s) => s.notifications);
  const channels = useSettingsStore((s) => s.channels);
  const setNotification = useSettingsStore((s) => s.setNotification);
  const setChannel = useSettingsStore((s) => s.setChannel);

  const enabledTopics = NOTIFICATION_TOPICS.filter((t) => notifications[t.id]).length;
  const noChannels = !Object.values(channels).some(Boolean);

  return (
    <Box id="notifications" className="scroll-mt-6">
      <SectionCard
        flush
        title="Notifications"
        description="Pick what you hear about and where we reach you."
        action={<StatusBadge tone="neutral">{`${enabledTopics} of ${NOTIFICATION_TOPICS.length} on`}</StatusBadge>}
      >
        <ListGroup>
          {NOTIFICATION_TOPICS.map((topic) => (
            <ToggleRow
              key={topic.id}
              id={`notify-${topic.id}`}
              title={topic.label}
              description={topic.description}
              checked={notifications[topic.id]}
              onCheckedChange={(value) => {
                setNotification(topic.id, value);
                onSaved();
              }}
            />
          ))}
        </ListGroup>

        <VStack gap={1} px={{ initial: 5, lg: 6 }} pt={5} pb={3} className="border-t border-border/70 bg-surface-muted/40">
          <Text variant="sm" className="font-medium text-foreground">
            Delivery channels
          </Text>
          <Text variant="xs" className="text-text-muted">
            Urgent care alerts are always sent by SMS, whatever you choose here.
          </Text>
        </VStack>
        <ListGroup>
          {NOTIFICATION_CHANNELS.map((channel) => (
            <ToggleRow
              key={channel.id}
              id={`channel-${channel.id}`}
              icon={CHANNEL_ICONS[channel.id]}
              title={channel.label}
              description={channel.description}
              checked={channels[channel.id]}
              onCheckedChange={(value) => {
                setChannel(channel.id, value);
                onSaved();
              }}
            />
          ))}
        </ListGroup>
        {noChannels && (
          <HStack gap={2} px={{ initial: 5, lg: 6 }} py={3} role="alert" className="border-t border-border/70">
            <Warning size={16} className="shrink-0 text-warning" />
            <Text as="span" variant="xs" className="text-text-medium">
              All channels are off. You will only see notifications inside the portal.
            </Text>
          </HStack>
        )}
      </SectionCard>
    </Box>
  );
}

// ─── Privacy & security ──────────────────────────────────────────────────────

type ExportState = 'idle' | 'preparing' | 'ready';

function PrivacySection({ onSaved }: { onSaved: () => void }) {
  const privacy = useSettingsStore((s) => s.privacy);
  const setPrivacy = useSettingsStore((s) => s.setPrivacy);
  const revoked = useSettingsStore((s) => s.revokedSessions);
  const revokeSessions = useSettingsStore((s) => s.revokeSessions);
  const [exportState, setExportState] = React.useState<ExportState>('idle');

  const sessions = activeSessions.filter((s) => !revoked.includes(s.id));
  const otherSessions = sessions.filter((s) => !s.current);

  const toggle = (key: keyof typeof privacy) => (value: boolean) => {
    setPrivacy(key, value);
    onSaved();
  };

  const downloadData = () => {
    setExportState('preparing');
    window.setTimeout(() => {
      const payload = {
        exportedAt: new Date().toISOString(),
        account: { name: `${personalDetails.firstName} ${personalDetails.lastName}`, email: personalDetails.email },
        personalDetails,
        emergencyContact,
        medicalBasics,
        insurance: insurancePlan,
        preferences: {
          notifications: useSettingsStore.getState().notifications,
          channels: useSettingsStore.getState().channels,
          privacy: useSettingsStore.getState().privacy,
        },
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'sinachi-health-my-data.json';
      link.click();
      URL.revokeObjectURL(url);
      setExportState('ready');
    }, 1200);
  };

  return (
    <VStack id="privacy" gap={{ initial: 6, lg: 8 }} className="scroll-mt-6">
      <SectionCard flush title="Privacy & security" description="Protect your account and control who sees your health data.">
        <ListGroup>
          <ToggleRow
            id="privacy-2fa"
            icon={Fingerprint}
            title="Two-factor authentication"
            description="Ask for a one-time SMS code whenever you sign in on a new device."
            badge={
              privacy.twoFactor ? <StatusBadge tone="success">On</StatusBadge> : <StatusBadge tone="warning">Recommended</StatusBadge>
            }
            checked={privacy.twoFactor}
            onCheckedChange={toggle('twoFactor')}
          />
          <ToggleRow
            id="privacy-login-alerts"
            icon={Bell}
            title="New sign-in alerts"
            description="Email me when my account is accessed from a new device or location."
            checked={privacy.loginAlerts}
            onCheckedChange={toggle('loginAlerts')}
          />
          <ToggleRow
            id="privacy-share"
            icon={ShieldCheck}
            title="Share records with my care providers"
            description="Doctors, pharmacies and labs you book with can view relevant records for 90 days."
            checked={privacy.shareWithProviders}
            onCheckedChange={toggle('shareWithProviders')}
          />
          <ToggleRow
            id="privacy-research"
            icon={HandHeart}
            title="Contribute anonymised data to research"
            description="Help improve care in Africa. Your identity is never shared and you can opt out any time."
            checked={privacy.researchConsent}
            onCheckedChange={toggle('researchConsent')}
          />
        </ListGroup>
      </SectionCard>

      <SectionCard
        flush
        title="Active sessions"
        description="Devices currently signed in to your account."
        action={
          otherSessions.length > 0 ? (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => {
                revokeSessions(otherSessions.map((s) => s.id));
                onSaved();
              }}
            >
              <SignOut size={16} />
              Sign out others
            </Button>
          ) : undefined
        }
      >
        <ListGroup>
          {sessions.map((session) => {
            const Icon = DEVICE_ICONS[session.kind];
            return (
              <ListRow
                key={session.id}
                leading={
                  <Flex
                    align="center"
                    justify="center"
                    className="size-9 shrink-0 rounded-lg border border-border/70 bg-surface-muted/60 text-text-medium"
                  >
                    <Icon size={18} />
                  </Flex>
                }
                title={session.device}
                subtitle={`${session.browser} · ${session.location} · ${session.lastActive}`}
                trailing={
                  session.current ? (
                    <StatusBadge tone="success">This device</StatusBadge>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-error hover:bg-error/10"
                      aria-label={`Sign out ${session.device}`}
                      onClick={() => {
                        revokeSessions([session.id]);
                        onSaved();
                      }}
                    >
                      Sign out
                    </Button>
                  )
                }
              />
            );
          })}
        </ListGroup>
        {otherSessions.length === 0 && <EmptyHint>You are only signed in on this device.</EmptyHint>}
      </SectionCard>

      <HStack
        direction={{ initial: 'col', sm: 'row' }}
        align={{ initial: 'start', sm: 'center' }}
        justify="between"
        gap={4}
        p={{ initial: 5, lg: 6 }}
        className={surfaceClass}
      >
        <HStack gap={3} align="start" className="min-w-0">
          <DownloadSimple size={18} className="mt-px shrink-0 text-text-muted" aria-hidden />
          <VStack gap={0.5} className="min-w-0">
            <Text variant="sm" className="font-medium text-foreground">
              Download my data
            </Text>
            <Text variant="xs" className="text-text-muted">
              {exportState === 'ready'
                ? 'Your export has been downloaded. You can request a fresh copy any time.'
                : 'Get a copy of your profile, medical basics and preferences as a JSON file.'}
            </Text>
          </VStack>
        </HStack>
        <Button
          variant="outline"
          size="sm"
          className="shrink-0 gap-1.5"
          onClick={downloadData}
          disabled={exportState === 'preparing'}
        >
          {exportState === 'preparing' ? (
            <>
              <Spinner size={16} className="animate-spin" />
              Preparing…
            </>
          ) : exportState === 'ready' ? (
            <>
              <CheckCircle size={16} weight="fill" className="text-success" />
              Download again
            </>
          ) : (
            <>
              <DownloadSimple size={16} />
              Download my data
            </>
          )}
        </Button>
      </HStack>
    </VStack>
  );
}

// ─── Danger zone ─────────────────────────────────────────────────────────────

const CONFIRM_WORD = 'deactivate';

function DangerZone() {
  const [open, setOpen] = React.useState(false);
  const [confirmText, setConfirmText] = React.useState('');
  const [deactivated, setDeactivated] = React.useState(false);

  const close = (next: boolean) => {
    setOpen(next);
    if (!next) setConfirmText('');
  };

  return (
    <Box id="danger" className="scroll-mt-6">
      <SectionCard
        title="Danger zone"
        description="Irreversible and account-wide actions."
        className="border-error/30"
      >
        {deactivated ? (
          <HStack
            direction={{ initial: 'col', sm: 'row' }}
            align={{ initial: 'start', sm: 'center' }}
            justify="between"
            gap={4}
            p={4}
            role="status"
            className="rounded-lg border border-warning/30 bg-warning/5"
          >
            <HStack gap={3} align="start">
              <Warning size={16} weight="fill" className="mt-0.5 shrink-0 text-warning" />
              <VStack gap={0.5}>
                <Text variant="sm" className="font-medium text-foreground">
                  Deactivation scheduled
                </Text>
                <Text variant="xs" className="text-text-medium">
                  Your account will be deactivated in 30 days. Sign in any time before then to keep it.
                </Text>
              </VStack>
            </HStack>
            <Button variant="outline" size="sm" className="shrink-0" onClick={() => setDeactivated(false)}>
              Keep my account
            </Button>
          </HStack>
        ) : (
          <HStack
            direction={{ initial: 'col', sm: 'row' }}
            align={{ initial: 'start', sm: 'center' }}
            justify="between"
            gap={4}
          >
            <VStack gap={0.5}>
              <Text variant="sm" className="font-medium text-foreground">
                Deactivate account
              </Text>
              <Text variant="xs" className="max-w-xl leading-relaxed text-text-muted">
                Hides your profile from providers and stops all notifications across every workspace. Medical records
                are retained for 7 years as required by law.
              </Text>
            </VStack>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 border-error/40 text-error hover:bg-error/10"
              onClick={() => setOpen(true)}
            >
              Deactivate account
            </Button>
          </HStack>
        )}
      </SectionCard>

      <Dialog open={open} onOpenChange={close}>
        <DialogContent>
          <VStack gap={5}>
            <HStack gap={3} align="start">
              <WarningOctagon size={20} className="mt-0.5 shrink-0 text-error" aria-hidden />
              <VStack gap={1.5}>
                <DialogTitle className="text-base font-semibold text-foreground">
                  Deactivate your account?
                </DialogTitle>
                <DialogDescription className="text-sm text-text-muted">
                  You will be signed out everywhere and upcoming appointments will be cancelled. You have 30 days to
                  change your mind.
                </DialogDescription>
              </VStack>
            </HStack>

            <VStack gap={1.5}>
              <label htmlFor="deactivate-confirm" className="text-sm font-medium text-foreground">
                Type <span className="font-mono text-error">{CONFIRM_WORD}</span> to confirm
              </label>
              <Input
                id="deactivate-confirm"
                autoComplete="off"
                value={confirmText}
                onChange={(event) => setConfirmText(event.target.value)}
                placeholder={CONFIRM_WORD}
              />
            </VStack>

            <HStack gap={2} justify="end" wrap="wrap">
              <Button variant="outline" size="sm" onClick={() => close(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                className="bg-error text-text-light hover:bg-error/90"
                disabled={confirmText.trim().toLowerCase() !== CONFIRM_WORD}
                onClick={() => {
                  setDeactivated(true);
                  close(false);
                }}
              >
                Deactivate account
              </Button>
            </HStack>
          </VStack>
        </DialogContent>
      </Dialog>
    </Box>
  );
}
