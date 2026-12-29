import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { MagnifyingGlass } from '@phosphor-icons/react';
import { Box, HStack, Input, Text, VStack, cn } from '@sinachi/ui';
import { useAdminStore } from '../../store/adminStore';
import { PROVIDER_TYPE_LABEL } from '../../data/types';
import { formatNaira } from '../../lib/format';
import { useNavigate } from '../../lib/params';
import { controlInputClass } from '../../lib/styles';

interface SearchResult {
  id: string;
  group: 'Providers' | 'Patients' | 'Transactions';
  title: string;
  subtitle: string;
  go: () => void;
}

const MAX_PER_GROUP = 4;

function matches(query: string, ...fields: string[]) {
  return fields.some((f) => f.toLowerCase().includes(query));
}

/**
 * Header search across providers, patients and transactions.
 * Choosing a result jumps to its section (and opens the provider dialog for providers).
 * Press "/" anywhere to focus.
 */
export function GlobalSearch() {
  const providers = useAdminStore((s) => s.providers);
  const transactions = useAdminStore((s) => s.transactions);
  const patients = useAdminStore((s) => s.patients);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (event.key === '/' && !typing) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const q = query.trim().toLowerCase();
  const results = useMemo<SearchResult[]>(() => {
    if (!q) return [];
    const providerHits: SearchResult[] = providers
      .filter((p) => matches(q, p.name, p.detail, p.city, p.id))
      .slice(0, MAX_PER_GROUP)
      .map((p) => ({
        id: p.id,
        group: 'Providers',
        title: p.name,
        subtitle: `${PROVIDER_TYPE_LABEL[p.type]} · ${p.city}`,
        go: () => navigate('providers', { provider: p.id }),
      }));
    const patientHits: SearchResult[] = patients
      .filter((p) => matches(q, p.name, p.id, p.city))
      .slice(0, MAX_PER_GROUP)
      .map((p) => ({
        id: p.id,
        group: 'Patients',
        title: p.name,
        subtitle: `${p.id} · ${p.city}`,
        go: () => navigate('patients', { q: p.name }),
      }));
    const transactionHits: SearchResult[] = transactions
      .filter((t) => matches(q, t.id, t.patient, t.provider))
      .slice(0, MAX_PER_GROUP)
      .map((t) => ({
        id: t.id,
        group: 'Transactions',
        title: `${t.id} · ${formatNaira(t.amount)}`,
        subtitle: `${t.patient} to ${t.provider}`,
        go: () => navigate('transactions', { q: t.id }),
      }));
    return [...providerHits, ...patientHits, ...transactionHits];
  }, [q, providers, transactions, patients, navigate]);

  const choose = (result: SearchResult) => {
    result.go();
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
  };

  const showPanel = open && q.length > 0;
  const safeIndex = Math.min(activeIndex, Math.max(results.length - 1, 0));

  return (
    <Box className="relative w-full">
      <label htmlFor="global-search" className="sr-only">
        Search providers, patients and transactions
      </label>
      <MagnifyingGlass
        size={16}
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-text-muted"
      />
      <Input
        ref={inputRef}
        id="global-search"
        type="search"
        role="combobox"
        aria-expanded={showPanel}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showPanel && results[safeIndex] ? `${listId}-${results[safeIndex].id}` : undefined}
        autoComplete="off"
        placeholder="Search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex((i) => Math.min(i + 1, results.length - 1));
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex((i) => Math.max(i - 1, 0));
          } else if (event.key === 'Enter' && results[safeIndex]) {
            event.preventDefault();
            choose(results[safeIndex]);
          } else if (event.key === 'Escape') {
            setQuery('');
            setOpen(false);
          }
        }}
        className={controlInputClass('bg-surface-muted/50 pl-9 pr-9 focus:bg-surface')}
      />
      <Box
        as="kbd"
        aria-hidden
        className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-border/80 px-1.5 text-[11px] leading-4 text-text-muted lg:block"
      >
        /
      </Box>

      {showPanel && (
        <Box
          id={listId}
          role="listbox"
          aria-label="Search results"
          onMouseDown={(event) => event.preventDefault()}
          className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-[60vh] overflow-y-auto rounded-xl border border-border/80 bg-surface p-1 shadow-lg"
        >
          {results.length === 0 ? (
            <Box px={3} py={6} className="text-center">
              <Text variant="sm" className="text-text-muted">
                No matches for “{query.trim()}”
              </Text>
            </Box>
          ) : (
            results.map((result, index) => {
              const showGroup = index === 0 || results[index - 1].group !== result.group;
              return (
                <Box key={`${result.group}-${result.id}`}>
                  {showGroup && (
                    <Text variant="xs" className="px-2.5 pb-1 pt-2 font-medium text-text-muted">
                      {result.group}
                    </Text>
                  )}
                  <VStack
                    id={`${listId}-${result.id}`}
                    role="option"
                    aria-selected={index === safeIndex}
                    gap={0}
                    px={2.5}
                    py={1.5}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => choose(result)}
                    className={cn('cursor-pointer rounded-md', index === safeIndex && 'bg-surface-muted')}
                  >
                    <Text as="span" variant="sm" className="truncate font-medium text-foreground">
                      {result.title}
                    </Text>
                    <Text as="span" variant="xs" className="truncate text-text-muted">
                      {result.subtitle}
                    </Text>
                  </VStack>
                </Box>
              );
            })
          )}
          <HStack justify="between" px={2.5} py={1.5} mt={1} className="border-t border-border/60">
            <Text as="span" variant="xs" className="text-text-muted">
              Enter to open
            </Text>
            <Text as="span" variant="xs" className="text-text-muted">
              Esc to close
            </Text>
          </HStack>
        </Box>
      )}
    </Box>
  );
}
