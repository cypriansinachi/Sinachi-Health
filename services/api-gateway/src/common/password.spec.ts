import {
  DISABLED_PASSWORD_HASH,
  hashPassword,
  verifyPassword,
} from './password';

describe('scrypt password helpers', () => {
  it('verifies the right password and rejects a wrong one', async () => {
    const hash = await hashPassword('sinachi-demo');
    expect(hash.startsWith('scrypt$')).toBe(true);
    await expect(verifyPassword('sinachi-demo', hash)).resolves.toBe(true);
    await expect(verifyPassword('sinachi-Demo', hash)).resolves.toBe(false);
    await expect(verifyPassword('', hash)).resolves.toBe(false);
  });

  it('salts every hash', async () => {
    const [a, b] = await Promise.all([
      hashPassword('same'),
      hashPassword('same'),
    ]);
    expect(a).not.toEqual(b);
    await expect(verifyPassword('same', a)).resolves.toBe(true);
    await expect(verifyPassword('same', b)).resolves.toBe(true);
  });

  it('never matches malformed or disabled hashes', async () => {
    await expect(verifyPassword('x', DISABLED_PASSWORD_HASH)).resolves.toBe(
      false,
    );
    await expect(verifyPassword('x', 'scrypt$16384$8$1$$')).resolves.toBe(
      false,
    );
    await expect(verifyPassword('x', 'bcrypt$whatever')).resolves.toBe(false);
  });
});
