'use client';

import * as React from 'react';
import {
  BellRinging,
  ChatCircle,
  Check,
  HeartStraight,
  PaperPlaneTilt,
  PushPin,
  SealCheck,
} from '@phosphor-icons/react';
import {
  Box,
  Button,
  Grid,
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
import { Avatar, EmptyHint, FilterPills, ListGroup, PageHeader, PortalPage, SectionCard } from '@/components/portal/shared/PortalKit';
import { tribeGroups, tribePosts, type TribeCommunity, type TribePost } from '@/lib/mocks/patient-resources';
import { FlashNotice, formatCount, textareaClass, useFlash } from './care-ui';
import { useDisplayName } from '@/lib/allowed-personas';

const FEEDS = ['Your communities', 'All posts'] as const;
type Feed = (typeof FEEDS)[number];

interface PostState extends TribePost {
  liked: boolean;
}

export function TribeHub() {
  const [communities, setCommunities] = React.useState<TribeCommunity[]>(tribeGroups);
  const [rsvps, setRsvps] = React.useState<string[]>(['tribe-bp']);
  const [posts, setPosts] = React.useState<PostState[]>(() => tribePosts.map((p) => ({ ...p, liked: false })));
  const [feed, setFeed] = React.useState<Feed>('Your communities');
  const { flash, notify } = useFlash();

  const joinedIds = communities.filter((c) => c.joined).map((c) => c.id);
  const byId = Object.fromEntries(communities.map((c) => [c.id, c]));
  const feedPosts = posts
    .filter((p) => feed === 'All posts' || joinedIds.includes(p.communityId))
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  const counts: Record<Feed, number> = {
    'Your communities': posts.filter((p) => joinedIds.includes(p.communityId)).length,
    'All posts': posts.length,
  };

  const toggleJoin = (community: TribeCommunity) => {
    setCommunities((prev) =>
      prev.map((c) => (c.id === community.id ? { ...c, joined: !c.joined, members: c.members + (c.joined ? -1 : 1) } : c)),
    );
    if (community.joined) {
      setRsvps((prev) => prev.filter((id) => id !== community.id));
      notify(`You left ${community.name}`, 'info');
    } else {
      notify(`Welcome to ${community.name}! Say hello in the feed.`);
    }
  };

  const toggleRsvp = (community: TribeCommunity) => {
    const going = rsvps.includes(community.id);
    setRsvps((prev) => (going ? prev.filter((id) => id !== community.id) : [...prev, community.id]));
    notify(going ? 'Reminder removed' : `We’ll remind you before “${community.nextSession.title}”`, going ? 'info' : 'success');
  };

  const toggleLike = (id: string) =>
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p)));

  const reply = (id: string) => {
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, replies: p.replies + 1 } : p)));
    notify('Reply posted');
  };

  const author = useDisplayName('patient');
  const publish = (communityId: string, body: string) => {
    setPosts((prev) => [
      { id: `post-${Date.now()}`, communityId, author, role: 'Member', time: 'Just now', body, likes: 0, replies: 0, liked: false },
      ...prev,
    ]);
    notify(`Posted to ${byId[communityId]?.name ?? 'the community'}`);
  };

  return (
    <PortalPage>
      <PageHeader
        title="Sinachi Tribe"
        description={`Moderated support circles led by Sinachi clinicians. You’re in ${joinedIds.length} of ${communities.length} communities.`}
      />

      <Grid cols={{ initial: 1, lg: 12 }} gap={{ initial: 6, lg: 8 }} className="items-start">
        <VStack gap={4} className="lg:col-span-7 xl:col-span-8">
          <Composer communities={communities.filter((c) => c.joined)} onPublish={publish} />

          <FilterPills label="Feed" options={FEEDS} value={feed} onChange={setFeed} counts={counts} />

          <SectionCard flush>
            {feedPosts.length === 0 ? (
              <EmptyHint>Join a community to see its conversations here.</EmptyHint>
            ) : (
              <ListGroup>
                {feedPosts.map((post) => (
                  <PostItem
                    key={post.id}
                    post={post}
                    community={byId[post.communityId]}
                    onLike={() => toggleLike(post.id)}
                    onReply={() => reply(post.id)}
                  />
                ))}
              </ListGroup>
            )}
          </SectionCard>
        </VStack>

        <Box className="lg:col-span-5 xl:col-span-4">
          <SectionCard title="Communities" description="Join as many as you like — you can leave anytime." flush>
            <ListGroup>
              {communities.map((community) => (
                <CommunityItem
                  key={community.id}
                  community={community}
                  rsvp={rsvps.includes(community.id)}
                  onToggleJoin={() => toggleJoin(community)}
                  onToggleRsvp={() => toggleRsvp(community)}
                />
              ))}
            </ListGroup>
          </SectionCard>
        </Box>
      </Grid>

      <FlashNotice flash={flash} />
    </PortalPage>
  );
}

