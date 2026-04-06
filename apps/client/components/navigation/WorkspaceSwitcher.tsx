'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useParams, usePathname } from 'next/navigation';
import { CheckCircle, CaretRight } from '@phosphor-icons/react';
import { Text, Badge, VStack, HStack, Box, Flex, cn } from '@sinachi/ui';
import { PERSONA_CONFIG, getPersonaFromPathname, type Profile } from '@/types/portal';
import { getAllowedProfiles } from '@/lib/allowed-personas';

function ProfileAvatar({ profile, size = 'md' }: { profile: Profile; size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const textSize = size === 'sm' ? 'text-micro' : 'text-2xs';

  if (profile.avatarUrl) {
    return (
      <Box className={cn(dim, 'rounded-full overflow-hidden border border-border/40 shrink-0 bg-surface')}>
        <Image src={profile.avatarUrl} alt="" width={40} height={40} className="w-full h-full object-cover" />
      </Box>
    );
  }

  return (
    <Flex
      align="center"
      justify="center"
      className={cn(dim, 'rounded-full bg-linear-to-br from-brand-primary/80 to-brand-secondary/80 text-white font-black shrink-0 shadow-sm border border-white/10', textSize)}
    >
      <Text as="span" variant="micro" className="text-white font-black">
        {profile.initials}
      </Text>
    </Flex>
  );
}

interface ProfileSwitcherProps {
  onSelect?: () => void;
}

export function ProfileSwitcher({ onSelect }: ProfileSwitcherProps) {
  const params = useParams();
  const pathname = usePathname();
  const locale = typeof params.locale === 'string' ? params.locale : 'en';
  const profiles = getAllowedProfiles();
  const activePersona = getPersonaFromPathname(pathname);

  if (profiles.length <= 1) return null;

  const activeProfile = profiles.find((p) => p.persona === activePersona);
  const otherProfiles = profiles.filter((p) => p.persona !== activePersona);

  return (
    <VStack gap={0} className="w-full">
      {/* Active profile (top, with checkmark) */}
      {activeProfile && (
        <HStack
          align="center"
          gap={3}
          px={3}
          py={2.5}
          className="border-b border-border/20"
        >
          <ProfileAvatar profile={activeProfile} size="sm" />
          <VStack gap={0} className="flex-1 min-w-0">
            <Text variant="sm" className="font-bold text-foreground tracking-tight line-clamp-1">
              {activeProfile.displayName}
            </Text>
            <Text variant="xs" className="text-text-muted/50 leading-tight">
              {activeProfile.typeLabel}
            </Text>
          </VStack>
          <CheckCircle size={18} weight="fill" className="text-green-500 shrink-0" />
        </HStack>
      )}

      {/* Other profiles */}
      <VStack gap={0} className="py-1">
        {otherProfiles.map((profile) => {
          const href = `/${locale}${PERSONA_CONFIG[profile.persona].defaultPath}`;
          return (
            <Link
              key={profile.id}
              href={href}
              onClick={onSelect}
              className="flex items-center gap-3 px-3 py-2.5 hover:bg-surface transition-all group"
            >
              <ProfileAvatar profile={profile} size="sm" />
              <VStack gap={0} className="flex-1 min-w-0">
                <Text variant="sm" className="font-bold text-foreground/80 tracking-tight line-clamp-1 group-hover:text-foreground transition-colors">
                  {profile.displayName}
                </Text>
                <Text variant="xs" className="text-text-muted/40 leading-tight">
                  {profile.typeLabel}
                </Text>
              </VStack>
              <CaretRight size={14} className="text-text-muted/20 group-hover:text-brand-primary transition-colors shrink-0" />
            </Link>
          );
        })}
      </VStack>

      {/* Pinned active profile at bottom */}
      {activeProfile && (
        <HStack
          align="center"
          gap={3}
          px={3}
          py={2.5}
          className="border-t border-border/20 bg-surface/30"
        >
          <ProfileAvatar profile={activeProfile} size="sm" />
          <VStack gap={0} className="flex-1 min-w-0">
            <Text variant="sm" className="font-bold text-foreground tracking-tight line-clamp-1">
              {activeProfile.displayName}
            </Text>
            <Text variant="xs" className="text-text-muted/50 leading-tight">
              {activeProfile.typeLabel}
            </Text>
          </VStack>
          <Badge variant="brand" className="py-0.5 px-1.5">
            Main
          </Badge>
        </HStack>
      )}
    </VStack>
  );
}

export { ProfileAvatar };
