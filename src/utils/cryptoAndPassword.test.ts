import { describe, expect, it } from 'vitest';
import {
  analyzePassword,
  generatePassphrase,
  generateRandomPassword,
} from './passwordEngine';
import {
  base64ToBytes,
  createDemoEntries,
  decryptVault,
  DEMO_MASTER_PASSPHRASE,
  encryptVault,
  IV_BYTES,
  PBKDF2_ITERATIONS,
  SALT_BYTES,
  validateVaultFile,
  VaultCryptoError,
} from './vaultCrypto';

describe('passwordEngine', () => {
  it('generates random passwords respecting length and character classes', () => {
    const pw = generateRandomPassword({
      length: 24,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      excludeAmbiguous: true,
    });
    expect(pw).toHaveLength(24);
    expect(/[A-Z]/.test(pw)).toBe(true);
    expect(/[a-z]/.test(pw)).toBe(true);
    expect(/[0-9]/.test(pw)).toBe(true);
    expect(/[^A-Za-z0-9]/.test(pw)).toBe(true);
    expect(/[0Oo1lI|]/.test(pw)).toBe(false);
  });

  it('generates memorable Turkish & English Diceware passphrases with digits', () => {
    const trPhrase = generatePassphrase({
      wordCount: 4,
      separator: '-',
      includeNumbers: true,
      capitalize: false,
      lang: 'tr',
    });
    const parts = trPhrase.split('-');
    // 4 words + 3 two-digit numbers between them = 7 segments
    expect(parts).toHaveLength(7);
    expect(/^\d{2}$/.test(parts[1])).toBe(true);

    const enPhrase = generatePassphrase({
      wordCount: 5,
      separator: '.',
      includeNumbers: false,
      capitalize: true,
      lang: 'en',
    });
    expect(enPhrase.split('.')).toHaveLength(5);
    expect(/^[A-Z]/.test(enPhrase)).toBe(true);
  });

  it('scores weak leaked & city-year passwords as weak with instant crack times', () => {
    const p1 = analyzePassword('123456');
    expect(p1.tier).toBe('weak');
    expect(p1.warnings).toContain('common');
    expect(p1.crackSeconds).toBeLessThan(1);

    const p2 = analyzePassword('istanbul1990');
    expect(p2.tier).toBe('weak');
    expect(p2.warnings).toContain('cityYear');
    expect(p2.crackSeconds).toBeLessThan(1);
  });

  it('scores 20-char full-pool random passwords as unbreakable', () => {
    const pw = generateRandomPassword({
      length: 20,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      excludeAmbiguous: false,
    });
    const report = analyzePassword(pw);
    expect(report.entropyBits).toBeGreaterThan(100);
    expect(report.tier).toBe('unbreakable');
    expect(report.crackSeconds).toBeGreaterThan(1e15);
  });
});

describe('vaultCrypto (PBKDF2 310k + AES-256-GCM)', () => {
  it('round-trips vault entries with real PBKDF2-SHA256 (310,000 iter) and AES-256-GCM', async () => {
    const entries = createDemoEntries('tr');
    const encrypted = await encryptVault(entries, DEMO_MASTER_PASSPHRASE);

    expect(encrypted.format).toBe('dervis-kasa-vault');
    expect(encrypted.version).toBe(1);
    expect(encrypted.kdf).toBe('PBKDF2-SHA256');
    expect(encrypted.iterations).toBe(PBKDF2_ITERATIONS);
    expect(encrypted.cipher).toBe('AES-256-GCM');
    expect(base64ToBytes(encrypted.salt).byteLength).toBe(SALT_BYTES);
    expect(base64ToBytes(encrypted.iv).byteLength).toBe(IV_BYTES);
    expect(encrypted.ciphertext).not.toContain('Dervis_5G');
    expect(encrypted.ciphertext).not.toContain('EDV-8492');

    const validated = validateVaultFile(JSON.parse(JSON.stringify(encrypted)));
    const decrypted = await decryptVault(validated, DEMO_MASTER_PASSPHRASE);
    expect(decrypted).toEqual(entries);
  });

  it('produces unique random salt & IV on every encryption', async () => {
    const entries = createDemoEntries('en');
    const a = await encryptVault(entries, 'master-key-1');
    const b = await encryptVault(entries, 'master-key-1');
    expect(a.salt).not.toBe(b.salt);
    expect(a.iv).not.toBe(b.iv);
    expect(a.ciphertext).not.toBe(b.ciphertext);
  });

  it('rejects wrong master passphrase via AES-256-GCM authentication tag', async () => {
    const entries = createDemoEntries('tr');
    const encrypted = await encryptVault(entries, 'dogru-parola-2026');

    await expect(decryptVault(encrypted, 'yanlis-parola-999')).rejects.toThrow(VaultCryptoError);
    try {
      await decryptVault(encrypted, 'yanlis-parola-999');
    } catch (err) {
      expect(err).toBeInstanceOf(VaultCryptoError);
      expect((err as VaultCryptoError).code).toBe('INVALID_PASSPHRASE');
    }
  });

  it('rejects tampered ciphertext via AES-256-GCM integrity check', async () => {
    const entries = createDemoEntries('tr');
    const encrypted = await encryptVault(entries, DEMO_MASTER_PASSPHRASE);
    const bytes = base64ToBytes(encrypted.ciphertext);
    bytes[0] ^= 0xff;
    const tampered = {
      ...encrypted,
      ciphertext: Buffer.from(bytes).toString('base64'),
    };

    await expect(decryptVault(tampered, DEMO_MASTER_PASSPHRASE)).rejects.toThrow(VaultCryptoError);
  });
});