function Composer({ communities, onPublish }: { communities: TribeCommunity[]; onPublish: (communityId: string, body: string) => void }) {
  const selfName = useDisplayName('patient');
  const [communityId, setCommunityId] = React.useState(communities[0]?.id ?? '');
  const [body, setBody] = React.useState('');
  const target = communities.some((c) => c.id === communityId) ? communityId : communities[0]?.id ?? '';

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!body.trim() || !target) return;
    onPublish(target, body.trim());
    setBody('');
  };

  if (!communities.length) {
    return (
      <SectionCard>
        <Text variant="sm" className="text-text-muted">
          Join a community to start posting.
        </Text>
      </SectionCard>
    );
  }

  return (
    <SectionCard>
      <VStack asChild gap={0}>
        <form onSubmit={submit} aria-label="New post">
          <HStack align="start" gap={3}>
            <Avatar name={selfName} className="hidden sm:flex" />
            <VStack gap={3} className="min-w-0 flex-1">
              <label htmlFor="tribe-post" className="sr-only">
                Share with your community
              </label>
              <textarea
                id="tribe-post"
                rows={2}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Share a win, ask a question or swap a tip…"
                className={textareaClass}
              />
              <HStack justify="between" gap={2}>
                <Select value={target} onValueChange={setCommunityId}>
                  <SelectTrigger aria-label="Post to community" className="text-left h-9 min-w-0 flex-1 rounded-lg text-sm sm:w-56 sm:flex-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {communities.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button type="submit" size="sm" className="shrink-0" disabled={!body.trim()}>
                  <PaperPlaneTilt size={16} /> Post
                </Button>
              </HStack>
            </VStack>
          </HStack>
        </form>
      </VStack>
    </SectionCard>
  );
}

function RoleLabel({ role }: { role: TribePost['role'] }) {
  if (role === 'Member') return null;
  return (
    <HStack as="span" gap={1} className="text-text-muted">
      <SealCheck size={14} aria-hidden />
      <Text as="span" variant="caption" className="text-text-muted">
        {role}
      </Text>
    </HStack>
  );
}

