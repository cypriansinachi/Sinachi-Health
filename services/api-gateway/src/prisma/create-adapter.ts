import * as path from 'node:path';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import type { Prisma } from '../generated/prisma/client';

type DriverAdapter = Prisma.PrismaClientOptionsWithAdapter['adapter'];

/** services/api-gateway — the folder holding prisma.config.ts (src/prisma and dist/prisma are both two levels down). */
export const SERVICE_ROOT = path.resolve(__dirname, '..', '..');

export type DbProvider = 'sqlite' | 'postgres';

export function dbProviderFor(url: string): DbProvider {
  return /^postgres(ql)?:\/\//i.test(url) ? 'postgres' : 'sqlite';
}

/**
 * `file:./dev.db` is resolved against the service root (where the Prisma CLI
 * resolves it too), so the server, seed and CLI always use the same file
 * whatever the working directory.
 */
export function resolveSqliteUrl(url: string): string {
  const file = url.replace(/^file:/, '');
  if (file === ':memory:' || path.isAbsolute(file)) return `file:${file}`;
  return `file:${path.resolve(SERVICE_ROOT, file)}`;
}

/**
 * Prisma 7 talks to the database through a driver adapter. SQLite uses
 * better-sqlite3; a postgres:// URL loads @prisma/adapter-pg (install it when you
 * switch: `pnpm add @prisma/adapter-pg`).
 */
export function createAdapter(url: string): {
  provider: DbProvider;
  adapter: DriverAdapter;
} {
  const provider = dbProviderFor(url);
  if (provider === 'postgres') {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaPg } = require('@prisma/adapter-pg') as {
      PrismaPg: new (opts: { connectionString: string }) => DriverAdapter;
    };
    return { provider, adapter: new PrismaPg({ connectionString: url }) };
  }
  return {
    provider,
    adapter: new PrismaBetterSqlite3({ url: resolveSqliteUrl(url) }),
  };
}

export const DEFAULT_DATABASE_URL = 'file:./dev.db';
