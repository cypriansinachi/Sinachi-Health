import type { AuthUser } from '../auth/auth.types';
import type { Application } from '../generated/prisma/client';
import type { PrismaService } from '../prisma/prisma.service';
import { AdminService } from './admin.service';

const admin: AuthUser = {
  id: 'USR-01',
  email: 'admin@sinachi.com',
  name: 'Adaeze Okafor',
  role: 'admin',
  personas: [],
  initials: 'AO',
  avatarUrl: null,
  profiles: [],
};

const pending: Application = {
  id: 'APP-2041',
  name: 'Dr. Chiamaka Eze',
  type: 'doctor',
  detail: 'Paediatrics',
  city: 'Enugu',
  contactName: 'Chiamaka Eze',
  email: 'chiamaka.eze@gmail.com',
  submittedAt: new Date('2026-12-22T08:14:00Z'),
  status: 'pending',
  documents: '[]',
  note: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

function setup(opts: { alreadyListed?: boolean } = {}) {
  const models = {
    application: {
      findUnique: jest.fn().mockResolvedValue(pending),
      update: jest.fn(({ data }: { data: Partial<Application> }) =>
        Promise.resolve({ ...pending, ...data }),
      ),
    },
    provider: {
      findFirst: jest.fn(({ where }: { where?: { name?: string } }) =>
        Promise.resolve(
          where?.name
            ? opts.alreadyListed
              ? { id: 'PRV-X', name: where.name }
              : null
            : { listOrder: 1 },
        ),
      ),
      findUnique: jest.fn().mockResolvedValue(null),
      create: jest.fn(({ data }: { data: object }) => Promise.resolve(data)),
    },
    auditLog: {
      findMany: jest.fn().mockResolvedValue([{ id: 'AUD-5512' }]),
      create: jest.fn().mockResolvedValue({}),
    },
  };
  const prisma = Object.assign(models, {
    $transaction: jest.fn((fn: (tx: typeof models) => unknown) => fn(models)),
  });
  return {
    prisma,
    service: new AdminService(prisma as unknown as PrismaService),
  };
}

/** The `data` passed to the (single) auditLog.create call. */
function auditData(prisma: ReturnType<typeof setup>['prisma']): unknown {
  const calls = prisma.auditLog.create.mock.calls as unknown as [
    { data: unknown },
  ][];
  expect(calls).toHaveLength(1);
  return calls[0][0].data;
}

describe('AdminService.decideApplication', () => {
  it('approving creates an active, verified provider and audits it', async () => {
    const { prisma, service } = setup();
    const result = await service.decideApplication(
      admin,
      'APP-2041',
      'approved',
      '  Documents check out  ',
    );

    expect(result).toMatchObject({
      id: 'APP-2041',
      status: 'approved',
      note: 'Documents check out',
    });
    expect(prisma.provider.create).toHaveBeenCalledTimes(1);
    expect(prisma.provider.create.mock.calls[0][0].data).toMatchObject({
      id: 'PRV-2041',
      applicationId: 'APP-2041',
      name: 'Dr. Chiamaka Eze',
      type: 'doctor',
      detail: 'Paediatrics',
      city: 'Enugu',
      status: 'active',
      verified: true,
      rating: 0,
      reviews: 0,
      volume30d: 0,
      email: 'chiamaka.eze@gmail.com',
      listOrder: 0,
    });
    expect(auditData(prisma)).toMatchObject({
      id: 'AUD-5513',
      actorName: 'Adaeze Okafor',
      action: 'approved application',
      target: 'Dr. Chiamaka Eze',
    });
  });

  it('does not list the same provider twice', async () => {
    const { prisma, service } = setup({ alreadyListed: true });
    await service.decideApplication(admin, 'APP-2041', 'approved');
    expect(prisma.provider.create).not.toHaveBeenCalled();
    expect(prisma.auditLog.create).toHaveBeenCalledTimes(1);
  });

  it('rejecting creates no provider and keeps the old note when none is given', async () => {
    const { prisma, service } = setup();
    const result = await service.decideApplication(
      admin,
      'APP-2041',
      'rejected',
      '   ',
    );
    expect(prisma.provider.create).not.toHaveBeenCalled();
    expect(result.status).toBe('rejected');
    expect(result.note).toBeUndefined();
    expect(auditData(prisma)).toMatchObject({ action: 'rejected application' });
  });
});