function PostItem({
  post,
  community,
  onLike,
  onReply,
}: {
  post: PostState;
  community?: TribeCommunity;
  onLike: () => void;
  onReply: () => void;
}) {
  const [replying, setReplying] = React.useState(false);
  const [draft, setDraft] = React.useState('');
  const submitReply = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onReply();
    setDraft('');
    setReplying(false);
  };

  return (
    <VStack as="article" gap={3} px={{ initial: 5, lg: 6 }} py={5}>
      <HStack align="start" gap={3}>
        <Avatar name={post.author} />
        <VStack gap={0.5} className="min-w-0 flex-1">
          <HStack gap={2} wrap="wrap">
            <Text as="span" variant="sm" className="font-medium text-foreground">
              {post.author}
            </Text>
            <RoleLabel role={post.role} />
            {post.pinned && (
              <HStack as="span" gap={1} className="text-text-muted">
                <PushPin size={12} aria-hidden />
                <Text as="span" variant="caption" className="text-text-muted">
                  Pinned
                </Text>
              </HStack>
            )}
          </HStack>
          <Text as="span" variant="caption">
            {community?.name ?? 'Community'} · {post.time}
          </Text>
        </VStack>
      </HStack>

      <Text variant="sm" className="leading-relaxed text-foreground">
        {post.body}
      </Text>

      <HStack gap={1} className="-ml-2">
        <HStack
          asChild
          gap={1.5}
          px={2}
          py={1.5}
          className={cn(
            'rounded-lg text-xs font-medium transition-colors hover:bg-surface-muted/70',
            post.liked ? 'text-foreground' : 'text-text-muted',
          )}
        >
          <button type="button" aria-pressed={post.liked} onClick={onLike} aria-label={`${post.liked ? 'Unlike' : 'Like'} post by ${post.author}`}>
            <HeartStraight size={16} weight={post.liked ? 'fill' : 'regular'} aria-hidden />
            {post.likes}
          </button>
        </HStack>
        <HStack
          asChild
          gap={1.5}
          px={2}
          py={1.5}
          className={cn('rounded-lg text-xs font-medium transition-colors hover:bg-surface-muted/70', replying ? 'text-foreground' : 'text-text-muted')}
        >
          <button type="button" aria-expanded={replying} onClick={() => setReplying((v) => !v)} aria-label={`Reply to ${post.author}`}>
            <ChatCircle size={16} aria-hidden />
            {post.replies} {post.replies === 1 ? 'reply' : 'replies'}
          </button>
        </HStack>
      </HStack>

      {replying && (
        <HStack asChild gap={2}>
          <form onSubmit={submitReply}>
            <label htmlFor={`reply-${post.id}`} className="sr-only">
              Reply to {post.author}
            </label>
            <Input
              id={`reply-${post.id}`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Reply to ${post.author.split(' ')[0]}…`}
              className="h-9"
              autoFocus
            />
            <Button type="submit" size="sm" className="shrink-0" disabled={!draft.trim()}>
              Reply
            </Button>
          </form>
        </HStack>
      )}
    </VStack>
  );
}

function CommunityItem({
  community,
  rsvp,
  onToggleJoin,
  onToggleRsvp,
}: {
  community: TribeCommunity;
  rsvp: boolean;
  onToggleJoin: () => void;
  onToggleRsvp: () => void;
}) {
  return (
    <HStack gap={2} px={{ initial: 5, lg: 6 }} py={4}>
      <VStack gap={0.5} className="min-w-0 flex-1">
        <Text as="span" variant="sm" className="truncate font-medium text-foreground" title={community.topic}>
          {community.name}
        </Text>
        <Text as="span" variant="caption" className="truncate text-text-muted" title={community.nextSession.title}>
          {formatCount(community.members)} members · live {community.nextSession.when.split(',')[0]}
        </Text>
      </VStack>
      {community.joined && (
        <HStack
          asChild
          justify="center"
          className={cn(
            'size-9 shrink-0 rounded-lg transition-colors hover:bg-surface-muted',
            rsvp ? 'text-brand-primary' : 'text-text-muted',
          )}
        >
          <button
            type="button"
            aria-pressed={rsvp}
            onClick={onToggleRsvp}
            aria-label={rsvp ? `Remove reminder for ${community.nextSession.title}` : `Remind me about ${community.nextSession.title}`}
          >
            <BellRinging size={16} weight={rsvp ? 'fill' : 'regular'} aria-hidden />
          </button>
        </HStack>
      )}
      <Button
        size="sm"
        variant="outline"
        onClick={onToggleJoin}
        aria-pressed={community.joined}
        aria-label={`${community.joined ? 'Leave' : 'Join'} ${community.name}`}
        className={cn('w-24 shrink-0', community.joined && 'text-text-muted')}
      >
        {community.joined ? (
          <>
            <Check size={14} /> Joined
          </>
        ) : (
          'Join'
        )}
      </Button>
    </HStack>
  );
}
